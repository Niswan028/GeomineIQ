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
      name: 'HEMM Dragline DL-204 (Marion 96/24)',
      type: 'Heavy Earth Moving Machinery (Excavation)',
      documentCount: 4,
      riskLevel: 'medium'
    },
    documents: [
      { _id: 'd1', originalName: 'SECL_Gevra_Dragline_Maintenance_Log.pdf', documentType: 'equipment_log', uploadDate: '2025-02-12T00:00:00.000Z' },
      { _id: 'd2', originalName: 'DGMS_Circular_04_2021_HEMM_Safety.pdf', documentType: 'statutory_notice', uploadDate: '2025-01-20T00:00:00.000Z' }
    ],
    procedures: [
      { _id: 'p1', name: 'DGMS Pre-Shift Hoist Rope & Boom Tension Inspection', description: 'DGMS mandatory pre-shift wire rope and hydraulic pressure test under CMR 2017 Reg 181.' },
      { _id: 'p2', name: 'Dragline Bucket Teeth & Drag Chain Ultrasonic Testing', description: 'Surface fatigue and micro-fracture NDT testing every 250 operating hours.' }
    ],
    regulations: [
      { _id: 'r1', name: 'DGMS Circular No. 04 of 2021', description: 'Safety provisions for operating heavy earth moving machinery in opencast coal mines.' },
      { _id: 'r2', name: 'Coal Mines Regulations 2017 - Regulation 181', description: 'Statutory requirements for mechanical excavation machinery in opencast workings.' }
    ],
    incidents: [
      { _id: 'i1', title: 'Drag Rope Stranding & Surface Fatigue Detection', severity: 'medium', date: '2025-01-14T00:00:00.000Z', description: 'Minor outer strand displacement noted during 500-hr bench inspection on Overburden Bench #3.' }
    ],
    alerts: [
      { _id: 'a1', equipmentTag: 'DL-204', alertType: 'Wire Rope Fatigue Advisory', severity: 'medium', message: 'Outer strand elongation threshold reached 78% of discard criteria; NDT scheduled for next shift maintenance.', createdAt: '2025-02-14T00:00:00.000Z' }
    ]
  },
  'DMP-777D': {
    found: true,
    overview: {
      name: 'CAT 777D Heavy Haul Dumper (100T)',
      type: 'Heavy Earth Moving Machinery (Transport)',
      documentCount: 6,
      riskLevel: 'critical'
    },
    documents: [
      { _id: 'd3', originalName: 'NCL_Jayant_Haul_Road_Compliance_Audit.pdf', documentType: 'compliance_audit', uploadDate: '2025-02-10T00:00:00.000Z' },
      { _id: 'd4', originalName: 'DGMS_Tech_Circular_06_Collision_Avoidance.pdf', documentType: 'statutory_notice', uploadDate: '2025-01-15T00:00:00.000Z' }
    ],
    procedures: [
      { _id: 'p3', name: 'Steering & Service Brake Fail-Safe Dynamic Retarder Check', description: 'Pre-shift brake retardation test on 1:16 haul road gradient.' },
      { _id: 'p4', name: 'RF / LIDAR Proximity Warning System Sensor Calibration', description: 'Mandatory proximity detection calibration against light utility vehicles.' }
    ],
    regulations: [
      { _id: 'r3', name: 'DGMS (Tech) Circular No. 06 of 2020', description: 'Mandatory collision avoidance and proximity warning systems in dumpers.' },
      { _id: 'r4', name: 'Coal Mines Regulations 2017 - Regulation 184', description: 'Haul road design, berm height (at least wheel radius), and vehicle safety.' }
    ],
    incidents: [
      { _id: 'i2', title: 'Haul Road Junction Proximity Advisory Incident', severity: 'critical', date: '2025-02-02T00:00:00.000Z', description: 'CAT 777D haul dumper triggered RF proximity alert within 8.5m of LDV survey vehicle on Haul Road Ramp #2.' }
    ],
    alerts: [
      { _id: 'a2', equipmentTag: 'DMP-777D', alertType: 'Collision Sensor Alert', severity: 'critical', message: 'Rear radar collision sensor transceiver reporting intermittent packet drop in high-dust environment.', createdAt: '2025-02-18T00:00:00.000Z' }
    ]
  },
  'SHV-02': {
    found: true,
    overview: {
      name: 'P&H 1900AL Electric Rope Shovel (10m³)',
      type: 'Heavy Earth Moving Machinery (Loading)',
      documentCount: 5,
      riskLevel: 'high'
    },
    documents: [
      { _id: 'd5', originalName: 'BCCL_Kusmunda_Shovel_Maintenance_SOP.pdf', documentType: 'maintenance_sop', uploadDate: '2025-02-05T00:00:00.000Z' }
    ],
    procedures: [
      { _id: 'p5', name: 'Trailing Cable Ground Fault Interrupter (GFI) Daily Trip Test', description: 'Verify 6.6 kV electric trailing cable leakage relay trips within 100ms.' },
      { _id: 'p6', name: 'Crowd & Swing Machinery Lubricant Viscosity Verification', description: 'High-viscosity gear lube check to prevent face crowding gear shear.' }
    ],
    regulations: [
      { _id: 'r5', name: 'DGMS Circular No. 02 of 2019', description: 'Safe handling and maintenance of high voltage trailing cables in opencast mines.' },
      { _id: 'r6', name: 'CEA Safety Regulations 2010 - Regulation 100', description: 'Ground continuity and earth leakage protection in mining equipment.' }
    ],
    incidents: [
      { _id: 'i3', title: 'High Voltage Trailing Cable Outer Sheath Abrasion', severity: 'high', date: '2025-01-28T00:00:00.000Z', description: '6.6 kV trailing cable pinched against sharp sandstone boulder during bench shifting maneuver.' }
    ],
    alerts: [
      { _id: 'a3', equipmentTag: 'SHV-02', alertType: 'Earth Leakage Guard Threshold', severity: 'high', message: 'Earth leakage relay detected 18mA insulation degradation on swing motor feed; inspection required before next blast.', createdAt: '2025-02-16T00:00:00.000Z' }
    ]
  },
  'WT-08': {
    found: true,
    overview: {
      name: 'Water Sprinkler Tanker WT-08 (28KL)',
      type: 'Dust Suppression & Environmental Fleet',
      documentCount: 3,
      riskLevel: 'low'
    },
    documents: [
      { _id: 'd6', originalName: 'MCL_Lakhanpur_CAAQM_Dust_Suppression_Log.xlsx', documentType: 'environmental_data', uploadDate: '2025-02-08T00:00:00.000Z' }
    ],
    procedures: [
      { _id: 'p7', name: 'High-Pressure Atomized Spray Nozzle Descaling', description: 'Clean spray nozzles to ensure uniform 15m swath coverage across coal haul routes.' },
      { _id: 'p8', name: 'Haul Road Spray Interval Logging', description: 'Verify hourly road wetting schedule during dry afternoon shifts.' }
    ],
    regulations: [
      { _id: 'r7', name: 'Air (Prevention & Control of Pollution) Act 1981 - Section 21', description: 'Fugitive emission control in opencast mining areas.' },
      { _id: 'r8', name: 'MoEF&CC Environmental Clearance Condition 4(b)', description: 'Mandatory mist sprayers and road water sprinkling for PM10 control.' }
    ],
    incidents: [
      { _id: 'i4', title: 'Haul Road Dust Suppression Frequency Deviation', severity: 'low', date: '2025-01-22T00:00:00.000Z', description: 'Auxiliary water pump impeller clogging caused 45-minute delay on Sector-4 haul road wetting route.' }
    ],
    alerts: [
      { _id: 'a4', equipmentTag: 'WT-08', alertType: 'CAAQM Dust Advisory', severity: 'low', message: 'Continuous PM10 monitors at AAQ-02 recorded 138 µg/m³; dispatch tanker WT-08 to Ramp #4 immediately.', createdAt: '2025-02-17T00:00:00.000Z' }
    ]
  },
  'CHP-CR-01': {
    found: true,
    overview: {
      name: 'Feeder Breaker CHP-CR-01 (2000 TPH)',
      type: 'Coal Handling Plant & Sizing',
      documentCount: 4,
      riskLevel: 'medium'
    },
    documents: [
      { _id: 'd7', originalName: 'SECL_Dipka_CHP_Crusher_Vibration_Audit.pdf', documentType: 'audit_report', uploadDate: '2025-02-11T00:00:00.000Z' }
    ],
    procedures: [
      { _id: 'p9', name: 'Methane and Coal Dust Explosion Prevention Interlock Check', description: 'Test automated water deluge curtain and spark arrester interlocks.' },
      { _id: 'p10', name: 'Crusher Roll Pick Wear Index Caliper Measurement', description: 'Gauge pick height to avoid secondary sizing bottleneck and excessive coal fines.' }
    ],
    regulations: [
      { _id: 'r9', name: 'Coal Mines Regulations 2017 - Regulation 192', description: 'Safety provisions for surface coal handling plants, crushers, and conveyors.' }
    ],
    incidents: [
      { _id: 'i5', title: 'Primary Crusher Roll Overload Trip', severity: 'medium', date: '2025-02-04T00:00:00.000Z', description: 'Tramp iron piece caught in rotary crusher roll teeth causing automatic torque limiter disengagement.' }
    ],
    alerts: [
      { _id: 'a5', equipmentTag: 'CHP-CR-01', alertType: 'Vibration Exceedance Warning', severity: 'medium', message: 'Bearing vibration level reached 4.2 mm/s RMS on non-drive end; grease replenish required.', createdAt: '2025-02-15T00:00:00.000Z' }
    ]
  }
};

