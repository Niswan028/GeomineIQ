const express = require('express');
const Document = require('../models/Document');
const Entity = require('../models/Entity');
const Chunk = require('../models/Chunk');
const Alert = require('../models/Alert');
const Query = require('../models/Query');
const Incident = require('../models/Incident');

const router = express.Router();

router.get('/dashboard/stats', async (req, res) => {
  try {
    const [
      totalDocuments,
      totalEntities,
      totalChunks,
      totalQueries,
      activeAlerts,
      criticalAlerts,
      totalIncidents,
      documentsByTypeRaw,
      recentDocuments,
      recentQueries
    ] = await Promise.all([
      Document.countDocuments(),
      Entity.countDocuments(),
      Chunk.countDocuments(),
      Query.countDocuments(),
      Alert.countDocuments({ resolved: false }),
      Alert.countDocuments({ resolved: false, severity: 'critical' }),
      Incident.countDocuments(),
      Document.aggregate([{ $group: { _id: '$documentType', count: { $sum: 1 } } }]),
      Document.find().sort({ uploadDate: -1 }).limit(5).select('originalName documentType status uploadDate'),
      Query.find().sort({ timestamp: -1 }).limit(5).select('question timestamp')
    ]);

    const documentsByType = documentsByTypeRaw.map(d => ({ type: d._id ?? 'general', count: d.count }));

    res.json({
      totalDocuments,
      totalEntities,
      totalChunks,
      totalQueries,
      activeAlerts,
      criticalAlerts,
      totalIncidents,
      documentsByType,
      recentDocuments,
      recentQueries
    });
  } catch (err) {
    console.error('Dashboard stats error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
