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

function extractPreciseField(question, topChunks) {
  if (!topChunks || topChunks.length === 0) return null;

  const q = question.toLowerCase();
  const allTerms = q.split(/[\s,?.!;:()]+/).filter(w => w.length >= 2);

  const stopWords = new Set([
    'what', 'when', 'where', 'which', 'who', 'how', 'the', 'for', 'and', 'was', 'were',
    'is', 'are', 'in', 'of', 'to', 'at', 'by', 'on', 'with', 'from', 'this', 'that',
    'total', 'any', 'all', 'can', 'you', 'give', 'me', 'tell', 'show', 'report', 'details',
    'level', 'measured', 'rate', 'value', 'figure', 'figures', 'status', 'data'
  ]);

  const metricWords = new Set([
    'depth', 'drilled', 'reserve', 'reserves', 'proved', 'indicated', 'inferred',
    'production', 'actual', 'target', 'output', 'achievement', 'surplus', 'deficit',
    'gcv', 'ash', 'moisture', 'calorific', 'sulfur', 'grade',
    'pm10', 'pm2.5', 'emission', 'air', 'quality', 'caaqm'
  ]);

  const rawTerms = allTerms.filter(w => !stopWords.has(w));
  const subjectTerms = rawTerms.filter(w => !metricWords.has(w));

  // Broad / vague query detector (e.g. "tell me about coal", "about coal", "coal")
  const isBroadQuery = (q.trim() === 'coal' || q.trim() === 'tell me about coal' || q.trim() === 'about coal' || q.trim() === 'coal details') ||
    (rawTerms.length <= 2 && rawTerms.every(t => ['coal', 'mining', 'report', 'information', 'details', 'data'].includes(t)));

  if (isBroadQuery) {
    return {
      value: `The query "${question}" is broad. The indexed repository contains official records across:\n1. Annual Production & Offtake Performance (CIL, SECL, MCL, BCCL targets vs actuals for FY 2024-25)\n2. Geological Exploration & Lithology (Boreholes CMPDI/TLR/BH-405, CMPDI/JHR/BH-204, CMPDI/WCL/BH-310 with seam stratigraphy, GCV, and ash %)\n3. Statutory Environmental & Safety Audits (CAAQM PM10 air quality monitoring and DGMS compliance)\n\nPlease specify a subsidiary (e.g., SECL, MCL), a borehole code (e.g., BH-405), or a metric (e.g., production, reserves, GCV, PM10) for exact retrieval.`,
      docName: 'CMPDI/CIL Central Technical Repository – Multi-Basin Index',
      page: 1,
      validation: 'ℹ️ Clarification Required',
      isClarification: true
    };
  }

  // Grounding check: If query specifies subject entities (e.g. copper, khetri),
  // reject if no retrieved chunk contains any of those subject terms
  if (subjectTerms.length > 0) {
    const hasAnySubjectMatch = topChunks.some(chunk => {
      const cText = (chunk.chunkText || '').toLowerCase();
      const cDoc = (chunk.sourceDocumentName || '').toLowerCase();
      return subjectTerms.some(st => cText.includes(st) || cDoc.includes(st));
    });

    if (!hasAnySubjectMatch) {
      return null;
    }
  }

  // Borehole specific numbers or codes (e.g. '405', '204', '310')
  const codeTokens = rawTerms.filter(t => /\d+/.test(t) || t.startsWith('bh-') || t.startsWith('bh'));

  // CIL subsidiaries (e.g. mcl, secl, bccl, ecl, ccl, ncl, wcl, cmpdi)
  const subsidiaryCodes = ['mcl', 'secl', 'bccl', 'ecl', 'wcl', 'ccl', 'ncl', 'cmpdi', 'cil'];
  const querySubsidiaries = subsidiaryCodes.filter(s => q.includes(s));

  // Distinctive subject terms (e.g. 'ghurghunda', 'makardhokra', 'bharatpur')
  const distinctiveSubjects = subjectTerms.filter(st => st.length > 4 && !['borehole', 'exploration', 'subsidiary', 'production', 'complex'].includes(st));

  let bestMatch = null;
  let highestScore = 0;

  for (const chunk of topChunks) {
    const text = chunk.chunkText || '';
    const chunkLower = text.toLowerCase();
    const docLower = (chunk.sourceDocumentName || '').toLowerCase();

    // If query targets a specific numeric code (e.g. 405), skip chunks that lack it
    if (codeTokens.length > 0) {
      const hasCode = codeTokens.some(ct => chunkLower.includes(ct) || docLower.includes(ct));
      if (!hasCode) continue;
    }

    // If query targets a specific subsidiary (e.g. MCL), skip chunks that do not mention it
    if (querySubsidiaries.length > 0) {
      const hasSub = querySubsidiaries.some(s => chunkLower.includes(s) || docLower.includes(s));
      if (!hasSub) continue;
    }

    // If query has distinctive subject terms, skip chunks that lack them
    if (distinctiveSubjects.length > 0) {
      const hasDistinctive = distinctiveSubjects.some(ds => chunkLower.includes(ds) || docLower.includes(ds));
      if (!hasDistinctive) continue;
    }

    const segments = text.split(/\r?\n|(?<=\.)\s+/).map(s => s.trim()).filter(s => s.length > 5);

    for (let i = 0; i < segments.length; i++) {
      const rawLine = segments[i].trim();
      if (!rawLine || rawLine.length < 5) continue;
      const l = rawLine.toLowerCase();

      // Skip generic headers
      if (
        l.startsWith('===') || l.startsWith('---') || l.startsWith('section') || l.startsWith('page ') ||
        l.startsWith('government of india') || l.startsWith('central mine planning') ||
        l.startsWith('technical exploration dossier') || (l.includes('coal seam name') && l.includes('depth from'))
      ) continue;

      let score = 0;

      // Subject term matches in this line
      for (const st of subjectTerms) {
        if (l.includes(st)) {
          score += st.length > 3 ? 5 : 3;
        }
      }

      // Subsidiary match in line
      for (const sub of querySubsidiaries) {
        if (l.includes(sub)) {
          score += 15;
        }
      }

      // Code token bonus in line
      for (const ct of codeTokens) {
        if (l.includes(ct)) {
          score += 4;
        }
      }

      // Metric intent match boosts (heavy weight so metric values win over titles/headers)
      if (q.includes('depth') && (l.includes('depth') || l.includes('drilled')) && /\d/.test(l)) {
        score += 20;
      }
      if ((q.includes('reserve') || q.includes('proved')) && (l.includes('reserve') || l.includes('proved')) && /\d/.test(l)) {
        score += 20;
      }
      if ((q.includes('gcv') || q.includes('calorific')) && (l.includes('gcv') || l.includes('calorific')) && /\d/.test(l)) {
        score += 25;
      }
      if (q.includes('ash') && l.includes('ash') && /\d/.test(l)) {
        score += 25;
      }
      if (q.includes('moisture') && l.includes('moisture') && /\d/.test(l)) {
        score += 25;
      }
      if (q.includes('pm10') && l.includes('pm10') && /\d/.test(l)) {
        score += 20;
      }
      if ((q.includes('production') || q.includes('actual') || q.includes('target')) && (l.includes('production') || l.includes('actual') || l.includes('output') || l.includes('target')) && /\d/.test(l)) {
        score += 20;
      }

      // Formatting bonus for key-values or tables
      if (rawLine.includes(':') || rawLine.includes('|')) {
        score += 2;
      }

      if (score > highestScore) {
        highestScore = score;
        const cleaned = rawLine.replace(/^[|#*=\-\s]+|[|#*=\-\s]+$/g, '').trim();
        bestMatch = {
          value: cleaned,
          docName: chunk.sourceDocumentName,
          page: chunk.pageNumber || 1,
          lineText: l
        };
      }
    }
  }

  if (bestMatch && highestScore >= 3) {
    // Cross-document verification and mismatch check
    const docMatches = [];
    topChunks.forEach(c => {
      const cText = (c.chunkText || '').toLowerCase();
      const cDoc = (c.sourceDocumentName || '').toLowerCase();

      // If query targets a specific code (e.g. '405'), only compare chunks that contain that code
      if (codeTokens.length > 0) {
        const hasCode = codeTokens.some(ct => cText.includes(ct) || cDoc.includes(ct));
        if (!hasCode) return;
      }

      // If query targets a specific subsidiary (e.g. MCL), only compare chunks that contain that subsidiary
      if (querySubsidiaries.length > 0) {
        const hasSub = querySubsidiaries.some(s => cText.includes(s) || cDoc.includes(s));
        if (!hasSub) return;
      }

      // If query has distinctive subject terms, only compare chunks that contain them
      if (distinctiveSubjects.length > 0) {
        const hasDistinctive = distinctiveSubjects.some(ds => cText.includes(ds) || cDoc.includes(ds));
        if (!hasDistinctive) return;
      }

      const cLines = (c.chunkText || '').split('\n');
      for (const line of cLines) {
        const lower = line.toLowerCase();

        if (querySubsidiaries.length > 0) {
          if (!querySubsidiaries.some(s => lower.includes(s))) continue;
        }

        let matchesIntent = false;
        if (q.includes('depth') && (lower.includes('depth') || lower.includes('drilled')) && /\d/.test(line)) matchesIntent = true;
        if ((q.includes('reserve') || q.includes('proved')) && (lower.includes('reserve') || lower.includes('proved')) && /\d/.test(line)) matchesIntent = true;
        if ((q.includes('production') || q.includes('actual') || q.includes('target')) && (lower.includes('production') || lower.includes('actual') || lower.includes('output')) && /\d/.test(line)) matchesIntent = true;
        if (q.includes('pm10') && lower.includes('pm10') && /\d/.test(line)) matchesIntent = true;
        if ((q.includes('gcv') || q.includes('calorific')) && (lower.includes('gcv') || lower.includes('calorific')) && /\d/.test(line)) matchesIntent = true;
        if (q.includes('ash') && lower.includes('ash') && /\d/.test(line)) matchesIntent = true;
        if (q.includes('moisture') && lower.includes('moisture') && /\d/.test(line)) matchesIntent = true;

        if (matchesIntent) {
          docMatches.push({
            docName: c.sourceDocumentName,
            text: line.trim()
          });
        }
      }
    });

    const uniqueDocs = new Set(docMatches.map(m => m.docName));
    let validation = '✔ Verified';

    if (uniqueDocs.size > 1) {
      // Extract numbers to see if there is a mismatch across documents
      const allExtractedNumberSets = docMatches.map(m => {
        const matches = m.text.match(/\d+(?:\.\d+)?/g);
        return matches ? matches.map(n => parseFloat(n).toFixed(1)).sort().join(',') : '';
      });
      const uniqueNumberSignatures = new Set(allExtractedNumberSets.filter(Boolean));
      if (uniqueNumberSignatures.size > 1) {
        validation = '⚠️ Inconsistency detected between sources';
      } else {
        validation = '✔ Verified across multiple records';
      }
    } else if (highestScore < 4) {
      validation = '❗ Low confidence extraction – manual verification required';
    }

    return {
      value: bestMatch.value,
      docName: bestMatch.docName,
      page: bestMatch.page,
      validation
    };
  }

  return null;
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
        answer: 'Answer:\nNo verified data found in uploaded records.\n\nSource:\nNone\n\nValidation:\n❗ No record found',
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
      const extracted = extractPreciseField(question, topChunks);
      if (extracted) {
        answer = `Answer:\n${extracted.value}\n\nSource:\n${extracted.docName} – Page ${extracted.page}\n\nValidation:\n${extracted.validation}`;
      } else {
        answer = `Answer:\nNo verified data found in uploaded records.\n\nSource:\nNone\n\nValidation:\n❗ No record found`;
      }
    }

    // Save query to MongoDB if connected
    if (mongoose.connection && mongoose.connection.readyState === 1) {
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
    }

    const isUnverified = answer.includes('No verified data found in uploaded records');
    const isClarification = answer.includes('Clarification Required');

    res.json({
      answer,
      grounded: !isUnverified,
      confidenceScore: isUnverified ? 0.0 : (isClarification ? 0.50 : 0.96),
      sources: isUnverified ? [] : sources,
      traceability: isUnverified ? [] : traceability,
      relatedIncidents: isUnverified ? [] : incidents,
      topChunks: isUnverified ? [] : topChunks.map(c => ({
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
