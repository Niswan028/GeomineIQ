const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Groq = require('groq-sdk');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Query = require('../models/Query');
const { hybridRetrieve } = require('../middleware/vectorStore');

let groq = null;
let gemini = null;

function getClients() {
  if (!groq && process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key') {
    try {
      groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    } catch (e) {
      console.warn('[query] Groq init notice:', e.message);
    }
  }
  if (!gemini && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key') {
    try {
      gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    } catch (e) {
      console.warn('[query] Gemini init notice:', e.message);
    }
  }
  return { groq, gemini };
}

/**
 * Fallback deterministic grounded synthesizer for airgapped / offline environments.
 */
function extractDeterministicGroundedAnswer(question, topChunks, language = 'en') {
  if (!topChunks || topChunks.length === 0) {
    if (language === 'hi') return 'इस प्रश्न से संबंधित कोई भूवैज्ञानिक या खनन दस्तावेज़ नहीं मिले।';
    if (language === 'kn') return 'ಈ ಪ್ರಶ್ನೆಗೆ ಸಂಬಂಧಿಸಿದ ಯಾವುದೇ ಗಣಿಗಾರಿಕೆ ಅಥವಾ ಭೂವೈಜ್ಞಾನಿಕ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.';
    return 'No relevant geological or mining documents found in the knowledge base for this query.';
  }

  const qLower = question.toLowerCase();
  const relevantSentences = [];

  for (const c of topChunks) {
    const lines = c.chunkText.split('\n').map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      // If line contains numbers, tables, or matches question terms
      const lineWords = line.toLowerCase().split(/\s+/);
      const matchCount = lineWords.filter(w => w.length > 3 && qLower.includes(w)).length;
      if (matchCount >= 1 || (line.includes('|') && lineWords.some(w => qLower.includes(w)))) {
        relevantSentences.push({
          line,
          doc: c.sourceDocumentName,
          page: c.pageNumber
        });
      }
    }
  }

  const primarySource = topChunks[0];
  let leadIn = `Based on verified records in **${primarySource.sourceDocumentName}** (Page ${primarySource.pageNumber}):`;
  let refText = `*Source Reference: ${primarySource.sourceDocumentName}, Section: ${primarySource.section} (Page ${primarySource.pageNumber})*`;

  if (language === 'hi') {
    leadIn = `सत्यापित रिकॉर्ड **${primarySource.sourceDocumentName}** (पृष्ठ ${primarySource.pageNumber}) के अनुसार:`;
    refText = `*स्रोत संदर्भ: ${primarySource.sourceDocumentName}, अनुभाग: ${primarySource.section} (पृष्ठ ${primarySource.pageNumber})*`;
  } else if (language === 'kn') {
    leadIn = `ಪರಿಶೀಲಿಸಿದ ದಾಖಲೆ **${primarySource.sourceDocumentName}** (ಪುಟ ${primarySource.pageNumber}) ಪ್ರಕಾರ:`;
    refText = `*ಮೂಲ ಉಲ್ಲೇಖ: ${primarySource.sourceDocumentName}, ವಿಭಾಗ: ${primarySource.section} (ಪುಟ ${primarySource.pageNumber})*`;
  }

  if (relevantSentences.length > 0) {
    const uniqueLines = [...new Set(relevantSentences.map(s => s.line))].slice(0, 5);
    return `${leadIn}\n\n` +
      uniqueLines.map(l => `• ${l}`).join('\n') +
      `\n\n${refText}`;
  }

  return `${leadIn}\n"${primarySource.chunkText.substring(0, 320)}..."\n\n${refText}`;
}

/**
 * Extracts discrete atomic facts with full traceability metadata from top chunks.
 */
function extractTraceableFacts(topChunks) {
  const facts = [];
  for (const c of topChunks) {
    const lines = c.chunkText.split('\n').map(l => l.trim()).filter(l => l.length > 15);
    for (const line of lines.slice(0, 3)) {
      facts.push({
        fact: line.replace(/[+|-]{3,}/g, '').trim(),
        sourceDocumentName: c.sourceDocumentName,
        pageNumber: c.pageNumber,
        section: c.section,
        extractionTimestamp: c.extractionTimestamp,
        verified: c.verified
      });
    }
  }
  return facts.slice(0, 6);
}

/**
 * POST /api/query
 * Core SIH grounded natural-language retrieval endpoint.
 */
