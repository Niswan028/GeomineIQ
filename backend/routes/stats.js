const express = require('express');
const Document = require('../models/Document');
const Entity = require('../models/Entity');
const Alert = require('../models/Alert');
const Query = require('../models/Query');

const router = express.Router();

router.get('/stats', async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalDocuments, totalEntities, activeAlerts, queriesToday] = await Promise.all([
      Document.countDocuments(),
      Entity.countDocuments(),
      Alert.countDocuments({ resolved: false }),
      Query.countDocuments({ timestamp: { $gte: startOfToday } })
    ]);

    res.json({ totalDocuments, totalEntities, activeAlerts, queriesToday });
  } catch (error) {
    console.error('Stats error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
