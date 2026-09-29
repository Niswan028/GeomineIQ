const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Entity = require('../models/Entity');
const Relationship = require('../models/Relationship');
const { getInMemoryEntities, getInMemoryRelationships } = require('../middleware/memoryStore');

const DEFAULT_MINING_ENTITIES = [
  {
    _id: 'ent_bh204',
    name: 'Borehole CMPDI/JHR/BH-204',
    type: 'Geological Asset',
    description: 'Exploratory drilling borehole located in Jharia Sector-VII (Lat 23°47\'15"N, Long 86°24\'40"E) proving 14.85 MT reserves.',
    properties: {
      block: 'Jharia Sector-VII',
      status: 'Verified [✔]',
      riskLevel: 'Low Risk',
      connectedDocuments: 3,
      historicalIncidents: 0,
      maintenanceStatus: 'Active Exploration',
      insight: 'Barakar sandstone core recovery 92.4% with proven multi-seam coal column.'
    }
  },
  {
    _id: 'ent_seam_xviii',
    name: 'Coal Seam-XVIII',
    type: 'Coal Seam',
    description: 'Upper Barakar coal seam (Depth 42.5m - 46.8m, Thickness 4.3m, Ash 18.2%, GCV 5940 kcal/kg, Grade G3).',
    properties: {
      thickness: '4.3m',
      depthRange: '42.5m - 46.8m',
      grade: 'G3',
      riskLevel: 'Low Risk',
      status: 'Certified'
    }
  },
  {
    _id: 'ent_seam_xvii',
    name: 'Coal Seam-XVII',
    type: 'Coal Seam',
    description: 'Sub-surface Barakar coal seam (Depth 78.2m - 83.9m, Thickness 5.7m, Ash 22.4%, GCV 5420 kcal/kg, Grade G5).',
    properties: {
      thickness: '5.7m',
      depthRange: '78.2m - 83.9m',
      grade: 'G5',
      riskLevel: 'Low Risk',
      status: 'Certified'
    }
  },
  {
    _id: 'ent_seam_xvi',
    name: 'Coal Seam-XVI',
    type: 'Coal Seam',
    description: 'Major workable seam (Depth 115.1m - 122.4m, Thickness 7.3m, Ash 26.8%, GCV 4980 kcal/kg, Grade G7).',
    properties: {
      thickness: '7.3m',
      depthRange: '115.1m - 122.4m',
      grade: 'G7',
      riskLevel: 'Low Risk',
      status: 'Certified'
    }
  },
  {
    _id: 'ent_barakar',
    name: 'Barakar Sandstone Formation',
    type: 'Lithology',
    description: 'Medium to coarse grained feldspathic sandstone overburden matrix with high compressive strength.',
    properties: {
      lithology: 'Sandstone / Arenaceous Shale',
      recoveryRate: '92.4%',
      riskLevel: 'Low Risk',
      status: 'Stable'
    }
  },
  {
    _id: 'ent_cil',
    name: 'Coal India Limited (CIL)',
    type: 'Sovereign Enterprise',
    description: 'Apex national holding company under Ministry of Coal (FY 2024-25 Target 780.0 MT, Actual 773.6 MT, 99.18% achievement).',
    properties: {
      annualTarget: '780.0 MT',
      annualActual: '773.6 MT',
      totalOBR: '1619.7 Mcum',
      riskLevel: 'Low Risk',
      status: 'Active'
    }
  },
  {
    _id: 'ent_secl',
    name: 'South Eastern Coalfields (SECL)',
    type: 'Subsidiary',
    description: 'Major opencast and underground subsidiary operating in Chhattisgarh/MP (Production: 178.5 MT, Target: 182.0 MT).',
    properties: {
      target: '182.0 MT',
      actual: '178.5 MT',
      obr: '310.0 Mcum',
      riskLevel: 'Medium Risk',
      status: 'Operational Deficit (-3.5 MT)'
    }
  },
  {
    _id: 'ent_mcl',
    name: 'Mahanadi Coalfields (MCL)',
    type: 'Subsidiary',
    description: 'Top producing subsidiary in Odisha (Production: 206.1 MT against target of 204.0 MT, Surplus: +2.1 MT).',
    properties: {
      target: '204.0 MT',
      actual: '206.1 MT',
      obr: '255.4 Mcum',
      riskLevel: 'Low Risk',
      status: 'Surplus Achievement (+2.1 MT)'
    }
  },
  {
    _id: 'ent_gevra',
    name: 'Gevra Opencast Project',
    type: 'Mining Project',
    description: 'SECL flagship mega opencast mine (Stripping ratio 1.48 m³/t, CAAQM PM10 78 µg/m³, HEMM availability 86.4%).',
    properties: {
      strippingRatio: '1.48 m³/t',
      airQualityPM10: '78 µg/m³',
      riskLevel: 'Medium Risk',
      status: 'Statutory Compliance Audit Active'
    }
  },
  {
    _id: 'ent_dragline',
    name: 'HEMM Dragline DL-204',
    type: 'Equipment',
    description: 'Heavy Earth Moving Machinery 24/96 walking dragline deployed at Gevra OC overburden removal bench.',
    properties: {
      availability: '86.4%',
      bucketCapacity: '24 m³',
      riskLevel: 'High Risk',
      status: 'Maintenance Inspection Due',
      insight: 'Vibration pattern indicates preventive hydraulic overhaul needed.'
    }
  },
  {
    _id: 'ent_dgms_norm',
    name: 'DGMS Safety Directive & CAAQM Norm',
    type: 'Compliance',
    description: 'Statutory environmental standard specifying CAAQM PM10 < 100 µg/m³ and biological stabilization of South Dump-3.',
    properties: {
      regulator: 'DGMS / CPCB',
      deadline: '31-MAR-2025',
      riskLevel: 'High Risk',
      status: 'Time-Bound Action Required'
    }
  },
  {
    _id: 'ent_geologist',
    name: 'Dr. S. K. Mukherjee',
    type: 'Personnel',
    description: 'Chief Geologist, CMPDI Regional Institute-II (RI-II), Dhanbad. Authorized signatory for Jharia Sector-VII litholog.',
    properties: {
      designation: 'Chief Geologist',
      organization: 'CMPDI RI-II',
      riskLevel: 'Low Risk',
      status: 'Official Certifier'
    }
  }
];

