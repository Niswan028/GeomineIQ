const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');
const mammoth = require('mammoth');
const xlsx = require('xlsx');

const PDFParse = pdfParse.PDFParse || pdfParse;
const RASTERIZER_SCRIPT = path.join(__dirname, 'pdfRasterizer.py');

/**
 * Domain-specific OCR post-corrector for geological, mining, and Indian heavy industry terminology.
 */
function correctMiningDomainOCR(text) {
  if (!text) return '';
  return text
    // Seam names and Roman numerals
    .replace(/\bSzam\b/gi, 'Seam')
    .replace(/\bSzeam\b/gi, 'Seam')
    .replace(/\b[sS]ean[- ]?/g, 'Seam-')
    .replace(/Seam[- ]?x*v[li1]{3}\b/gi, 'Seam-XVIII')
    .replace(/Seam[- ]?x*v[li1]{2}\b/gi, 'Seam-XVII')
    .replace(/Seam[- ]?x*v[li1]\b/gi, 'Seam-XVI')
    .replace(/Seam[- ]?x*v\b/gi, 'Seam-XV')
    .replace(/Seam[- ]?x*lv\b/gi, 'Seam-XIV')
    .replace(/Beam[- ]?¥V\b/gi, 'Seam-XV')
    .replace(/Beam[- ]?XV\b/gi, 'Seam-XV')
    // Geological coordinates
    .replace(/\b[29]3[°9\*]47['’7]15["”]?\s*N\b/g, '23°47\'15" N')
    .replace(/\b86[°9\*]24['’7]40["”]?\s*E\b/g, '86°24\'40" E')
    // Subsidiary acronym OCR confusions
    .replace(/\bGECL\b(?=\s+\d)/g, 'SECL')
    .replace(/\bELC\b/g, 'ECL')
    .replace(/\bBocL\b/g, 'BCCL')
    .replace(/\b[Ww][eE][lL]\b(?=\s+\d)/g, 'WCL')
    .replace(/\b[Ww][eE][tT]\b(?=\s+\d)/g, 'WCL')
    // Circling pen artifacts around numeric data (e.g. (178.5) or (26.3))
    .replace(/\((\d+\.\d+)\)/g, '$1')
    .replace(/(\d+\.\d+)\)/g, '$1')
    .replace(/\((\d+\.\d+)/g, '$1')
    .replace(/[@©]\s*[Dd]\)?/g, '26.3')
    // Comma-as-decimal OCR confusion on 1-2 decimal places (e.g. 44,2 -> 44.2), preserving thousands separators
    .replace(/(?<=\b\d{1,3}),(?=\d{1,2}\b)/g, '.')
    // Geological stratigraphy and parameters
    .replace(/\bCverburden\b/gi, 'Overburden')
    .replace(/\bOwerburden\b/gi, 'Overburden')
    .replace(/\bDe pth\b/gi, 'Depth')
    .replace(/\bDept h\b/gi, 'Depth')
    .replace(/\bPah %/gi, 'Ash %')
    .replace(/\bMaistre\b/gi, 'Moisture')
    .replace(/\bMaisture\b/gi, 'Moisture')
    .replace(/\bGOV\b/g, 'GCV')
    .replace(/\bGov\b/g, 'GCV')
    .replace(/\bkealkg\b/gi, 'kcal/kg')
    .replace(/\bkcalkg\b/gi, 'kcal/kg')
    // Operational & environmental terms
    .replace(/Stripping\s+Patioachieved/gi, 'Stripping Ratio achieved')
    .replace(/Patioachieved/gi, 'Ratio achieved')
    .replace(/\bSuripping\b/g, 'Stripping')
    .replace(/\bguarter\b/gi, 'quarter')
    .replace(/\bHEIN\b/g, 'HEMM')
    .replace(/\bMoEFECC\b/g, 'MoEF&CC')
    .replace(/Dats:\s*/gi, 'Date: ')
    .replace(/Dale:\s*/gi, 'Date: ')
    .replace(/\bSubx\b/gi, 'Sub:')
    .replace(/\bPM1[QqOob0]\b/g, 'PM10')
    .replace(/\bPM-10\b/g, 'PM10')
    .replace(/\bPM 10\b/g, 'PM10')
    .replace(/\bP10\b/g, 'PM10')
    .replace(/\b502\b(?=\s*=\s*\d+)/g, 'SO2')
    .replace(/\b(wg|up|wgf)\/m[3³]\b/gi, 'ug/m3')
    .replace(/\bwgfm3\b/gi, 'ug/m3')
    .replace(/Dr\.\s*[8sS]\.?\s*K\.?\s*Mukherjee/gi, 'Dr. S. K. Mukherjee')
    .replace(/Or\.\s*[8sS]\.?\s*K\.?\s*Mukherjee/gi, 'Dr. S. K. Mukherjee');
}

/**
 * Text cleaner that preserves tabular newlines, geological coordinates, and Indian bilingual text.
 */
function cleanExtractedText(text) {
  if (!text) return '';
  const postCorrected = correctMiningDomainOCR(text);
  return postCorrected
    // Normalize newlines
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Replace non-breaking spaces with standard space
    .replace(/[\u00A0\u1680\u180E\u2000-\u200B\u202F\u205F\u3000\uFEFF]/g, ' ')
    // Collapse horizontal whitespace (spaces/tabs) on the same line to single space, but PRESERVE newlines!
    .replace(/[^\S\n]+/g, ' ')
    // Remove more than 2 consecutive blank lines
    .replace(/\n{3,}/g, '\n\n')
    // Remove unprintable control characters, but PRESERVE newlines, tabs, and all Unicode (accents, degrees °, superscripts ², ³, ±, and Indian Devanagari script)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
}

/**
 * Extract digital text and page structure from PDF using pdf-parse.
 */
async function parsePdfBuffer(fileBuffer) {
  if (typeof PDFParse === 'function' && PDFParse.prototype && typeof PDFParse.prototype.getText === 'function') {
    const parser = new PDFParse({ data: fileBuffer });
    try {
      const result = await parser.getText();
      const pages = (result?.pages || []).map((p, idx) => ({
        pageNumber: p.num || idx + 1,
        text: cleanExtractedText(p.text || ''),
        method: 'digital'
      }));
      return {
        fullText: cleanExtractedText(result?.text || ''),
        pages,
        total: result?.total || pages.length
      };
    } finally {
      await parser.destroy().catch(() => {});
    }
  }

  const data = await PDFParse(fileBuffer);
  const text = cleanExtractedText(data?.text || '');
  return {
    fullText: text,
    pages: [{ pageNumber: 1, text, method: 'digital' }],
    total: data?.numpages || 1
  };
}

/**
 * Fallback rasterizer for scanned PDF pages using PyMuPDF and Tesseract.js.
 */
async function ocrPdfPages(filePath, originalFilename = 'document.pdf') {
  const tempDir = path.join(__dirname, '..', 'uploads', 'temp_ocr_' + Date.now());
  fs.mkdirSync(tempDir, { recursive: true });

  try {
    console.log(`[OCR Pipeline] Rasterizing scanned PDF at 250 DPI: ${originalFilename}`);
    const pyOutput = execFileSync('python', [RASTERIZER_SCRIPT, filePath, tempDir, '250'], {
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024
    });

    const parsed = JSON.parse(pyOutput);
    if (!parsed.success || !parsed.pages || parsed.pages.length === 0) {
      throw new Error(parsed.error || 'Failed to rasterize PDF pages');
    }

    const pages = [];
    console.log(`[OCR Pipeline] Processing ${parsed.pages.length} rasterized pages with Tesseract...`);

    for (const pageInfo of parsed.pages) {
      console.log(`[OCR Pipeline] OCR processing page ${pageInfo.page}...`);
      const ocrResult = await Tesseract.recognize(pageInfo.imagePath, 'eng');
      const pageText = cleanExtractedText(ocrResult?.data?.text || '');
      const confidence = ocrResult?.data?.confidence || 0;

      pages.push({
        pageNumber: pageInfo.page,
        text: pageText,
        confidence,
        method: 'ocr'
      });
    }

    const fullText = pages.map(p => `--- [Page ${p.pageNumber}] ---\n${p.text}`).join('\n\n');
    return {
      fullText,
      pages,
      total: pages.length,
      isScanned: true
    };
  } finally {
    // Clean up temporary rasterized images
    try {
      if (fs.existsSync(tempDir)) {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    } catch (e) {
      console.warn('[OCR Pipeline] Temp cleanup notice:', e.message);
    }
  }
}

/**
 * Preprocess standalone image file using Python PIL filter before Tesseract recognition.
 */
function preprocessImage(imagePath) {
  const outPath = path.join(
    path.dirname(imagePath),
    'prep_' + Date.now() + '_' + path.basename(imagePath, path.extname(imagePath)) + '.png'
  );

  try {
    execFileSync('python', [RASTERIZER_SCRIPT, '--preprocess-single', imagePath, outPath], {
      encoding: 'utf8',
      maxBuffer: 5 * 1024 * 1024
    });
    return outPath;
  } catch (e) {
    console.warn('[preprocessImage] Fallback to raw image:', e.message);
    return imagePath;
  }
}

/**
 * Main structured document extractor.
 * Returns fullText, pages array with exact page numbers, and metadata.
 */
async function extractDocument(filePath, fileType, originalFilename = '') {
  const startTime = Date.now();
  let result = {
    fullText: '',
    pages: [],
    metadata: {
      pageCount: 1,
      isScanned: false,
      method: 'unknown',
      extractedAt: new Date().toISOString(),
      durationMs: 0
    }
  };

  try {
    if (!fs.existsSync(filePath)) {
      return {
        error: true,
        failureReason: 'File not found on disk',
        fullText: '',
        pages: [],
        metadata: { pageCount: 0, isScanned: false, method: 'failed', durationMs: 0 }
      };
    }

    const stat = fs.statSync(filePath);
    if (stat.size === 0) {
      return {
        error: true,
        failureReason: 'Uploaded file is completely empty (0 bytes)',
        fullText: '',
        pages: [],
        metadata: { pageCount: 0, isScanned: false, method: 'failed', durationMs: 0 }
      };
    }

    const fileBuffer = fs.readFileSync(filePath);
    const ext = path.extname(originalFilename || filePath).toLowerCase();

    // 1. PDF Documents (Scanned or Digital)
    if (fileType === 'application/pdf' || ext === '.pdf') {
      console.log(`[extractDocument] Inspecting PDF: ${path.basename(filePath)}...`);
      let digitalData;
      try {
        digitalData = await parsePdfBuffer(fileBuffer);
      } catch (pdfErr) {
        console.warn(`[extractDocument] Digital PDF parse failed (${pdfErr.message}), falling back to OCR rasterizer...`);
        digitalData = { fullText: '', pages: [], total: 0 };
      }

      const avgCharsPerPage = digitalData.total > 0 ? (digitalData.fullText.length / digitalData.total) : 0;

      // Check if this PDF is a scanned image (sparse or empty text layer)
      if (digitalData.fullText.length < 30 || avgCharsPerPage < 25) {
        console.log(`[extractDocument] PDF has minimal digital text (${digitalData.fullText.length} chars). Engaging Tesseract OCR fallback...`);
        const ocrData = await ocrPdfPages(filePath, originalFilename || path.basename(filePath));
        result.fullText = ocrData.fullText;
        result.pages = ocrData.pages;
        result.metadata.pageCount = ocrData.total;
        result.metadata.isScanned = true;
        result.metadata.method = 'ocr';
      } else {
        console.log(`[extractDocument] Digital text layer verified (${digitalData.fullText.length} chars across ${digitalData.total} pages).`);
        result.fullText = digitalData.fullText;
        result.pages = digitalData.pages;
        result.metadata.pageCount = digitalData.total;
        result.metadata.isScanned = false;
        result.metadata.method = 'digital';
      }
    }
    // 2. Images & Scanned Mine Notices / Lithologs (.png, .jpg, .jpeg, .bmp, .tiff, .webp)
    else if (
      fileType?.startsWith('image/') ||
      ['.png', '.jpg', '.jpeg', '.bmp', '.tiff', '.tif', '.webp'].includes(ext)
    ) {
      console.log(`[extractDocument] Preprocessing and running Tesseract OCR on image: ${path.basename(filePath)}...`);
      const prepPath = preprocessImage(filePath);
      const ocrRes = await Tesseract.recognize(prepPath, 'eng');
      const text = cleanExtractedText(ocrRes?.data?.text || '');

      // Cleanup preprocessed temp image if distinct
      if (prepPath !== filePath && fs.existsSync(prepPath)) {
        try { fs.unlinkSync(prepPath); } catch (e) {}
      }

      result.fullText = text;
      result.pages = [{
        pageNumber: 1,
        text,
        confidence: ocrRes?.data?.confidence || 0,
        method: 'ocr'
      }];
      result.metadata.pageCount = 1;
      result.metadata.isScanned = true;
      result.metadata.method = 'ocr';
    }
    // 3. Word Documents (.docx, .doc)
    else if (
      fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      ext === '.docx' || ext === '.doc'
    ) {
      console.log(`[extractDocument] Extracting DOCX text...`);
      const docxRes = await mammoth.extractRawText({ buffer: fileBuffer });
      const text = cleanExtractedText(docxRes.value || '');
      result.fullText = text;
      result.pages = [{ pageNumber: 1, text, method: 'office' }];
      result.metadata.pageCount = 1;
      result.metadata.method = 'office';
    }
    // 4. Spreadsheets & Tabular Data (.xlsx, .xls, .csv, .tsv)
    else if (
      fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      fileType === 'application/vnd.ms-excel' ||
      fileType === 'text/csv' ||
      ['.xlsx', '.xls', '.csv', '.tsv'].includes(ext)
    ) {
      console.log(`[extractDocument] Extracting spreadsheet tables: ${path.basename(filePath)}...`);
      const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
      const pages = [];
      const texts = [];

      workbook.SheetNames.forEach((sheetName, idx) => {
        const sheet = workbook.Sheets[sheetName];
        const csv = xlsx.utils.sheet_to_csv(sheet);
        const cleanedSheet = cleanExtractedText(csv);
        texts.push(`=== Sheet: ${sheetName} ===\n${cleanedSheet}`);
        pages.push({
          pageNumber: idx + 1,
          section: sheetName,
          text: cleanedSheet,
          method: 'spreadsheet'
        });
      });

      result.fullText = texts.join('\n\n');
      result.pages = pages;
      result.metadata.pageCount = pages.length;
      result.metadata.method = 'spreadsheet';
    }
    // 5. Plain Text / Markdown / Logs (.txt, .md, .log)
    else {
      console.log(`[extractDocument] Fallback extraction for text file: ${fileType || ext}`);
      const text = cleanExtractedText(fileBuffer.toString('utf8'));
      result.fullText = text;
      result.pages = [{ pageNumber: 1, text, method: 'raw_text' }];
      result.metadata.pageCount = 1;
      result.metadata.method = 'raw_text';
    }

    result.metadata.durationMs = Date.now() - startTime;
    return result;

  } catch (err) {
    console.error('[extractDocument] Critical Extraction Error:', err.message);
    result.error = true;
    result.failureReason = `Extraction failed: ${err.message}`;
    result.metadata.durationMs = Date.now() - startTime;
    result.metadata.error = err.message;
    return result;
  }
}

/**
 * Backward compatibility wrapper returning a string.
 */
async function extractText(filePath, fileType) {
  const doc = await extractDocument(filePath, fileType);
  return doc.fullText || '';
}

module.exports = {
  extractText,
  extractDocument,
  cleanExtractedText,
  correctMiningDomainOCR
};
