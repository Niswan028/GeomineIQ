const http = require('http');

const req = http.request('http://localhost:5000/api/query', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
}, res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    try {
      const j = JSON.parse(data);
      console.log('=== GROUNDED ===', j.grounded);
      console.log('=== CALIBRATED CONFIDENCE ===', (j.confidenceScore * 100).toFixed(0) + '% (raw: ' + j.confidenceScore + ')');
      console.log('=== EXTRACTED FACTS (' + (j.extractedFacts?.length || 0) + ') ===');
      (j.extractedFacts || []).forEach((f, i) => {
        console.log((i + 1) + '. "' + f.fact + '" [' + f.sourceDocumentName + ', Page ' + f.pageNumber + ']');
      });
      console.log('=== TRACEABILITY CITATIONS ===');
      (j.traceability || []).forEach((t, i) => {
        console.log((i + 1) + '. ' + t.sourceDocumentName + ' (Page ' + t.pageNumber + ') - Match: ' + (t.relevanceScore * 100).toFixed(0) + '% | Verified: ' + t.verified);
      });
      console.log('=== ANSWER ===');
      console.log(j.answer);
    } catch (e) {
      console.error('Parse error:', e.message, data);
    }
  });
});

req.on('error', err => console.error('Request error:', err.message));
req.write(JSON.stringify({ question: "What was SECL's raw coal production and target achievement for FY 2024-25?" }));
req.end();