const DEFAULT_MINING_RELATIONSHIPS = [
  {
    _id: 'rel_1',
    fromEntity: 'ent_bh204',
    toEntity: 'ent_seam_xviii',
    relationshipType: 'INTERSECTS_SEAM',
    description: 'Borehole BH-204 core drilling intersected Seam-XVIII at depth 42.5m.'
  },
  {
    _id: 'rel_2',
    fromEntity: 'ent_bh204',
    toEntity: 'ent_seam_xvii',
    relationshipType: 'INTERSECTS_SEAM',
    description: 'Borehole BH-204 core drilling intersected Seam-XVII at depth 78.2m.'
  },
  {
    _id: 'rel_3',
    fromEntity: 'ent_bh204',
    toEntity: 'ent_seam_xvi',
    relationshipType: 'INTERSECTS_SEAM',
    description: 'Borehole BH-204 core drilling intersected Seam-XVI at depth 115.1m.'
  },
  {
    _id: 'rel_4',
    fromEntity: 'ent_seam_xviii',
    toEntity: 'ent_barakar',
    relationshipType: 'HOSTED_IN',
    description: 'Seam XVIII stratigraphically hosted in Barakar sandstone formation.'
  },
  {
    _id: 'rel_5',
    fromEntity: 'ent_bh204',
    toEntity: 'ent_geologist',
    relationshipType: 'CERTIFIED_BY',
    description: 'Litholog analysis and reserve certification signed off by Dr. S. K. Mukherjee.'
  },
  {
    _id: 'rel_6',
    fromEntity: 'ent_cil',
    toEntity: 'ent_secl',
    relationshipType: 'CONTROLS_SUBSIDIARY',
    description: 'Coal India Limited directs operations and targets of SECL.'
  },
  {
    _id: 'rel_7',
    fromEntity: 'ent_cil',
    toEntity: 'ent_mcl',
    relationshipType: 'CONTROLS_SUBSIDIARY',
    description: 'Coal India Limited directs operations and targets of MCL.'
  },
  {
    _id: 'rel_8',
    fromEntity: 'ent_secl',
    toEntity: 'ent_gevra',
    relationshipType: 'OPERATES_PROJECT',
    description: 'SECL operates the Gevra Mega Opencast Project.'
  },
  {
    _id: 'rel_9',
    fromEntity: 'ent_gevra',
    toEntity: 'ent_dragline',
    relationshipType: 'DEPLOYS_EQUIPMENT',
    description: 'Gevra opencast project deploys HEMM Dragline DL-204 for overburden excavation.'
  },
  {
    _id: 'rel_10',
    fromEntity: 'ent_gevra',
    toEntity: 'ent_dgms_norm',
    relationshipType: 'REGULATED_BY',
    description: 'Gevra OC project operations audited under DGMS safety & CAAQM environmental directives.'
  }
];

