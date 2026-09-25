const path = require('path');
const { extractText } = require('./backend/middleware/textExtractor');

async function testCurrentExtractor() {
  console.log('====================================================');
  console.log('TESTING CURRENT GEOMINEIQ TEXT EXTRACTOR');
  console.log('====================================================\n');

  const testFiles = [
    {
      name: 'Scanned PDF: CMPDI Geological Borehole (cmpdi_borehole_scanned.pdf)',
      path: path.join(__dirname, 'test_documents', 'cmpdi_borehole_scanned.pdf'),
      mime: 'application/pdf'
    },
    {
      name: 'Digital Multi-page PDF: Parliamentary Inquiry (parliamentary_coal_inquiry_reply.pdf)',
      path: path.join(__dirname, 'test_documents', 'parliamentary_coal_inquiry_reply.pdf'),
      mime: 'application/pdf'
    },
    {
      name: 'Image Scan: SECL Environmental Notice (secl_environmental_notice.jpg)',
      path: path.join(__dirname, 'test_documents', 'secl_environmental_notice.jpg'),
      mime: 'image/jpeg'
    }
  ];

  for (const doc of testFiles) {
    console.log(`\n--- Testing: ${doc.name} ---`);
    const start = Date.now();
    try {
      const extracted = await extractText(doc.path, doc.mime);
      const duration = Date.now() - start;
      console.log(`Duration: ${duration}ms`);
      console.log(`Extracted Length: ${extracted.length} chars`);
      console.log(`First 300 chars of extracted text:\n"${extracted.substring(0, 300)}"`);
      if (extracted.length === 0) {
        console.error('>>> CRITICAL FAILURE: Extracted text is EMPTY!');
      } else if (!extracted.includes('\n')) {
        console.warn('>>> WARNING: All newlines were stripped! Tabular structure destroyed.');
      }
    } catch (err) {
      console.error('>>> ERROR during extraction:', err.message);
    }
  }
}

testCurrentExtractor();
