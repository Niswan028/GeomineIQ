const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Chunk = require('../models/Chunk');
const Document = require('../models/Document');
const Incident = require('../models/Incident');
const Entity = require('../models/Entity');
const Relationship = require('../models/Relationship');
const Query = require('../models/Query');

const router = express.Router();

function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractKeywords(question) {
  return question.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
}

router.post('/chat', async (req, res) => {
  try {
    const { question, language = 'en' } = req.body;
    console.log('Question received: ' + question);

    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'question is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key') {
      return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
    }

    // Step 1 — Check chunks exist before doing anything with embeddings
    const allChunks = await Chunk.find();
    console.log('Chunks found: ' + allChunks.length);

    if (allChunks.length === 0) {
      return res.json({
        answer: 'No documents uploaded yet. Please upload some documents first.',
        sources: [],
        relatedIncidents: []
      });
    }

    // Step 2 — Generate question embedding
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const embeddingModel = genAI.getGenerativeModel({ model: 'embedding-001' });
    const result = await embeddingModel.embedContent(question);
    const questionEmbedding = result.embedding.values;
    console.log('Question embedding generated');

    // Step 3 — Cosine similarity ranking
    const topChunks = allChunks
      .filter((c) => c.embedding && c.embedding.length > 0)
      .map((c) => ({
        chunk: c,
        score: cosineSimilarity(questionEmbedding, c.embedding)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((s) => s.chunk);
    console.log('Top chunks selected: ' + topChunks.length);

    // Step 4 — Resolve source document names
    const documentIds = [...new Set(topChunks.map((c) => c.documentId.toString()))];
    const documents = await Document.find({ _id: { $in: documentIds } });
    const docNameMap = Object.fromEntries(
      documents.map((d) => [d._id.toString(), d.originalName])
    );
    const sources = [...new Set(
      topChunks.map((c) => docNameMap[c.documentId.toString()] || 'Unknown')
    )];

    // Step 5 — Related incidents via keyword match
    const keywords = extractKeywords(question);
    let relatedIncidents = [];

    if (keywords.length > 0) {
      const incidents = await Incident.find({
        $or: keywords.flatMap((kw) => [
          { description: { $regex: escapeRegex(kw), $options: 'i' } },
          { equipmentTag: { $regex: escapeRegex(kw), $options: 'i' } }
        ])
      });

      relatedIncidents = incidents
        .map((inc) => {
          const text = `${inc.description} ${inc.equipmentTag || ''}`.toLowerCase();
          const score = keywords.filter((kw) => text.includes(kw)).length;
          return { inc, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((s) => s.inc);
    }

    // Step 6 — Related entities
    const allEntities = await Entity.find();
    const questionLower = question.toLowerCase();
    const matchedEntities = allEntities.filter((e) =>
      questionLower.includes(e.name.toLowerCase())
    );

    const matchedEntityIds = matchedEntities.map((e) => e._id);
    let relationships = [];

    if (matchedEntityIds.length > 0) {
      relationships = await Relationship.find({
        $or: [
          { fromEntity: { $in: matchedEntityIds } },
          { toEntity: { $in: matchedEntityIds } }
        ]
      }).populate('fromEntity').populate('toEntity');
    }

    const relatedEntities = matchedEntities.map((entity) => {
      const entityRels = relationships.filter(
        (r) => r.fromEntity._id.equals(entity._id) || r.toEntity._id.equals(entity._id)
      );
      return {
        entity,
        relationships: entityRels.map((r) => ({
          from: r.fromEntity.name,
          to: r.toEntity.name,
          relationshipType: r.relationshipType
        }))
      };
    });

    // Step 7 — Generate answer with Gemini
    const languageName =
      language === 'hi' ? 'Hindi' : language === 'kn' ? 'Kannada' : 'English';

    const prompt = `You are PlantIQ, an industrial safety and knowledge intelligence assistant for Indian heavy industry. Answer using ONLY the context below. Cite sources by document name. Mention related incidents as warnings. Be concise and safety-focused.

Context:
${topChunks.map((c) => c.chunkText).join('\n\n')}

Related incidents:
${relatedIncidents.map((i) => `${i.title}: ${i.description}`).join('\n')}

Question: ${question}

Answer in ${languageName}.`;

    const chatModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const response = await chatModel.generateContent(prompt);
    const answer = response.response.text();
    console.log('Answer generated');

    // Step 8 — Save query log
    await Query.create({
      question,
      answer,
      sources,
      relatedIncidents: relatedIncidents.map((i) => i.title)
    });

    res.json({ answer, sources, relatedIncidents, relatedEntities });
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