router.get('/entities', async (req, res) => {
  try {
    const entityMap = new Map();

    // 1. Base mining entities (guarantees core domain structure)
    for (const ent of DEFAULT_MINING_ENTITIES) {
      entityMap.set(ent.name.trim().toLowerCase(), ent);
    }

    // 2. In-memory entities extracted from uploaded documents
    const memEntities = getInMemoryEntities();
    for (const ent of memEntities) {
      if (!ent?.name) continue;
      const key = ent.name.trim().toLowerCase();
      const existing = entityMap.get(key);
      if (existing) {
        entityMap.set(key, {
          ...existing,
          ...ent,
          properties: { ...(existing.properties || {}), ...(ent.properties || {}) }
        });
      } else {
        entityMap.set(key, ent);
      }
    }

    // 3. MongoDB entities (if connected)
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        const dbEntities = await Entity.find().maxTimeMS(1500);
        for (const ent of dbEntities) {
          if (!ent?.name) continue;
          const key = ent.name.trim().toLowerCase();
          const existing = entityMap.get(key);
          const entObj = ent.toObject ? ent.toObject() : ent;
          if (existing) {
            entityMap.set(key, { ...existing, ...entObj });
          } else {
            entityMap.set(key, entObj);
          }
        }
      } catch (e) {}
    }

    res.json(Array.from(entityMap.values()));
  } catch (error) {
    console.error('Entities fetch error:', error.message);
    res.json(DEFAULT_MINING_ENTITIES);
  }
});

router.get('/relationships', async (req, res) => {
  try {
    const relMap = new Map();

    // 1. Base mining relationships
    for (const rel of DEFAULT_MINING_RELATIONSHIPS) {
      const key = `${rel.fromEntity}_${rel.toEntity}_${rel.relationshipType}`;
      relMap.set(key, rel);
    }

    // 2. In-memory relationships extracted from uploaded documents
    const memRels = getInMemoryRelationships();
    for (const rel of memRels) {
      const fromId = typeof rel.fromEntity === 'object' ? (rel.fromEntity._id || rel.fromEntity.name) : rel.fromEntity;
      const toId = typeof rel.toEntity === 'object' ? (rel.toEntity._id || rel.toEntity.name) : rel.toEntity;
      const key = `${fromId}_${toId}_${rel.relationshipType}`;
      relMap.set(key, rel);
    }

    // 3. MongoDB relationships (if connected)
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        const dbRels = await Relationship.find()
          .populate('fromEntity')
          .populate('toEntity')
          .maxTimeMS(1500);
        for (const rel of dbRels) {
          const fromId = typeof rel.fromEntity === 'object' ? (rel.fromEntity._id || rel.fromEntity.name) : rel.fromEntity;
          const toId = typeof rel.toEntity === 'object' ? (rel.toEntity._id || rel.toEntity.name) : rel.toEntity;
          const key = `${fromId}_${toId}_${rel.relationshipType}`;
          const relObj = rel.toObject ? rel.toObject() : rel;
          relMap.set(key, relObj);
        }
      } catch (e) {}
    }

    res.json(Array.from(relMap.values()));
  } catch (error) {
    console.error('Relationships fetch error:', error.message);
    res.json(DEFAULT_MINING_RELATIONSHIPS);
  }
});

