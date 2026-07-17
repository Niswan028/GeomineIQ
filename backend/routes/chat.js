const express = require('express');
const axios = require('axios');
const router = express.Router();
const Groq = require('groq-sdk');
const Chunk = require('../models/Chunk');
const Document = require('../models/Document');
const Incident = require('../models/Incident');
const Query = require('../models/Query');

let groq = null;

function getClients() {
  if (!groq && process.env.GROQ_API_KEY) {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return { groq };
}

async function generateEmbedding(text) {
  try {
    const response = await axios.post(
      'https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2',
      { inputs: text },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HF_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const embedding = Array.isArray(response.data[0]) ? response.data[0] : response.data;
    return embedding;
  } catch (err) {
    console.error('HF Embedding error:', err.message);
    return [];
  }
}

function cosineSimilarity(a, b) {
  if (!a || !b || a.length === 0 || b.length === 0) return 0;
  if (a.length !== b.length) return 0;
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

router.post('/chat', async (req, res) => {
  try {
    const { question, language = 'en' } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    console.log('Question received:', question);

    const { groq: groqClient } = getClients();
    if (!groqClient) {
      return res.status(500).json({ error: 'GROQ_API_KEY is not configured' });
    }

    // Step 1: Generate question embedding
    let questionEmbedding = [];
    try {
      questionEmbedding = await generateEmbedding(question);
      console.log('Question embedding generated, length:', questionEmbedding.length);
    } catch (embErr) {
      console.error('Embedding error:', embErr.message);
      return res.status(500).json({ error: 'Embedding failed: ' + embErr.message });
    }

    // Step 2: Get all chunks from MongoDB
    const allChunks = await Chunk.find({}).populate('documentId');
    console.log('Total chunks in database:', allChunks.length);

    if (allChunks.length === 0) {
      return res.json({
        answer: 'No documents found in the system. Please upload some industrial documents first.',
        sources: [],
        relatedIncidents: []
      });
    }

    // Step 3: Calculate similarity and get top 5
    const scored = allChunks
      .filter(chunk => chunk.embedding && chunk.embedding.length > 0)
      .map(chunk => ({
        chunk,
        score: cosineSimilarity(questionEmbedding, chunk.embedding)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    console.log('Top chunk scores:', scored.map(s => s.score.toFixed(3)));

    const topChunks = scored.map(s => s.chunk);
    const sources = [...new Set(topChunks
      .filter(c => c.documentId)
      .map(c => c.documentId.originalName || c.documentId.filename))];

    // Step 4: Get related incidents
    const keywords = question.toLowerCase().split(' ').filter(w => w.length > 3);
    const incidents = await Incident.find({
      $or: [
        { description: { $regex: keywords.join('|'), $options: 'i' } },
        { equipmentTag: { $regex: keywords.join('|'), $options: 'i' } },
        { title: { $regex: keywords.join('|'), $options: 'i' } }
      ]
    }).limit(3);

    console.log('Related incidents found:', incidents.length);

    // Step 5: Build prompt
    const contextText = topChunks.map(c => c.chunkText).join('\n\n');
    const incidentText = incidents.length > 0
      ? incidents.map(i => `WARNING - ${i.title}: ${i.description}`).join('\n')
      : 'No related incidents found.';

    const languageInstruction = language === 'hi' ? 'Answer in Hindi.' 
      : language === 'kn' ? 'Answer in Kannada.' 
      : 'Answer in English.';

    const prompt = `You are PlantIQ, an industrial safety and knowledge intelligence assistant for Indian heavy industry.

Answer the following question using ONLY the context provided below.
Always cite your sources by mentioning the document name.
If you find related incidents, mention them as warnings.
Be concise, accurate, and safety-focused.
${languageInstruction}

Context from documents:
${contextText}

Related incidents:
${incidentText}

Question: ${question}

Answer:`;

    // Step 6: Generate answer using Groq
    console.log('Sending to Groq...');
    const completion = await groqClient.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024,
      temperature: 0.3
    });

    const answer = completion.choices[0].message.content;
    console.log('Answer generated, length:', answer.length);

    // Step 7: Save query to MongoDB
    await Query.create({
      question,
      answer,
      sources,
      relatedIncidents: incidents.map(i => i.title),
      timestamp: new Date()
    });

    // Step 8: Return response
    res.json({
      answer,
      sources,
      relatedIncidents: incidents,
      topChunks: topChunks.map(c => ({ text: c.chunkText.substring(0, 100), score: scored.find(s => s.chunk._id.equals(c._id))?.score }))
    });

  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
