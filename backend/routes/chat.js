const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Groq = require('groq-sdk');
const Chunk = require('../models/Chunk');
const Document = require('../models/Document');
const Incident = require('../models/Incident');
const Query = require('../models/Query');
const { hybridRetrieve } = require('../middleware/vectorStore');

let groq = null;

function getClients() {
  if (!groq && process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key') {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return { groq };
}

router.post('/chat', async (req, res) => {
  try {
    const { question, language = 'en' } = req.body;

    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    console.log('[chat] Question received:', question);

    // Step 1: Hybrid vector + keyword retrieval using local embeddings
    const retrievalResult = await hybridRetrieve({
      query: question,
      topK: 5
    });

    const topChunks = retrievalResult.results;

    if (topChunks.length === 0) {
      return res.json({
        answer: 'No relevant mining or geological documents found in the system. Please upload some documents first.',
        sources: [],
        traceability: [],
        relatedIncidents: []
      });
    }

    const sources = [...new Set(topChunks.map(c => c.sourceDocumentName))];
    const traceability = topChunks.map(c => ({
      sourceDocumentName: c.sourceDocumentName,
      pageNumber: c.pageNumber,
      section: c.section,
      extractionTimestamp: c.extractionTimestamp,
      verified: c.verified,
      relevanceScore: c.relevanceScore,
      excerpt: c.chunkText.substring(0, 180).replace(/\n/g, ' ') + '...'
    }));

    // Step 2: Get related incidents
    const keywords = question.toLowerCase().split(' ').filter(w => w.length > 3);
    let incidents = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        incidents = await Incident.find({
          $or: [
            { description: { $regex: keywords.join('|'), $options: 'i' } },
            { equipmentTag: { $regex: keywords.join('|'), $options: 'i' } },
            { title: { $regex: keywords.join('|'), $options: 'i' } }
          ]
        }).limit(3).maxTimeMS(1500);
      } catch (e) {}
    }

    // Step 3: Answer generation
    const { groq: groqClient } = getClients();
    let answer = '';

    if (groqClient) {
      const contextText = topChunks.map(c => `[Document: ${c.sourceDocumentName}, Page ${c.pageNumber}]\n${c.chunkText}`).join('\n\n');
      const incidentText = incidents.length > 0
        ? incidents.map(i => `WARNING - ${i.title}: ${i.description}`).join('\n')
        : 'No related incidents found.';

      const languageInstruction = language === 'hi' ? 'Answer in Hindi.' 
        : language === 'kn' ? 'Answer in Kannada.' 
        : 'Answer in English.';

      const prompt = `You are the CMPDI / CIL Geological & Mining Intelligence Platform assistant.

Answer the following question using ONLY the context provided below.
Write your response in a polite, natural, and formal conversational chat style as a fluent narrative paragraph. Do not use bullet points or lists.
Always cite your sources by mentioning the document name and page number.
If you find related incidents, mention them as warnings.
Be concise, accurate, and grounded.
${languageInstruction}

Context from documents:
${contextText}

Related incidents:
${incidentText}

Question: ${question}

Conversational Answer:`;

      try {
        const completion = await groqClient.chat.completions.create({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 1024,
          temperature: 0.2
        });
        answer = completion.choices[0]?.message?.content || '';
      } catch (err) {
        console.warn('[chat] Groq error, using deterministic fallback:', err.message);
      }
    }

    if (!answer) {
      const lead = topChunks[0];
      const summaryLines = topChunks.slice(0, 3).map(c => c.chunkText.split('\n')[0].replace(/[|+-]{2,}/g, ' ').trim()).filter(Boolean);
      answer = `Based on verified records in **${lead.sourceDocumentName}** (Page ${lead.pageNumber}), ${summaryLines.join('. ')}.`;
    }

    // Save query to MongoDB
    try {
      await Query.create({
        question,
        answer,
        sources,
        traceability,
        relatedIncidents: incidents.map(i => i.title),
        timestamp: new Date()
      });
    } catch (e) {}

    res.json({
      answer,
      sources,
      traceability,
      relatedIncidents: incidents,
      topChunks: topChunks.map(c => ({
        text: c.chunkText.substring(0, 140),
        score: c.relevanceScore,
        pageNumber: c.pageNumber,
        sourceDocumentName: c.sourceDocumentName
      }))
    });

  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
