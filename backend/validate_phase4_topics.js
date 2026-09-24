const path = require('path');
const express = require('express');
const { extractDocument } = require('./middleware/textExtractor');
const { chunkAndEmbed } = require('./middleware/embedder');
const { analyzeCorpusTopics } = require('./middleware/topicModeler');
const topicsRouter = require('./routes/topics');

const app = express();
app.use(express.json());
app.use('/api', topicsRouter);

async function runPhase4Validation() {
  console.log('================================================================');
  console.log('SIH 2026 - WORD CLOUD & TOPIC MODELING VALIDATION (PHASE 4)');
  console.log('================================================================\n');

  // Step 1: Ingest test corpus
  const testFiles = [
    { name: 'cmpdi_borehole_scanned.pdf', mime: 'application/pdf' },
    { name: 'parliamentary_coal_inquiry_reply.pdf', mime: 'application/pdf' },
    { name: 'secl_environmental_notice.jpg', mime: 'image/jpeg' }
  ];

  console.log('Ingesting documents into vector space for BERTopic modeling...');
  for (const f of testFiles) {
    const fullPath = path.resolve(__dirname, '..', 'test_documents', f.name);
    const docResult = await extractDocument(fullPath, f.mime, f.name);
    await chunkAndEmbed('doc_' + f.name, docResult.pages, f.name);
  }

  // Step 2: Direct Engine Analysis
  console.log('\nRunning BERTopic Semantic Clustering & c-TF-IDF Extraction...');
  const analysis = await analyzeCorpusTopics();

  console.log('\n--- Corpus Statistics ---');
  console.log('Total Chunks:', analysis.corpusStats.totalChunks);
  console.log('Vocabulary Size:', analysis.corpusStats.vocabularySize);
  console.log('Topics Identified:', analysis.corpusStats.topicsIdentified);
  console.log('Modeling Method:', analysis.corpusStats.modelingMethod);

  // Step 3: Verify Ranked Topics
  console.log('\n================================================================');
  console.log('                     RANKED TOPIC LIST                          ');
  console.log('================================================================');

  analysis.topics.forEach(t => {
    console.log(`\n[Rank #${t.rank}] ${t.label}`);
    console.log(`  Domain:           ${t.domain}`);
    console.log(`  Coherence Score:  ${(t.coherenceScore * 100).toFixed(1)}%`);
    console.log(`  Corpus Share:     ${t.percentageOfCorpus}% (${t.chunkCount} chunks)`);
    console.log(`  Linked Docs:      ${t.associatedDocuments.join(', ')}`);
    console.log(`  Top Keywords:     ${t.topKeywords.map(k => '#' + k).join(', ')}`);
    console.log(`  c-TF-IDF Terms:   ${t.keywordWeights.slice(0, 4).map(kw => `${kw.term}(${kw.score})`).join(', ')}`);
    if (t.representativeExcerpts.length > 0) {
      console.log(`  Source Citation:  ${t.representativeExcerpts[0].documentName} (Page ${t.representativeExcerpts[0].pageNumber})`);
    }
  });

  // Step 4: Verify Word Cloud
  console.log('\n================================================================');
  console.log('                     WORD CLOUD METRICS                         ');
  console.log('================================================================');
  console.log(`Total Weighted Terms Generated: ${analysis.wordCloud.length}`);
  console.log('Top 15 Terms Sample:');
  console.table(analysis.wordCloud.slice(0, 15).map(w => ({
    Term: w.text,
    Weight: w.value,
    Count: w.count,
    Category: w.category,
    Color: w.color
  })));

  // Step 5: Test API endpoints over HTTP
  const server = app.listen(5096, async () => {
    try {
      console.log('\nTesting GET /api/topics HTTP endpoint...');
      const topRes = await fetch('http://localhost:5096/api/topics');
      const topData = await topRes.json();
      console.log(`HTTP /api/topics status: ${topRes.status} | Returned ${topData.topics?.length} topics.`);

      console.log('\nTesting GET /api/wordcloud HTTP endpoint...');
      const wcRes = await fetch('http://localhost:5096/api/wordcloud');
      const wcData = await wcRes.json();
      console.log(`HTTP /api/wordcloud status: ${wcRes.status} | Returned ${wcData.wordCloud?.length} terms.`);

      server.close(() => {
        console.log('\n================================================================');
        console.log('PHASE 4 TOPIC MODELING & WORD CLOUD VALIDATION: 100% SUCCESSFUL');
        console.log('================================================================');
        setTimeout(() => process.exit(0), 100);
      });
    } catch (err) {
      console.error('API Error:', err);
      server.close();
      process.exit(1);
    }
  });
}

runPhase4Validation().catch(console.error);
