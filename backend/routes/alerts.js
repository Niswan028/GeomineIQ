const express = require('express');
const Alert = require('../models/Alert');
const { detectRisks } = require('../middleware/riskDetector');

const router = express.Router();

router.get('/alerts', async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/alerts/active', async (req, res) => {
  try {
    const alerts = await Alert.find({ resolved: false }).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/alerts/resolve/:id', async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, { resolved: true }, { new: true });
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/alerts/run-detection', async (req, res) => {
  try {
    const count = await detectRisks();
    res.json({ newAlerts: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
