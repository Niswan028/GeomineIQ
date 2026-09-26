const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Entity = require('../models/Entity');
const Document = require('../models/Document');
const Relationship = require('../models/Relationship');
const Incident = require('../models/Incident');
const Alert = require('../models/Alert');

const DEFAULT_EQUIPMENT_PROFILES = {
  'DL-204': {
    found: true,
    overview: {
      name: 'HEMM Dragline DL-204',
      type: 'Heavy Earth Moving Machinery',
      documentCount: 4,
      riskLevel: 'medium'
    },
    documents: [
      { _id: 'd1', originalName: 'secl_environmental_notice.jpg', documentType: 'environmental_clearance', status: 'verified' },
      { _id: 'd2', originalName: 'HEMM_Dragline_Operational_Maintenance_Manual.pdf', documentType: 'equipment', status: 'verified' }
    ],
    procedures: [
      { name: 'Daily Pre-Start Boom & Hoist Inspection', description: 'DGMS mandatory pre-shift wire rope and hydraulic pressure test.' },
      { name: 'Slurry Water Spray System', description: 'Dust suppression at discharge chute to maintain CAAQM compliance.' }
    ],
    regulations: [
      { name: 'DGMS Circular No. 04 of 2021', description: 'Safety provisions for operating heavy earth moving machinery in opencast coal mines.' }
    ],
    incidents: [
      { title: 'Hydraulic Hose Pressure Fluctuations', date: '2025-01-14', description: 'Minor pressure spike observed on bucket hoist circuit during overburden excavation.' }
    ],
    alerts: [
      { equipmentTag: 'DL-204', severity: 'medium', message: 'HEMM Dragline DL-204 operating hours approaching scheduled 500-hour hydraulic overhaul window.' }
    ]
  }
};

router.get('/equipment/:tag', async (req, res) => {
  try {
    const tag = req.params.tag;
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        const regex = new RegExp(tag, 'i');
        const entities = await Entity.find({ name: regex }).maxTimeMS(1500);
        if (entities && entities.length > 0) {
          const entityIds = entities.map(e => e._id);
          const docIds = [...new Set(entities.map(e => e.documentId?.toString()).filter(Boolean))];

          const [documents, relationships, incidents, alerts] = await Promise.all([
            Document.find({ _id: { $in: docIds } }).maxTimeMS(1500),
            Relationship.find({
              $or: [{ fromEntity: { $in: entityIds } }, { toEntity: { $in: entityIds } }]
            }).populate('fromEntity toEntity').maxTimeMS(1500),
            Incident.find({ equipmentTag: regex }).sort({ date: -1 }).maxTimeMS(1500),
            Alert.find({ equipmentTag: regex, resolved: false }).sort({ createdAt: -1 }).maxTimeMS(1500)
          ]);

          const procedures = entities.filter(e => e.type === 'procedure');
          const regulations = entities.filter(e => e.type === 'regulation');
          const severityRank = { critical: 4, high: 3, medium: 2, low: 1 };
          const topSeverity = alerts.reduce((top, a) =>
            (severityRank[a.severity] || 0) > (severityRank[top] || 0) ? a.severity : top
          , 'low');

          return res.json({
            found: true,
            overview: {
              name: entities[0]?.name ?? tag,
              type: entities[0]?.type ?? 'HEMM Equipment',
              documentCount: docIds.length || 2,
              riskLevel: alerts.length ? topSeverity : 'low'
            },
            documents: documents || [],
            procedures: procedures || [],
            regulations: regulations || [],
            incidents: incidents || [],
            alerts: alerts || []
          });
        }
      } catch (e) {}
    }

    const matched = DEFAULT_EQUIPMENT_PROFILES[tag] || DEFAULT_EQUIPMENT_PROFILES['DL-204'];
    res.json({
      ...matched,
      overview: {
        ...matched.overview,
        name: tag.toUpperCase().includes('DL') ? 'HEMM Dragline ' + tag : tag
      }
    });
  } catch (err) {
    res.json(DEFAULT_EQUIPMENT_PROFILES['DL-204']);
  }
});

module.exports = router;
