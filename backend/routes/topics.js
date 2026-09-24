const express = require('express');
const router = express.Router();
const { analyzeCorpusTopics } = require('../middleware/topicModeler');

/**
 * GET /api/topics
 * Returns ranked topic list with c-TF-IDF keyword distributions and coherence scores.
 */
router.get('/topics', async (req, res) => {
  try {
    const analysis = await analyzeCorpusTopics();
    res.json({
      topics: analysis.topics,
      corpusStats: analysis.corpusStats
    });
  } catch (err) {
    console.error('[topics] Error extracting topics:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/wordcloud
 * Returns corpus-wide weighted terms for interactive visual rendering.
 */
router.get('/wordcloud', async (req, res) => {
  try {
    const analysis = await analyzeCorpusTopics();
    res.json({
      wordCloud: analysis.wordCloud,
      totalTerms: analysis.wordCloud.length,
      corpusStats: analysis.corpusStats
    });
  } catch (err) {
    console.error('[wordcloud] Error extracting word cloud:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/topics/:id/documents
 * Returns document chunks assigned to a specific topic cluster.
 */
router.get('/topics/:id/documents', async (req, res) => {
  try {
    const analysis = await analyzeCorpusTopics();
    const topic = analysis.topics.find(t => t.topicId === req.params.id);
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }
    res.json({
      topicId: topic.topicId,
      label: topic.label,
      associatedDocuments: topic.associatedDocuments,
      excerpts: topic.representativeExcerpts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
