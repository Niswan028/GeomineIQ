const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');
const mammoth = require('mammoth');
const xlsx = require('xlsx');

const PDFParse = pdfParse.PDFParse || pdfParse;

async function parsePdfBuffer(fileBuffer) {
  if (typeof PDFParse === 'function' && PDFParse.prototype && typeof PDFParse.prototype.getText === 'function') {
    const parser = new PDFParse({ data: fileBuffer });
    try {
      const result = await parser.getText();
      return result?.text || '';
    } finally {
      await parser.destroy().catch(() => {});
    }
  }

  const data = await PDFParse(fileBuffer);
  return data?.text || '';
}

async function extractText(filePath, fileType) {
  try {
    const fileBuffer = fs.readFileSync(filePath);
    let text = '';

    if (fileType === 'application/pdf') {
      console.log('Extracting text from PDF...');
      text = await parsePdfBuffer(fileBuffer);
      console.log('PDF text extracted, length:', text.length);
    }
    else if (fileType === 'image/png' || fileType === 'image/jpeg' || fileType === 'image/jpg') {
      console.log('Running OCR on image...');
      const result = await Tesseract.recognize(filePath, 'eng');
      text = result.data.text;
      console.log('OCR complete, length:', text.length);
    }
    else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      console.log('Extracting text from DOCX...');
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      text = result.value;
      console.log('DOCX text extracted, length:', text.length);
    }
    else if (fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      console.log('Extracting text from XLSX...');
      const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
      const texts = [];
      workbook.SheetNames.forEach(sheetName => {
        const sheet = workbook.Sheets[sheetName];
        const csv = xlsx.utils.sheet_to_csv(sheet);
        texts.push(csv);
      });
      text = texts.join('\n');
      console.log('XLSX text extracted, length:', text.length);
    }
    else {
      console.log('Unknown file type:', fileType, '- trying PDF parse');
      try {
        text = await parsePdfBuffer(fileBuffer);
      } catch(e) {
        text = fileBuffer.toString('utf8');
      }
    }

    // Clean text
    text = text
      .replace(/\s+/g, ' ')
      .replace(/[^\x20-\x7E\n]/g, '')
      .trim();

    return text;

  } catch (err) {
    console.error('Text extraction error:', err.message);
    return '';
  }
}

module.exports = { extractText };
