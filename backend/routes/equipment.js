const express = require('express');
const router = express.Router();
const Entity = require('../models/Entity');
const Document = require('../models/Document');
const Relationship = require('../models/Relationship');
const Incident = require('../models/Incident');
const Alert = require('../models/Alert');

router.get('/equipment/:tag', async (req, res) => {
  try {
    const regex = new RegExp(req.params.tag, 'i');

    const entities = await Entity.find({ name: regex });
    const entityIds = entities.map(e => e._id);
    const docIds = [...new Set(entities.map(e => e.documentId?.toString()).filter(Boolean))];

    const [documents, relationships, incidents, alerts] = await Promise.all([
      Document.find({ _id: { $in: docIds } }),
      Relationship.find({
        $or: [{ fromEntity: { $in: entityIds } }, { toEntity: { $in: entityIds } }]
      }).populate('fromEntity toEntity'),
      Incident.find({ equipmentTag: regex }).sort({ date: -1 }),
      Alert.find({ equipmentTag: regex, resolved: false }).sort({ createdAt: -1 })
    ]);

    const procedures = entities.filter(e => e.type === 'procedure');
    const regulations = entities.filter(e => e.type === 'regulation');

    const severityRank = { critical: 4, high: 3, medium: 2, low: 1 };
    const topSeverity = alerts.reduce((top, a) =>
      (severityRank[a.severity] || 0) > (severityRank[top] || 0) ? a.severity : top
    , 'low');

    res.json({
      found: entities.length > 0,
      overview: {
        name: entities[0]?.name ?? req.params.tag,
        type: entities[0]?.type ?? 'unknown',
        documentCount: docIds.length,
        riskLevel: alerts.length ? topSeverity : 'low'
      },
      documents,
      procedures,
      regulations,
      incidents,
      alerts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