const COALFIELD_GIS_DATA = [
  {
    id: 'cf-jharia',
    name: 'Jharia Coalfield (Sector-VII)',
    subsidiary: 'BCCL',
    subsidiaryFullName: 'Bharat Coking Coal Limited',
    regionalInstitute: 'CMPDI RI-II (Dhanbad, Jharkhand)',
    coordinates: { lat: 23.7875, lng: 86.4111, formatted: '23°47\'15" N, 86°24\'40" E' },
    elevation: '218.45 m MSL',
    keyAssets: ['Borehole CMPDI/JHR/BH-204', 'Barakar Seams XIV-XVIII'],
    provedReservesMT: 14.85,
    annualProductionMT: 40.2,
    targetMT: 41.5,
    achievementPct: 96.87,
    strippingRatio: 1.48,
    status: 'ACTIVE_EXPLORATION',
    primaryCoalGrade: 'Coking / High GCV (G3 - G7)',
    linkedDocuments: [
      { name: 'cmpdi_borehole_scanned.pdf', type: 'Archival Scanned Litholog', pageCount: 1 },
      { name: 'parliamentary_coal_inquiry_reply.pdf', type: 'Parliamentary Starred Inquiry', pageCount: 2 }
    ],
    description: 'Premier coking coal basin of India. CMPDI RI-II exploration borehole BH-204 established 14.85 MT proved extractable reserves across 5 workable Barakar coal seams.'
  },
  {
    id: 'cf-gevra',
    name: 'Gevra & Korba Coalfield',
    subsidiary: 'SECL',
    subsidiaryFullName: 'South Eastern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-V (Bilaspur, Chhattisgarh)',
    coordinates: { lat: 22.3383, lng: 82.5867, formatted: '22°20\'18" N, 82°35\'12" E' },
    elevation: '294.00 m MSL',
    keyAssets: ['Gevra Opencast Project', 'Dipka OC', 'Kusmunda OC', 'Dragline DL-204'],
    provedReservesMT: 105.4,
    annualProductionMT: 178.5,
    targetMT: 182.0,
    achievementPct: 98.08,
    strippingRatio: 1.48,
    status: 'ACTIVE_EXCAVATION',
    primaryCoalGrade: 'Non-Coking Power Grade (G11 - G13)',
    linkedDocuments: [
      { name: 'secl_environmental_notice.jpg', type: 'Statutory Notice Scan', pageCount: 1 },
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Largest opencast coal mining complex in Asia. Deploys mega-class Draglines (56m3) and Electric Rope Shovels. Subject to strict DGMS and MoEF&CC environmental compliance.'
  },
  {
    id: 'cf-singrauli',
    name: 'Singrauli Coalfield (Jayant & Dudhichua)',
    subsidiary: 'NCL',
    subsidiaryFullName: 'Northern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-VI (Singrauli, MP)',
    coordinates: { lat: 24.1250, lng: 82.6292, formatted: '24°07\'30" N, 82°37\'45" E' },
    elevation: '320.50 m MSL',
    keyAssets: ['Jayant Opencast Mine', 'Dudhichua OC', 'Nigahi OC'],
    provedReservesMT: 88.2,
    annualProductionMT: 136.2,
    targetMT: 135.0,
    achievementPct: 100.89,
    strippingRatio: 2.19,
    status: 'SURPLUS_PRODUCTION',
    primaryCoalGrade: 'Non-Coking Thermal Grade (G9 - G11)',
    linkedDocuments: [
      { name: 'parliamentary_coal_inquiry_reply.pdf', type: 'Parliamentary Starred Inquiry', pageCount: 2 }
    ],
    description: 'Highly mechanized 100% opencast subsidiary exceeding national targets (+1.2 MT surplus). Pit-head conveyor feeding major NTPC thermal power plants.'
  },
  {
    id: 'cf-talcher',
    name: 'Talcher & Ib Valley Coalfields',
    subsidiary: 'MCL',
    subsidiaryFullName: 'Mahanadi Coalfields Limited',
    regionalInstitute: 'CMPDI RI-VII (Bhubaneswar, Odisha)',
    coordinates: { lat: 20.9500, lng: 85.2167, formatted: '20°57\'00" N, 85°13\'00" E' },
    elevation: '138.00 m MSL',
    keyAssets: ['Bhubaneswari OC', 'Lakhanpur OC', 'Kaniha OC'],
    provedReservesMT: 142.0,
    annualProductionMT: 206.1,
    targetMT: 204.0,
    achievementPct: 101.03,
    strippingRatio: 1.62,
    status: 'SURPLUS_PRODUCTION',
    primaryCoalGrade: 'Thermal Power Grade (G12 - G14)',
    linkedDocuments: [
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Top-producing subsidiary of Coal India (206.1 MT achieved). Massive surface miner deployment ensuring low-carbon blasting footprint.'
  },
  {
    id: 'cf-raniganj',
    name: 'Raniganj Coalfield (Asansol Basin)',
    subsidiary: 'ECL',
    subsidiaryFullName: 'Eastern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-I (Asansol, West Bengal)',
    coordinates: { lat: 23.6167, lng: 86.9833, formatted: '23°37\'00" N, 86°59\'00" E' },
    elevation: '110.00 m MSL',
    keyAssets: ['Rajmahal OC', 'Sonepur Bazari OC'],
    provedReservesMT: 45.6,
    annualProductionMT: 39.8,
    targetMT: 42.0,
    achievementPct: 94.76,
    strippingRatio: 3.58,
    status: 'ACTIVE_MINING',
    primaryCoalGrade: 'High Volatile Superior Grade (G4 - G8)',
    linkedDocuments: [
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Historic birth basin of Indian coal mining. Mix of deep underground and opencast operations.'
  },
  {
    id: 'cf-karanpura',
    name: 'North Karanpura & Bokaro Coalfields',
    subsidiary: 'CCL',
    subsidiaryFullName: 'Central Coalfields Limited',
    regionalInstitute: 'CMPDI RI-III (Ranchi, Jharkhand)',
    coordinates: { lat: 23.8333, lng: 85.0833, formatted: '23°50\'00" N, 85°05\'00" E' },
    elevation: '380.00 m MSL',
    keyAssets: ['Magadh OC', 'Amrapali OC', 'Piparwar Washery'],
    provedReservesMT: 72.8,
    annualProductionMT: 86.5,
    targetMT: 84.0,
    achievementPct: 102.98,
    strippingRatio: 2.14,
    status: 'SURPLUS_PRODUCTION',
    primaryCoalGrade: 'Medium Coking & Non-Coking',
    linkedDocuments: [
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Surplus producer (+2.5 MT) with mega-scale opencast projects (Magadh & Amrapali).'
  },
  {
    id: 'cf-wardha',
    name: 'Wardha Valley & Nagpur Coalfields',
    subsidiary: 'WCL',
    subsidiaryFullName: 'Western Coalfields Limited',
    regionalInstitute: 'CMPDI RI-IV (Nagpur, Maharashtra)',
    coordinates: { lat: 19.9667, lng: 79.3000, formatted: '19°58\'00" N, 79°18\'00" E' },
    elevation: '195.00 m MSL',
    keyAssets: ['Chandrapur OC', 'Umrer OC', 'Penganga OC'],
    provedReservesMT: 38.4,
    annualProductionMT: 65.4,
    targetMT: 67.0,
    achievementPct: 97.61,
    strippingRatio: 2.67,
    status: 'ACTIVE_MINING',
    primaryCoalGrade: 'Non-Coking Thermal Grade (G8 - G10)',
    linkedDocuments: [
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Central Indian coal hub feeding western power grids. Deploys high-capacity excavators and continuous surface miners.'
  }
];

router.get('/coalfields', (req, res) => {
  res.json({
    totalCoalfields: COALFIELD_GIS_DATA.length,
    regionalInstitutesCovered: 7,
    coalfields: COALFIELD_GIS_DATA
  });
});

router.get('/graph', (req, res) => {
  try {
    const { getInMemoryEntities, getInMemoryRelationships } = require('../middleware/memoryStore');
    const entities = getInMemoryEntities();
    const relationships = getInMemoryRelationships();
    res.json({
      entities: entities.length > 0 ? entities : DEFAULT_MINING_ENTITIES,
      relationships: relationships.length > 0 ? relationships : DEFAULT_MINING_RELATIONSHIPS
    });
  } catch (err) {
    res.json({
      entities: DEFAULT_MINING_ENTITIES,
      relationships: DEFAULT_MINING_RELATIONSHIPS
    });
  }
});

module.exports = router;
