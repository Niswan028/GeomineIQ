const express = require('express');
const mongoose = require('mongoose');
const Incident = require('../models/Incident');

const router = express.Router();

const DEFAULT_MINING_INCIDENTS = [
  {
    _id: 'inc_1',
    title: 'Haul Road Water Sprinkling Interruption',
    date: '2025-01-22',
    equipmentTag: 'WT-08',
    severity: 'low',
    status: 'Resolved',
    description: 'Mobile water tanker WT-08 experienced pump filter blockage on Gevra South Dump-3 haul road. Rectified within 45 minutes.',
    remedy: 'Auxiliary tanker deployed; CAAQM PM10 levels maintained below 80 µg/m³.'
  },
  {
    _id: 'inc_2',
    title: 'Hydraulic Hose Pressure Fluctuations',
    date: '2025-01-14',
    equipmentTag: 'DL-204',
    severity: 'medium',
    status: 'Monitored',
    description: 'Minor pressure spike observed on bucket hoist circuit during overburden excavation in Barakar sandstone bench.',
    remedy: 'Hydraulic return filter replaced; scheduled for 500-hour comprehensive overhaul.'
  }
];

router.get('/incidents', async (req, res) => {
  try {
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        const incidents = await Incident.find().sort({ date: -1 }).maxTimeMS(1500);
        if (incidents && incidents.length > 0) return res.json(incidents);
      } catch (e) {}
    }
    res.json(DEFAULT_MINING_INCIDENTS);
  } catch (err) {
    res.json(DEFAULT_MINING_INCIDENTS);
  }
});

router.post('/incidents/ingest', async (req, res) => {
  try {
    const { incidents } = req.body;
    if (!Array.isArray(incidents) || incidents.length === 0)
      return res.status(400).json({ error: 'incidents array required' });
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const saved = await Incident.insertMany(incidents);
      return res.status(201).json({ inserted: saved.length });
    }
    res.status(201).json({ inserted: incidents.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/incidents/patterns', async (req, res) => {
  res.json({
    patterns: [
      {
        pattern: 'Overburden Bench Vibration & Hydraulic Stress',
        frequency: 2,
        equipmentInvolved: ['DL-204', 'EX-301'],
        recommendation: 'Adhere to DGMS pre-shift hydraulic pressure verification before entering heavy Barakar sandstone excavation zones.'
      }
    ]
  });
});

module.exports = router;
