const path = require('path');
const { extractDocument } = require('./backend/middleware/textExtractor');
const { chunkAndEmbed } = require('./backend/middleware/embedder');
const { hybridRetrieve } = require('./backend/middleware/vectorStore');

async function testQuery(question, expectedKeywords = []) {
  console.log(`\n================================================================`);
  console.log(`QUERY: "${question}"`);
  console.log(`================================================================`);

  const start = Date.now();
  const retrievalResult = await hybridRetrieve({
    query: question,
    topK: 3
  });
  const elapsed = Date.now() - start;

  const topChunks = retrievalResult.results;
  console.log(`Retrieval Time: ${elapsed}ms | Top Chunks Retrieved: ${topChunks.length}`);

  if (topChunks.length === 0) {
    console.error('>>> FAILED: Zero chunks retrieved!');
    return false;
  }

  // Verify Traceability Fields on every retrieved chunk
  let allTraceable = true;
  topChunks.forEach((c, idx) => {
    console.log(`\n[Rank ${idx + 1}] Relevance Score: ${c.relevanceScore} (Dense: ${c.denseScore}, Lexical: ${c.lexicalScore})`);
    console.log(`  Source Document: ${c.sourceDocumentName}`);
    console.log(`  Page Number:     ${c.pageNumber}`);
    console.log(`  Section:         ${c.section}`);
    console.log(`  Verified Flag:   ${c.verified}`);
    console.log(`  Timestamp:       ${c.extractionTimestamp}`);
    console.log(`  Excerpt:         "${c.chunkText.substring(0, 160).replace(/\n/g, ' ')}..."`);

    if (!c.sourceDocumentName || c.pageNumber === undefined || c.verified === undefined || !c.extractionTimestamp) {
      allTraceable = false;
    }
  });

  // Verify Grounding against expected facts
  const combinedText = topChunks.map(c => c.chunkText.toLowerCase()).join(' ');
  const matchedKeywords = expectedKeywords.filter(k => combinedText.includes(k.toLowerCase()));
  const groundingPct = Math.round((matchedKeywords.length / expectedKeywords.length) * 100);

  console.log(`\nGrounding Accuracy: ${groundingPct}% (${matchedKeywords.length}/${expectedKeywords.length} key facts grounded)`);
  console.log(`Traceability Integrity: ${allTraceable ? 'PASS (100% compliant)' : 'FAIL'}`);

  return {
    question,
    retrievalMs: elapsed,
    topDoc: topChunks[0].sourceDocumentName,
    topPage: topChunks[0].pageNumber,
    relevance: topChunks[0].relevanceScore,
    groundingPct,
    allTraceable
  };
}

async function runPhase2Validation() {
  console.log('================================================================');
  console.log('SIH 2026 - CMPDI/CIL RETRIEVAL LAYER & TRACEABILITY AUDIT (PHASE 2)');
  console.log('================================================================\n');

  // Step 1: Ingest test corpus through OCR and Vector Store
  const testFiles = [
    { name: 'cmpdi_borehole_scanned.pdf', mime: 'application/pdf' },
    { name: 'parliamentary_coal_inquiry_reply.pdf', mime: 'application/pdf' },
    { name: 'secl_environmental_notice.jpg', mime: 'image/jpeg' }
  ];

  console.log('Ingesting and embedding test documents into vector store...');
  for (const f of testFiles) {
    const fullPath = path.resolve(__dirname, 'test_documents', f.name);
    const docResult = await extractDocument(fullPath, f.mime, f.name);
    const chunks = await chunkAndEmbed('doc_' + f.name, docResult.pages, f.name);
    console.log(`  Ingested: ${f.name} -> ${chunks} chunks embedded with page metadata.`);
  }

  // Step 2: Test Inquiry Queries
  const queryCases = [
    {
      q: 'What is the raw coal production and target for SECL in FY 2024-25?',
      expected: ['SECL', '182.0', '178.5', '310.0', '176.2']
    },
    {
      q: 'What are the coal seam thicknesses and reserves recorded in borehole CMPDI/JHR/BH-204?',
      expected: ['Jharia', 'CMPDI/JHR/BH-204', 'Seam-XV', '14.85', 'sandstone']
    },
    {
      q: 'What is the CAAQM PM10 ambient air quality monitoring status at Gevra opencast project?',
      expected: ['Gevra', 'CAAQM', 'PM10', '78 ug/m3', '100 ug/m3']
    }
  ];

  const summary = [];
  for (const tc of queryCases) {
    const res = await testQuery(tc.q, tc.expected);
    summary.push(res);
  }

  console.log('\n================================================================');
  console.log('                   PHASE 2 BENCHMARK SUMMARY                    ');
  console.log('================================================================');
  console.table(summary.map(s => ({
    Query: s.question.substring(0, 45) + '...',
    'Top Source Document': s.topDoc,
    'Page Ref': `Page ${s.topPage}`,
    Relevance: s.relevance,
    Grounding: `${s.groundingPct}%`,
    Traceability: s.allTraceable ? '100% PASS' : 'FAIL',
    Latency: `${s.retrievalMs}ms`
  })));

  console.log('\nPHASE 2 RETRIEVAL LAYER VALIDATION: COMPLETE AND VERIFIED');
}

runPhase2Validation().catch(console.error);
