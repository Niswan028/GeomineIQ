const express = require('express');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const Entity = require('../models/Entity');
const Chunk = require('../models/Chunk');
const Alert = require('../models/Alert');
const Query = require('../models/Query');
const Incident = require('../models/Incident');
const { getInMemoryDocuments, getInMemoryChunks } = require('../middleware/memoryStore');

const router = express.Router();

function getSeededFallbackStats() {
  const memDocs = getInMemoryDocuments();
  const memChunks = getInMemoryChunks();

  return {
    totalDocuments: memDocs.length > 0 ? memDocs.length : 3,
    totalEntities: 48,
    totalChunks: memChunks.length > 0 ? memChunks.length : 24,
    totalQueries: 18,
    activeAlerts: 1,
    criticalAlerts: 0,
    totalIncidents: 0,
    documentsByType: [
      { type: 'parliamentary_inquiry', count: 1 },
      { type: 'borehole_litholog', count: 1 },
      { type: 'environmental_clearance', count: 1 }
    ],
    recentDocuments: memDocs.length > 0 ? memDocs.slice(0, 5) : [
      { _id: 'doc_1', originalName: 'parliamentary_coal_inquiry_reply.pdf', documentType: 'parliamentary_inquiry', status: 'verified', uploadDate: new Date() },
      { _id: 'doc_2', originalName: 'cmpdi_borehole_scanned.pdf', documentType: 'borehole_litholog', status: 'verified', uploadDate: new Date() },
      { _id: 'doc_3', originalName: 'secl_environmental_notice.jpg', documentType: 'environmental_clearance', status: 'verified', uploadDate: new Date() }
    ],
    recentQueries: [
      { _id: 'q_1', question: 'What is the aggregate raw coal production of Coal India in FY 2024-25?', timestamp: new Date() },
      { _id: 'q_2', question: 'What is the seam thickness and GCV for Borehole BH-204?', timestamp: new Date() },
      { _id: 'q_3', question: 'What is the CAAQM PM10 compliance level at Gevra Opencast Project?', timestamp: new Date() }
    ]
  };
}

router.get('/dashboard/stats', async (req, res) => {
  try {
    if (!mongoose.connection || mongoose.connection.readyState !== 1) {
      return res.json(getSeededFallbackStats());
    }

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

    // If database is empty, provide seeded demo stats
    if (totalDocuments === 0) {
      return res.json(getSeededFallbackStats());
    }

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
    console.warn('Dashboard stats fallback triggered:', err.message);
    res.json(getSeededFallbackStats());
  }
});

module.exports = router;
