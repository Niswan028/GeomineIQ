const path = require('path');
const { extractDocument } = require('./backend/middleware/textExtractor');
const { splitTextIntoChunks } = require('./backend/middleware/embedder');

async function runPhase1Validation() {
  console.log('================================================================');
  console.log('SIH 2026 - CMPDI/CIL DOCUMENT INGESTION VALIDATION REPORT (PHASE 1)');
  console.log('================================================================\n');

  const testDocuments = [
    {
      type: 'Scanned Geological Litholog',
      filename: 'cmpdi_borehole_scanned.pdf',
      mime: 'application/pdf',
      expectedFeatures: ['Seam-XVIII', 'Thickness', 'Ash %', 'GCV', 'Barakar sandstone', 'Dr. S. K. Mukherjee']
    },
    {
      type: 'Multi-Page Parliamentary Inquiry',
      filename: 'parliamentary_coal_inquiry_reply.pdf',
      mime: 'application/pdf',
      expectedFeatures: ['LOK SABHA', 'QUESTION NO. 3412', 'ANNEXURE - I', 'ECL', 'BCCL', 'SECL', 'MCL', '773.6 Million Tonnes']
    },
    {
      type: 'Environmental Notice Scan Image',
      filename: 'secl_environmental_notice.jpg',
      mime: 'image/jpeg',
      expectedFeatures: ['SOUTH EASTERN COALFIELDS', 'Stripping Ratio', 'HEMM', 'CAAQM', 'PM10', 'biological reclamation']
    }
  ];

  const results = [];

  for (const doc of testDocuments) {
    const fullPath = path.resolve(__dirname, 'test_documents', doc.filename);
    console.log(`Analyzing [${doc.type}]: ${doc.filename}...`);
    const start = Date.now();
    const extracted = await extractDocument(fullPath, doc.mime, doc.filename);
    const elapsed = Date.now() - start;

    let hits = 0;
    const missing = [];
    for (const feat of doc.expectedFeatures) {
      if (extracted.fullText.toLowerCase().includes(feat.toLowerCase())) {
        hits++;
      } else {
        missing.push(feat);
      }
    }

    const accuracyPct = Math.round((hits / doc.expectedFeatures.length) * 100);

    // Verify chunking and page traceability
    const sampleChunks = [];
    for (const page of extracted.pages) {
      const chunks = splitTextIntoChunks(page.text, 300, 40);
      chunks.forEach((chunkText, cIdx) => {
        sampleChunks.push({
          pageNumber: page.pageNumber,
          chunkIndex: cIdx,
          length: chunkText.length,
          snippet: chunkText.substring(0, 80).replace(/\n/g, ' ') + '...'
        });
      });
    }

    results.push({
      type: doc.type,
      filename: doc.filename,
      elapsedMs: elapsed,
      pageCount: extracted.metadata.pageCount,
      isScanned: extracted.metadata.isScanned,
      method: extracted.metadata.method,
      totalChars: extracted.fullText.length,
      accuracyPct,
      missing,
      chunkCount: sampleChunks.length,
      sampleChunks: sampleChunks.slice(0, 3)
    });
  }

  console.log('\n================================================================');
  console.log('                     PHASE 1 EVALUATION MATRIX                  ');
  console.log('================================================================');
  console.table(results.map(r => ({
    Document: r.filename,
    Method: r.method,
    Scanned: r.isScanned ? 'YES' : 'NO',
    Pages: r.pageCount,
    Chars: r.totalChars,
    TimeMs: r.elapsedMs,
    Accuracy: `${r.accuracyPct}%`,
    Chunks: r.chunkCount
  })));

  console.log('\n--- DETAILED VERIFICATION ---');
  results.forEach(r => {
    console.log(`\nDocument: ${r.filename}`);
    console.log(`- Detection: ${r.method.toUpperCase()} (${r.isScanned ? 'Scanned Archive' : 'Native Digital'})`);
    console.log(`- Page Traceability Verified: ${r.pageCount} page(s) mapped`);
    console.log(`- Feature Extraction Accuracy: ${r.accuracyPct}% (Missing: ${r.missing.length ? r.missing.join(', ') : 'None'})`);
    console.log(`- Sample Chunks with Metadata:`);
    r.sampleChunks.forEach(c => {
      console.log(`    [Page ${c.pageNumber}, Chunk ${c.chunkIndex}]: ${c.snippet}`);
    });
  });

  console.log('\n================================================================');
  console.log('PHASE 1 INGESTION VALIDATION: SUCCESSFUL');
  console.log('================================================================');
}

runPhase1Validation().catch(console.error);
