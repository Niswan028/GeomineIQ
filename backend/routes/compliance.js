const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');
const { extractText } = require('../middleware/textExtractor');
const Chunk = require('../models/Chunk');
const Document = require('../models/Document');
const ComplianceGap = require('../models/ComplianceGap');

const router = express.Router();
const EMBEDDING_MODEL = 'gemini-embedding-001';

const upload = multer({
  dest: path.join(__dirname, '..', 'uploads'),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.docx', '.png', '.jpg', '.jpeg', '.xlsx'];
    const ext = path.extname(file.originalname).toLowerCase();
    allowed.includes(ext) ? cb(null, true) : cb(new Error('Unsupported file type'));
  }
});

function cosineSimilarity(a, b) {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return magA && magB ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
}

function sendAiUnavailable(res) {
  return res.status(500).json({
    message: 'AI analysis temporarily unavailable. Please try again.'
  });
}

router.post('/compliance/check', upload.single('file'), async (req, res) => {
  const filePath = req.file ? path.join(__dirname, '..', 'uploads', req.file.filename) : null;

  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey || groqApiKey === 'your_groq_api_key') {
      return sendAiUnavailable(res);
    }

    const extractedText = await extractText(filePath, req.file.mimetype);
    if (!extractedText.trim()) return res.status(400).json({ error: 'Could not extract text from file' });

    // Fetch regulation/safety docs and their chunks
    let regulationChunks = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        const regDocs = await Document.find({ documentType: { $in: ['regulation', 'safety'] } }).maxTimeMS(1500);
        const regDocIds = regDocs.map(d => d._id);
        regulationChunks = await Chunk.find({ documentId: { $in: regDocIds } }).limit(20).maxTimeMS(1500);
      } catch (e) {}
    }

    // Embed uploaded text and rank regulation chunks by similarity
    const geminiApiKey = process.env.GEMINI_API_KEY;
    let embedModel = null;
    if (geminiApiKey && geminiApiKey !== 'your_gemini_api_key') {
      const genAI = new GoogleGenerativeAI(geminiApiKey);
      embedModel = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
    }

    let topChunks = regulationChunks.slice(0, 10);
    if (embedModel && regulationChunks.some(c => c.embedding?.length > 0)) {
      try {
        const embedRes = await embedModel.embedContent(extractedText.substring(0, 1000));
        const queryEmbedding = embedRes.embedding?.values || [];

        if (Array.isArray(queryEmbedding) && queryEmbedding.length > 0) {
          topChunks = regulationChunks
            .filter(c => c.embedding?.length > 0)
            .map(c => ({ c, score: cosineSimilarity(queryEmbedding, c.embedding) }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 10)
            .map(s => s.c);
        }
      } catch (embeddingErr) {
        console.error('[compliance] Gemini embedding failed, falling back to unranked regulations:', embeddingErr.message);
        topChunks = regulationChunks.slice(0, 10);
      }
    }

    const prompt = `You are an industrial safety compliance expert for Indian heavy industry.

Compare this procedure document against the provided regulatory standards and identify compliance gaps.

Procedure document:
${extractedText.substring(0, 2000)}

Regulatory standards context:
${topChunks.map(c => c.chunkText).join('\n')}

Return ONLY a valid JSON object:
{
  "complianceScore": 0-100,
  "gaps": [
    {
      "description": "what is missing",
      "regulation": "which regulation it violates",
      "severity": "critical|high|medium|low",
      "suggestion": "how to fix it"
    }
  ],
  "summary": "overall compliance summary in 2 sentences"
}`;

    const groq = new Groq({ apiKey: groqApiKey });
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024
    });
    const raw = completion.choices[0].message.content.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(raw);

    await ComplianceGap.create({
      documentName: req.file.originalname,
      complianceScore: parsed.complianceScore,
      summary: parsed.summary,
      gaps: parsed.gaps
    });

    res.json({
      documentName: req.file.originalname,
      complianceScore: parsed.complianceScore,
      summary: parsed.summary,
      gaps: parsed.gaps ?? []
    });
  } catch (err) {
    console.error('Compliance check error:', err.message);
    return sendAiUnavailable(res);
  } finally {
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
});

module.exports = router;
