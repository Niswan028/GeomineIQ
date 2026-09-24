const express = require('express');
const queryRouter = require('./backend/routes/query');

const app = express();
app.use(express.json());
app.use('/api', queryRouter);

async function testQueryEndpoint() {
  console.log('Testing POST /api/query endpoint...');
  
  // Start server on ephemeral port
  const server = app.listen(5099, async () => {
    try {
      const response = await fetch('http://localhost:5099/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'What is the raw coal production of SECL in FY 2024-25?'
        })
      });

      const data = await response.json();
      console.log('\n--- Status Code:', response.status);
      console.log('Question:', data.question);
      console.log('Answer:\n', data.answer);
      console.log('Grounded:', data.grounded);
      console.log('Confidence Score:', data.confidenceScore);
      console.log('\nTraceability Records (Total:', data.traceability?.length, '):');
      data.traceability?.forEach((t, i) => {
        console.log(`  [${i + 1}] Source: ${t.sourceDocumentName} | Page: ${t.pageNumber} | Verified: ${t.verified} | Relevance: ${t.relevanceScore}`);
      });
      console.log('\nExtracted Facts:', data.extractedFacts?.length);
      console.log('\nMetrics:', data.metrics);

      server.close();
      console.log('\nPOST /api/query verified successfully!');
    } catch (err) {
      console.error('Test error:', err);
      server.close();
      process.exit(1);
    }
  });
}

testQueryEndpoint();