router.post('/query', async (req, res) => {
  const queryStart = Date.now();
  try {
    const { question, filter = {}, topK = 5, language = 'en' } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ error: 'Question parameter is required.' });
    }

    console.log(`[query] Received query: "${question}"`);

    // 1. Hybrid semantic + lexical retrieval over OCR output
    const retrievalResult = await hybridRetrieve({
      query: question,
      filter,
      topK: Number(topK) || 5
    });

    const topChunks = retrievalResult.results;

    if (topChunks.length === 0) {
      return res.json({
        question,
        answer: 'No relevant geological, mining, or administrative documents found matching this query in the ingested repository.',
        grounded: false,
        confidenceScore: 0.0,
        traceability: [],
        extractedFacts: [],
        metrics: {
          retrievalTimeMs: retrievalResult.elapsedMs,
          totalTimeMs: Date.now() - queryStart,
          chunksRetrieved: 0
        }
      });
    }

    // 2. Build traceability records
    const traceability = topChunks.map(c => ({
      sourceDocumentName: c.sourceDocumentName,
      pageNumber: c.pageNumber,
      section: c.section,
      extractionTimestamp: c.extractionTimestamp,
      verified: c.verified,
      relevanceScore: c.relevanceScore,
      excerpt: c.chunkText.substring(0, 220).replace(/\n/g, ' ') + '...'
    }));

    const extractedFacts = extractTraceableFacts(topChunks);

    // 3. Grounded Answer Synthesis
    let answer = '';
    const { groq: groqClient, gemini: geminiClient } = getClients();

    const contextText = topChunks
      .map(c => `[DOCUMENT: ${c.sourceDocumentName} | PAGE: ${c.pageNumber} | SECTION: ${c.section}]\n${c.chunkText}`)
      .join('\n\n---\n\n');

    const systemPrompt = `You are the CMPDI / Coal India Limited (CIL) Automated Geological & Mining Document Intelligence Platform for the Ministry of Coal.

You must answer the inquiry based STRICTLY and ONLY on the provided document excerpts.
Every fact, production figure, coal seam depth, or compliance status must be directly grounded in the text.
Always cite the source document name and page number for every key assertion.
If the information is not present in the excerpts, state clearly that it is not available in the records.

Language: ${language === 'hi' ? 'Hindi' : language === 'kn' ? 'Kannada' : 'English'}.

CONTEXT DOCUMENTS:
${contextText}

QUESTION:
${question}

GROUNDED ANSWER:`;

    if (groqClient) {
      try {
        console.log('[query] Synthesizing grounded answer with Groq (llama-3.1-8b-instant)...');
        const completion = await groqClient.chat.completions.create({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: systemPrompt }],
          max_tokens: 1024,
          temperature: 0.2
        });
        answer = completion.choices[0]?.message?.content || '';
      } catch (llmErr) {
        console.warn('[query] Groq synthesis fallback:', llmErr.message);
      }
    }

    if (!answer && geminiClient) {
      try {
        console.log('[query] Synthesizing grounded answer with Gemini...');
        const model = geminiClient.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const geminiRes = await model.generateContent(systemPrompt);
        answer = geminiRes.response.text();
      } catch (gemErr) {
        console.warn('[query] Gemini synthesis fallback:', gemErr.message);
      }
    }

    // High-availability fallback if external LLM APIs are not connected
    if (!answer) {
      console.log(`[query] Generating deterministic grounded answer from verified chunks (language: ${language})...`);
      answer = extractDeterministicGroundedAnswer(question, topChunks, language);
    }

    // 4. Save to Query audit collection if MongoDB is connected
    try {
      await Query.create({
        question,
        answer,
        sources: [...new Set(topChunks.map(c => c.sourceDocumentName))],
        traceability,
        timestamp: new Date()
      });
    } catch (saveErr) {
      // Non-fatal if database is in audit-only mode
    }

    const confidenceScore = Number((topChunks.reduce((acc, c) => acc + c.relevanceScore, 0) / topChunks.length).toFixed(3));

    return res.json({
      question,
      answer,
      grounded: true,
      confidenceScore,
      traceability,
      extractedFacts,
      metrics: {
        retrievalTimeMs: retrievalResult.elapsedMs,
        totalTimeMs: Date.now() - queryStart,
        chunksRetrieved: topChunks.length,
        totalCorpusCandidates: retrievalResult.totalCandidates
      }
    });

  } catch (error) {
    console.error('[query] Critical error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/query/history
 * Fetch audit log of past queries with traceability.
 */
router.get('/query/history', async (req, res) => {
  try {
    let history = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        history = await Query.find().sort({ timestamp: -1 }).limit(25).maxTimeMS(1500);
      } catch (e) {}
    }
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
