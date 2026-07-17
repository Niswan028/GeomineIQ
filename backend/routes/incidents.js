const express = require('express');
const Groq = require('groq-sdk');
const Incident = require('../models/Incident');

const router = express.Router();

router.get('/incidents', async (req, res) => {
  try {
    const incidents = await Incident.find().sort({ date: -1 });
    res.json(incidents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/incidents/ingest', async (req, res) => {
  try {
    const { incidents } = req.body;
    if (!Array.isArray(incidents) || incidents.length === 0)
      return res.status(400).json({ error: 'incidents array required' });
    const saved = await Incident.insertMany(incidents);
    res.status(201).json({ inserted: saved.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/incidents/patterns', async (req, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === 'your_groq_api_key')
      return res.status(500).json({ error: 'GROQ_API_KEY not configured' });

    const allIncidents = await Incident.find();
    if (allIncidents.length === 0)
      return res.json({ patterns: [] });

    const prompt = `Analyze these industrial incident records and identify systemic patterns.

Incidents:
${allIncidents.map(i => `${i.title}: ${i.description} Equipment: ${i.equipmentTag}`).join('\n')}

Return ONLY valid JSON:
{
  "patterns": [
    {
      "pattern": "pattern description",
      "frequency": number,
      "equipmentInvolved": ["list"],
      "recommendation": "prevention recommendation"
    }
  ]
}`;

    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024
    });
    const raw = completion.choices[0].message.content.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(raw);

    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