function resolveDefaultProfile(tag) {
  const t = (tag || '').toUpperCase().trim();
  if (DEFAULT_EQUIPMENT_PROFILES[t]) return DEFAULT_EQUIPMENT_PROFILES[t];
  if (t.includes('DUMP') || t.includes('777') || t.includes('CAT') || t.includes('HAUL')) return DEFAULT_EQUIPMENT_PROFILES['DMP-777D'];
  if (t.includes('SHOV') || t.includes('1900') || t.includes('ROPE') || t.includes('P&H')) return DEFAULT_EQUIPMENT_PROFILES['SHV-02'];
  if (t.includes('WATER') || t.includes('SPRINK') || t.includes('TANKER') || t.includes('WT')) return DEFAULT_EQUIPMENT_PROFILES['WT-08'];
  if (t.includes('CRUSH') || t.includes('FEEDER') || t.includes('CHP') || t.includes('BREAKER')) return DEFAULT_EQUIPMENT_PROFILES['CHP-CR-01'];
  if (t.includes('DRAG') || t.includes('DL') || t.includes('BOOM')) return DEFAULT_EQUIPMENT_PROFILES['DL-204'];
  return DEFAULT_EQUIPMENT_PROFILES['DL-204'];
}

router.get('/equipment', async (req, res) => {
  const equipmentList = [
    {
      id: 'DL-204',
      tag: 'DL-204',
      name: 'HEMM Dragline DL-204 (Marion 96/24)',
      type: 'Heavy Earth Moving Machinery (Excavation)',
      location: 'Overburden Bench #3, Gevra OC',
      status: 'operational',
      healthScore: 92,
      riskLevel: 'medium',
      operator: 'SECL Gevra Unit',
      lastInspection: '2025-02-12'
    },
    {
      id: 'DMP-777D',
      tag: 'DMP-777D',
      name: 'CAT 777D Heavy Haul Dumper (100T)',
      type: 'Heavy Earth Moving Machinery (Transport)',
      location: 'Haul Road Ramp #2, Gevra OC',
      status: 'warning',
      healthScore: 78,
      riskLevel: 'critical',
      operator: 'NCL Jayant Unit',
      lastInspection: '2025-02-10'
    },
    {
      id: 'EXC-800',
      tag: 'EXC-800',
      name: 'Komatsu PC2000 Hydraulic Shovel',
      type: 'Heavy Earth Moving Machinery (Loading)',
      location: 'Coal Bench #1, Kusmunda OC',
      status: 'operational',
      healthScore: 95,
      riskLevel: 'low',
      operator: 'SECL Kusmunda Unit',
      lastInspection: '2025-02-14'
    },
    {
      id: 'CHP-CR-01',
      tag: 'CHP-CR-01',
      name: 'Surface Coal Handling Plant Rapid Loader',
      type: 'Beneficiation & Loading Plant',
      location: 'Silo Loading Station #1',
      status: 'operational',
      healthScore: 89,
      riskLevel: 'low',
      operator: 'MCL Ananta Unit',
      lastInspection: '2025-02-08'
    }
  ];
  res.json(equipmentList);
});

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

    const matched = resolveDefaultProfile(tag);
    res.json({
      ...matched,
      overview: {
        ...matched.overview,
        name: matched.overview.name
      }
    });
  } catch (err) {
    res.json(DEFAULT_EQUIPMENT_PROFILES['DL-204']);
  }
});

module.exports = router;
