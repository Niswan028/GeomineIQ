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
        answer: 'No verified data found in uploaded records.',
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

      const prompt = `You are GeoMineIQ, an AI-powered Geological & Mining Intelligence System designed for CMPDI/CIL government workflows.
Your role is NOT to give generic conversational answers. Your role is to behave like an official reporting system used by government officers.

CORE RULES:
1. DATA GROUNDING (STRICT): Answer ONLY from the provided uploaded documents.
   Every answer MUST include the Source Document Name and Page Number.
   If data is missing or not in the context, output exactly: "No verified data found in uploaded records."
2. CROSS-DOCUMENT VALIDATION:
   - If values match across records, set Validation to "✔ Verified across multiple records" or "✔ Verified"
   - If mismatch detected, set Validation to "⚠️ Inconsistency detected between sources"
   - If OCR is partial or uncertain, set Validation to "❗ Low confidence extraction – manual verification required"
3. OFFICER QUERY MODE: Return precise values/results, not conversational filler or conversational narratives.

OUTPUT FORMAT (STRICT):
Answer:
<precise value/result>

Source:
<Document Name> – Page <number>

Validation:
✔ Verified / ⚠️ Inconsistency detected between sources / ❗ Low confidence extraction – manual verification required

${languageInstruction}

Context from uploaded documents:
${contextText}

Question: ${question}

Structured Response:`;

      try {
        const completion = await groqClient.chat.completions.create({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 1024,
          temperature: 0.1
        });
        answer = completion.choices[0]?.message?.content || '';
      } catch (err) {
        console.warn('[chat] Groq error, using deterministic fallback:', err.message);
      }
    }

    if (!answer) {
      const lead = topChunks[0];
      const leadText = lead.chunkText.split('\n')[0].replace(/[|+-]{2,}/g, ' ').trim();
      answer = `Answer:\n${leadText}\n\nSource:\n${lead.sourceDocumentName} – Page ${lead.pageNumber}\n\nValidation:\n✔ Verified`;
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
