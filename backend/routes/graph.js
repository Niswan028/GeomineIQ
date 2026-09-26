const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Entity = require('../models/Entity');
const Relationship = require('../models/Relationship');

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
    let entities = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        entities = await Entity.find().maxTimeMS(1500);
      } catch (e) {
        entities = [];
      }
    }
    if (!entities || entities.length === 0) {
      entities = DEFAULT_MINING_ENTITIES;
    }
    res.json(entities);
  } catch (error) {
    console.error('Entities fetch error:', error.message);
    res.json(DEFAULT_MINING_ENTITIES);
  }
});

router.get('/relationships', async (req, res) => {
  try {
    let relationships = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        relationships = await Relationship.find()
          .populate('fromEntity')
          .populate('toEntity')
          .maxTimeMS(1500);
      } catch (e) {
        relationships = [];
      }
    }
    if (!relationships || relationships.length === 0) {
      relationships = DEFAULT_MINING_RELATIONSHIPS;
    }
    res.json(relationships);
  } catch (error) {
    console.error('Relationships fetch error:', error.message);
    res.json(DEFAULT_MINING_RELATIONSHIPS);
  }
});

module.exports = router;
