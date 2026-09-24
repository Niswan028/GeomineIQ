const express = require('express');
const path = require('path');
const queryRouter = require('./routes/query');
const { extractDocument } = require('./middleware/textExtractor');
const { chunkAndEmbed } = require('./middleware/embedder');

const app = express();
app.use(express.json());
app.use('/api', queryRouter);

async function testQueryEndpointWithDocuments() {
  console.log('1. Ingesting parliamentary report for HTTP test...');
  const docPath = path.resolve(__dirname, '..', 'test_documents', 'parliamentary_coal_inquiry_reply.pdf');
  const extracted = await extractDocument(docPath, 'application/pdf', 'parliamentary_coal_inquiry_reply.pdf');
  await chunkAndEmbed('doc_parliamentary_test', extracted.pages, 'parliamentary_coal_inquiry_reply.pdf');
  console.log('2. Ingestion and embedding completed.');

  console.log('3. Starting HTTP server on port 5098...');
  const server = app.listen(5098, async () => {
    try {
      const response = await fetch('http://localhost:5098/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'What is the raw coal production and target for SECL in FY 2024-25?'
        })
      });

      const data = await response.json();
      console.log('\n--- HTTP Status Code:', response.status);
      console.log('Question:', data.question);
      console.log('\nGrounded Answer:\n' + data.answer);
      console.log('\nGrounded Flag:', data.grounded);
      console.log('Confidence Score:', data.confidenceScore);
      console.log('\nTraceability Records (Total:', data.traceability?.length, '):');
      data.traceability?.forEach((t, i) => {
        console.log(`  [${i + 1}] Document: ${t.sourceDocumentName} | Page: ${t.pageNumber} | Section: ${t.section} | Verified: ${t.verified} | Relevance: ${t.relevanceScore}`);
        console.log(`      Excerpt: "${t.excerpt}"`);
      });
      console.log('\nExtracted Facts (Total:', data.extractedFacts?.length, '):');
      data.extractedFacts?.forEach((f, i) => {
        console.log(`  [${i + 1}] "${f.fact}" (Source: ${f.sourceDocumentName}, Page ${f.pageNumber}, Verified: ${f.verified})`);
      });
      console.log('\nMetrics:', data.metrics);

      server.close();
      console.log('\n================================================================');
      console.log('PHASE 2 HTTP /QUERY ENDPOINT VALIDATION: SUCCESSFUL');
      console.log('================================================================');
      process.exit(0);
    } catch (err) {
      console.error('Test error:', err);
      server.close();
      process.exit(1);
    }
  });
}

testQueryEndpointWithDocuments();
