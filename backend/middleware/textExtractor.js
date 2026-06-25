const fs = require('fs');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const xlsx = require('xlsx');
const { createWorker } = require('tesseract.js');

function cleanText(text) {
  if (!text) return '';

  const cleaned = text
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s.,;:!?()\-'/"@#%&+=]/g, '')
    .trim();

  return cleaned;
}

async function extractText(filePath, fileType) {
  try {
    const buffer = fs.readFileSync(filePath);

    if (fileType === 'application/pdf') {
      const data = await pdf(buffer);
      return cleanText(data.text || '');
    }

    if (fileType === 'image/png' || fileType === 'image/jpeg') {
      const worker = await createWorker('eng');
      const { data } = await worker.recognize(buffer);
      await worker.terminate();
      return cleanText(data.text || '');
    }

    if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer });
      return cleanText(result.value || '');
    }

    if (fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      const workbook = xlsx.read(buffer, { type: 'buffer' });
      const textParts = [];

      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' });
        rows.forEach((row) => {
          Object.values(row).forEach((value) => {
            if (value !== null && value !== undefined && value !== '') {
              textParts.push(String(value));
            }
          });
        });
      });

      return cleanText(textParts.join(' '));
    }

    return '';
  } catch (error) {
    console.error('Text extraction failed:', error.message);
    return '';
  }
}

module.exports = { extractText };
