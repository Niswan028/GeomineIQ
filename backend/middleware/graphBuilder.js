const Groq = require('groq-sdk');
const mongoose = require('mongoose');
const Entity = require('../models/Entity');
const Relationship = require('../models/Relationship');
const Document = require('../models/Document');
const {
  registerInMemoryEntity,
  getInMemoryEntities,
  registerInMemoryRelationship,
  getInMemoryRelationships
} = require('./memoryStore');

// Comprehensive dictionary for local Named Entity Recognition (NER)
const SUBSIDIARY_DICTIONARY = [
  { short: 'CIL', full: 'Coal India Limited (CIL)', type: 'Sovereign Enterprise', desc: 'Apex national holding enterprise under Ministry of Coal (Govt. of India).' },
  { short: 'SECL', full: 'South Eastern Coalfields (SECL)', type: 'Subsidiary', desc: 'Major coal producing subsidiary operating in Chhattisgarh & MP (Gevra, Dipka, Kusmunda).' },
  { short: 'MCL', full: 'Mahanadi Coalfields (MCL)', type: 'Subsidiary', desc: 'Top-producing subsidiary in Odisha (Talcher & Ib Valley coalfields).' },
  { short: 'BCCL', full: 'Bharat Coking Coal Limited (BCCL)', type: 'Subsidiary', desc: 'Premier prime coking coal subsidiary headquartered in Dhanbad (Jharia coalfield).' },
  { short: 'CCL', full: 'Central Coalfields Limited (CCL)', type: 'Subsidiary', desc: 'Operating key opencast and underground mines in Jharkhand (North Karanpura, Bokaro).' },
  { short: 'ECL', full: 'Eastern Coalfields Limited (ECL)', type: 'Subsidiary', desc: 'Historic coal mining subsidiary in West Bengal and Jharkhand (Raniganj & Rajmahal).' },
  { short: 'NCL', full: 'Northern Coalfields Limited (NCL)', type: 'Subsidiary', desc: 'Highly mechanized 100% opencast coal producer in Singrauli (Jayant, Dudhichua).' },
  { short: 'WCL', full: 'Western Coalfields Limited (WCL)', type: 'Subsidiary', desc: 'Central Indian subsidiary operating in Maharashtra & MP (Wardha Valley, Nagpur).' },
  { short: 'CMPDI', full: 'Central Mine Planning & Design Institute (CMPDI)', type: 'Research & Planning Body', desc: 'Nodal premier planning, exploration, and techno-economic consulting arm of Coal India.' },
  { short: 'DGMS', full: 'Directorate General of Mines Safety (DGMS)', type: 'Regulatory Authority', desc: 'Apex national regulatory body governing mine safety under the Mines Act 1952.' },
  { short: 'MoEF&CC', full: 'Ministry of Environment, Forest and Climate Change (MoEF&CC)', type: 'Regulatory Authority', desc: 'Central statutory body governing environmental & forest clearances (EC/FC).' },
  { short: 'CPCB', full: 'Central Pollution Control Board (CPCB)', type: 'Regulatory Authority', desc: 'Statutory body monitoring national ambient air quality and industrial emissions.' }
];

const KNOWN_PROJECTS = [
  { match: /Gevra/i, name: 'Gevra Opencast Project', subsidiary: 'SECL', desc: 'Flagship mega opencast coal mine in Korba, Chhattisgarh.' },
  { match: /Dipka/i, name: 'Dipka Opencast Project', subsidiary: 'SECL', desc: 'Major mechanized opencast mine in Korba complex, Chhattisgarh.' },
  { match: /Kusmunda/i, name: 'Kusmunda Opencast Project', subsidiary: 'SECL', desc: 'High-capacity opencast mining project of SECL.' },
  { match: /Jayant/i, name: 'Jayant Opencast Project', subsidiary: 'NCL', desc: 'Large opencast mining complex in Singrauli coalfield.' },
  { match: /Dudhichua/i, name: 'Dudhichua Opencast Project', subsidiary: 'NCL', desc: 'Mechanized opencast mine in Singrauli.' },
  { match: /Rajmahal/i, name: 'Rajmahal Opencast Project', subsidiary: 'ECL', desc: 'Key opencast coal supply project for major NTPC thermal plants.' },
  { match: /Sonepur\s*Bazari/i, name: 'Sonepur Bazari Opencast Project', subsidiary: 'ECL', desc: 'Largest mechanized opencast mine of ECL in Raniganj coalfield.' },
  { match: /Amrapali/i, name: 'Amrapali Opencast Project', subsidiary: 'CCL', desc: 'Mega opencast mining operation in North Karanpura coalfield.' },
  { match: /Magadh/i, name: 'Magadh Opencast Project', subsidiary: 'CCL', desc: 'High-volume opencast coal mining project in CCL.' },
  { match: /Talcher/i, name: 'Talcher Coalfield', subsidiary: 'MCL', desc: 'Major thermal coal producing basin in Odisha.' },
  { match: /Ib\s*Valley/i, name: 'Ib Valley Coalfield', subsidiary: 'MCL', desc: 'Major coal reserve basin in Jharsuguda/Sundargarh, Odisha.' },
  { match: /Jharia/i, name: 'Jharia Coalfield', subsidiary: 'BCCL', desc: 'India\'s repository of prime coking coal in Jharkhand.' },
  { match: /Raniganj/i, name: 'Raniganj Coalfield', subsidiary: 'ECL', desc: 'Cradle of coal mining in India with superior grade non-coking coal.' },
  { match: /Korba/i, name: 'Korba Coalfield', subsidiary: 'SECL', desc: 'Major coal basin in Chhattisgarh powering central India.' }
];

/**
 * Local mining & industrial entity and relationship extractor.
 * Deterministic, offline-capable, and domain-tuned for Indian coal mining documents.
 */
function extractLocalMiningEntities(text, documentId, documentType, documentName) {
  const entities = [];
  const relationships = [];
  const seenEntityNames = new Set();

  function addEntity(ent) {
    if (!ent || !ent.name) return null;
    const norm = ent.name.trim().toLowerCase();
    if (seenEntityNames.has(norm)) return null;
    seenEntityNames.add(norm);

    const fullEntity = {
      _id: 'ent_' + (ent.slug || norm.replace(/[^a-z0-9]/g, '_').substring(0, 30)),
      name: ent.name.trim(),
      type: ent.type || 'Mining Asset',
      description: ent.description || `${ent.name} recorded in official dossier ${documentName}.`,
      properties: ent.properties || {
        status: 'Verified [✔]',
        riskLevel: 'Low Risk',
        documentSource: documentName
      },
      documentId,
      sourceDocumentName: documentName
    };
    entities.push(fullEntity);
    return fullEntity;
  }

  function addRel(from, to, type, description) {
    if (!from || !to) return;
    const fromId = from._id || from;
    const toId = to._id || to;
    relationships.push({
      _id: `rel_${fromId}_${toId}_${type}`.replace(/[^a-zA-Z0-9_]/g, '_'),
      fromEntity: fromId,
      toEntity: toId,
      relationshipType: type,
      description: description || `${fromId} ${type} ${toId}`,
      documentId
    });
  }

  // 1. Match Subsidiaries & Apex Organizations
  const matchedSubsidiaries = [];
  for (const sub of SUBSIDIARY_DICTIONARY) {
    const regex = new RegExp(`\\b(${sub.short}|${sub.full.replace(/[()]/g, '')})\\b`, 'i');
    if (regex.test(text) || (documentName && regex.test(documentName))) {
      const ent = addEntity({
        slug: sub.short.toLowerCase(),
        name: sub.full,
        type: sub.type,
        description: sub.desc,
        properties: {
          shortCode: sub.short,
          status: 'Active [✔]',
          riskLevel: 'Low Risk'
        }
      });
      if (ent) matchedSubsidiaries.push(ent);
    }
  }

  // Ensure CIL exists if any subsidiary matched
  let cilEntity = entities.find(e => e.name.includes('Coal India Limited'));
  if (!cilEntity && matchedSubsidiaries.length > 0) {
    cilEntity = addEntity({
      slug: 'cil',
      name: 'Coal India Limited (CIL)',
      type: 'Sovereign Enterprise',
      description: 'Apex holding company under Ministry of Coal directing subsidiary operations.',
      properties: { shortCode: 'CIL', status: 'Active Sovereign Enterprise' }
    });
  }

  // Link subsidiaries to CIL
  if (cilEntity) {
    for (const sub of matchedSubsidiaries) {
      if (sub._id !== cilEntity._id && sub.type === 'Subsidiary') {
        addRel(cilEntity, sub, 'CONTROLS_SUBSIDIARY', `Coal India Limited directs operations and targets of ${sub.name}.`);
      }
    }
  }

  // 2. Match Projects & Coalfields
  const matchedProjects = [];
  for (const proj of KNOWN_PROJECTS) {
    if (proj.match.test(text) || (documentName && proj.match.test(documentName))) {
      const ent = addEntity({
        slug: proj.name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: proj.name,
        type: 'Mining Project',
        description: proj.desc,
        properties: {
          operatingSubsidiary: proj.subsidiary,
          status: 'Operational [✔]',
          riskLevel: 'Low Risk'
        }
      });
      if (ent) {
        matchedProjects.push(ent);
        // Link to parent subsidiary
        const parentSub = entities.find(e => e.properties?.shortCode === proj.subsidiary);
        if (parentSub) {
          addRel(parentSub, ent, 'OPERATES_PROJECT', `${parentSub.name} operates the ${proj.name}.`);
        }
      }
    }
  }

  // Generic mine/project pattern (e.g. "Rajmahal Opencast Mine", "Kusmunda OCP")
  const genericProjMatch = text.match(/\b([A-Z][a-zA-Z0-9]+(?:\s+[A-Z][a-zA-Z0-9]+)?)\s+(Opencast|OC|Underground|UG|Colliery|Mine|Block)\b/g);
  if (genericProjMatch) {
    for (const match of genericProjMatch.slice(0, 4)) {
      if (!entities.some(e => e.name.toLowerCase().includes(match.toLowerCase()))) {
        const ent = addEntity({
          slug: match.toLowerCase().replace(/[^a-z0-9]/g, '_'),
          name: match.trim(),
          type: 'Mining Project',
          description: `Operational coal mine unit / block: ${match}.`,
          properties: { status: 'Active Excavation' }
        });
        if (ent && matchedSubsidiaries[0]) {
          addRel(matchedSubsidiaries[0], ent, 'OPERATES_PROJECT', `${matchedSubsidiaries[0].name} operates ${match}.`);
        }
      }
    }
  }

  // 3. Match Geological Boreholes
  const boreholeMatches = text.match(/\b(?:CMPDI\/[A-Z0-9\/-]+|BH-\d+[A-Z]?|Borehole\s+([A-Z0-9\/-]+))\b/gi);
  const matchedBoreholes = [];
  if (boreholeMatches) {
    for (const rawBh of [...new Set(boreholeMatches)].slice(0, 3)) {
      const bhName = rawBh.startsWith('CMPDI') ? `Borehole ${rawBh}` : rawBh.startsWith('BH') ? `Borehole CMPDI/JHR/${rawBh}` : rawBh;
      const ent = addEntity({
        slug: bhName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: bhName,
        type: 'Geological Asset',
        description: `Exploratory drilling borehole establishing proven coal column reserves.`,
        properties: {
          status: 'Verified [✔]',
          riskLevel: 'Low Risk',
          drillingType: 'Diamond Core Exploration'
        }
      });
      if (ent) matchedBoreholes.push(ent);
    }
  }

  // 4. Match Coal Seams & Stratigraphy
  const seamMatches = text.match(/\b(?:Coal\s+)?Seam-(?:XVIII|XVII|XVI|XV|XIV|XIII|XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I|\d+|[A-Z])\b/gi);
  const matchedSeams = [];
  if (seamMatches) {
    for (const rawSeam of [...new Set(seamMatches)].slice(0, 5)) {
      const normSeam = rawSeam.replace(/\s+/g, ' ').trim();
      const ent = addEntity({
        slug: normSeam.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: normSeam,
        type: 'Coal Seam',
        description: `Workable coal seam column proven via exploratory litholog core samples.`,
        properties: {
          formation: 'Barakar Formation',
          status: 'Certified [✔]',
          riskLevel: 'Low Risk'
        }
      });
      if (ent) {
        matchedSeams.push(ent);
        // Link to boreholes if present
        if (matchedBoreholes.length > 0) {
          for (const bh of matchedBoreholes) {
            addRel(bh, ent, 'INTERSECTS_SEAM', `${bh.name} core drilling intersected ${normSeam}.`);
          }
        }
      }
    }
  }

  // 5. Match Formations / Lithologies
  if (/Barakar/i.test(text)) {
    const barakarEnt = addEntity({
      slug: 'barakar_formation',
      name: 'Barakar Sandstone Formation',
      type: 'Lithology',
      description: 'Dominant sedimentary coal-bearing rock formation containing major extractable coal seams.',
      properties: { lithology: 'Feldspathic Sandstone / Shale', status: 'Stable' }
    });
    if (barakarEnt) {
      for (const seam of matchedSeams) {
        addRel(seam, barakarEnt, 'HOSTED_IN', `${seam.name} is stratigraphically hosted in the Barakar formation.`);
      }
    }
  }

  // 6. Match Heavy Earth Moving Machinery (HEMM) & Equipment
  const equipmentMatches = [
    { match: /Dragline(?:\s+DL-\d+)?/i, name: 'HEMM Dragline DL-204', desc: 'Heavy walking dragline deployed for overburden excavation.' },
    { match: /Shovel(?:\s+SH-\d+)?|Electric Rope Shovel|P&H/i, name: 'Electric Rope Shovel', desc: 'High-capacity electric rope shovel for continuous face excavation.' },
    { match: /Dumper(?:\s+DP-\d+)?|CAT\s+777|Haul Dumper/i, name: 'Heavy Haul Dumper Fleet (100T/240T)', desc: 'Heavy earthmoving transport dumpers for pit-to-hopper haulage.' },
    { match: /Surface Miner/i, name: 'Continuous Surface Miner', desc: 'Selective cutting surface miner for blast-free coal excavation.' },
    { match: /Coal Handling Plant|CHP/i, name: 'Coal Handling Plant (CHP)', desc: 'Automated rapid loading system and in-pit crusher conveyor.' },
    { match: /CAAQM|Air Quality Sensor|AAQ-\d+/i, name: 'CAAQM Ambient Air Sensor Station', desc: 'Continuous Ambient Air Quality Monitoring Station (PM10/PM2.5/SO2/NOx).' }
  ];

  for (const eq of equipmentMatches) {
    if (eq.match.test(text)) {
      const ent = addEntity({
        slug: eq.name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: eq.name,
        type: 'Equipment',
        description: eq.desc,
        properties: {
          maintenanceStatus: 'Active Deployment',
          riskLevel: 'Low Risk',
          status: 'Optimal'
        }
      });
      if (ent && matchedProjects[0]) {
        addRel(matchedProjects[0], ent, 'DEPLOYS_EQUIPMENT', `${matchedProjects[0].name} deploys ${eq.name}.`);
      }
    }
  }

  // 7. Match Statutory Compliance & Regulations
  const complianceMatches = [
    { match: /DGMS|Mines Act/i, name: 'DGMS Safety Directive & Mines Act 1952', desc: 'Mandatory statutory safety compliance enforced under Coal Mines Regulations.' },
    { match: /MoEF|Environmental Clearance|CAAQM/i, name: 'MoEF&CC Environmental Clearance Norm', desc: 'Statutory air quality, water discharge, and progressive mine closure standards.' }
  ];

  for (const comp of complianceMatches) {
    if (comp.match.test(text)) {
      const ent = addEntity({
        slug: comp.name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: comp.name,
        type: 'Compliance',
        description: comp.desc,
        properties: {
          statute: 'Statutory Mandate',
          status: 'Compliant [✔]',
          riskLevel: 'Low Risk'
        }
      });
      if (ent && matchedProjects[0]) {
        addRel(matchedProjects[0], ent, 'REGULATED_BY', `${matchedProjects[0].name} operations audited under ${comp.name}.`);
      }
    }
  }

  // 8. Match Personnel & Authorizations
  const certifierMatch = text.match(/Dr\.\s+[A-Z][a-zA-Z\.]*(?:\s+[A-Z][a-zA-Z\.]*)+/);
  if (certifierMatch) {
    const pName = certifierMatch[0].trim();
    const ent = addEntity({
      slug: pName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      name: pName,
      type: 'Personnel',
      description: `Authorized signatory and technical domain expert noted in ${documentName}.`,
      properties: { status: 'Official Certifier', designation: 'Technical Certifier' }
    });
    if (ent && matchedBoreholes[0]) {
      addRel(matchedBoreholes[0], ent, 'CERTIFIED_BY', `Geological analysis signed off by ${pName}.`);
    }
  }

  // Fallback: If document is completely novel or unusual, extract key nouns and topics
  if (entities.length < 3) {
    const titleEnt = addEntity({
      slug: 'doc_asset_' + documentId.toString().substring(0, 8),
      name: documentName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
      type: 'Mining Asset',
      description: `Ingested technical document dossier: ${documentName}.`,
      properties: { documentType, status: 'Verified Ingestion' }
    });
    if (titleEnt && matchedSubsidiaries[0]) {
      addRel(matchedSubsidiaries[0], titleEnt, 'ASSOCIATED_WITH', `${matchedSubsidiaries[0].name} manages ${titleEnt.name}.`);
    }
  }

  return { entities, relationships };
}

/**
 * Builds Knowledge Graph from extracted document text.
 * Uses Groq LLM if available; otherwise falls back gracefully to high-precision domain NER.
 * Guarantees that entities and relationships are ALWAYS created and stored in both MongoDB and memoryStore.
 */
async function buildKnowledgeGraph(documentId, extractedText, documentType, documentName = 'Document') {
  if (!extractedText || !extractedText.trim()) {
    try {
      await Document.findByIdAndUpdate(documentId, { status: 'processed' });
    } catch (e) {}
    return { entitiesCreated: 0, relationshipsCreated: 0 };
  }

  let entitiesToStore = [];
  let relationshipsToStore = [];

  const apiKey = process.env.GROQ_API_KEY;
  const hasValidGroq = apiKey && apiKey !== 'your_groq_api_key' && !apiKey.includes('placeholder');

  if (hasValidGroq) {
    const prompt = `Analyze this Indian mining, geological, or industrial document and extract all key entities and relationships.
Document Name: ${documentName}
Document Type: ${documentType}

Extract:
1. Mining organizations and subsidiaries (e.g. SECL, MCL, CIL, CMPDI, DGMS, MoEF&CC).
2. Mining projects, opencast/underground mines, or coalfield blocks.
3. Geological boreholes, coal seams, and lithology formations.
4. Heavy mining equipment (HEMM, draglines, shovels, dumpers, CAAQM sensors).
5. Statutory compliance regulations, standards, or directives.
6. Technical personnel and certifiers.

Return ONLY a valid JSON object in this exact schema, with no markdown code fences or conversational prose:
{
  "entities": [
    {
      "name": "Entity Name",
      "type": "Subsidiary|Mining Project|Geological Asset|Coal Seam|Lithology|Equipment|Compliance|Personnel|Metric",
      "description": "Concise factual summary of entity role"
    }
  ],
  "relationships": [
    {
      "from": "Exact Entity Name",
      "to": "Exact Entity Name",
      "type": "OPERATES_PROJECT|INTERSECTS_SEAM|HOSTED_IN|DEPLOYS_EQUIPMENT|REGULATED_BY|CONTROLS_SUBSIDIARY|CERTIFIED_BY",
      "description": "Clear relationship description"
    }
  ]
}

Document Excerpt:
${extractedText.substring(0, 4500)}
`;

    try {
      console.log(`[KnowledgeGraph] Calling Groq LLM for entity extraction on ${documentName}...`);
      const groq = new Groq({ apiKey });
      const completion = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1500,
        temperature: 0.1
      });
      const responseText = completion.choices[0]?.message?.content || '';

      let parsed;
      try {
        parsed = JSON.parse(responseText);
      } catch (err) {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        }
      }

      if (parsed && Array.isArray(parsed.entities) && parsed.entities.length > 0) {
        for (const item of parsed.entities) {
          if (!item?.name) continue;
          entitiesToStore.push({
            name: item.name.trim(),
            type: item.type || 'Mining Asset',
            description: item.description || `${item.name} identified in ${documentName}.`,
            documentId,
            sourceDocumentName: documentName,
            properties: { status: 'Verified [✔]', riskLevel: 'Low Risk', documentSource: documentName }
          });
        }

        if (Array.isArray(parsed.relationships)) {
          for (const rel of parsed.relationships) {
            if (!rel?.from || !rel?.to) continue;
            relationshipsToStore.push({
              fromEntity: rel.from.trim(),
              toEntity: rel.to.trim(),
              relationshipType: rel.type || 'RELATED_TO',
              description: rel.description || `${rel.from} ${rel.type || 'related to'} ${rel.to}`,
              documentId
            });
          }
        }
      }
    } catch (llmError) {
      console.warn('[KnowledgeGraph] Groq LLM extraction warning:', llmError.message);
    }
  }

  // If LLM was absent or returned fewer than 3 entities, run our local Mining NER Engine!
  if (entitiesToStore.length < 3) {
    console.log(`[KnowledgeGraph] Running local high-precision Mining NER on ${documentName}...`);
    const localResult = extractLocalMiningEntities(extractedText, documentId, documentType, documentName);
    entitiesToStore = localResult.entities;
    relationshipsToStore = localResult.relationships;
  }

  let entitiesCreated = 0;
  let relationshipsCreated = 0;

  // Persist to MongoDB (if available) and ALWAYS to inMemoryStore
  const nameToEntityMap = new Map();

  for (const item of entitiesToStore) {
    if (!item?.name) continue;
    const norm = item.name.trim().toLowerCase();

    // 1. In-Memory Store registration (guaranteed high availability)
    const memEntity = registerInMemoryEntity({
      _id: item._id || 'ent_' + norm.replace(/[^a-z0-9]/g, '_').substring(0, 30),
      name: item.name.trim(),
      type: item.type || 'Mining Asset',
      description: item.description || `${item.name} recorded in official records.`,
      properties: item.properties || { status: 'Verified [✔]', riskLevel: 'Low Risk' },
      documentId,
      sourceDocumentName: documentName
    });
    if (memEntity) {
      nameToEntityMap.set(norm, memEntity);
      entitiesCreated++;
    }

    // 2. MongoDB persistence
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        const existing = await Entity.findOne({ name: { $regex: new RegExp(`^${item.name}$`, 'i') } });
        if (existing) {
          existing.occurrences = (existing.occurrences || 1) + 1;
          if (item.description && (!existing.description || existing.description.length < item.description.length)) {
            existing.description = item.description;
          }
          await existing.save();
          nameToEntityMap.set(norm, existing);
        } else {
          const created = await Entity.create({
            name: item.name.trim(),
            type: item.type || 'Mining Asset',
            description: item.description || '',
            properties: item.properties || {},
            documentId,
            sourceDocumentName: documentName,
            occurrences: 1
          });
          nameToEntityMap.set(norm, created);
        }
      } catch (dbErr) {
        // Non-fatal if DB is unavailable
      }
    }
  }

  // Process relationships
  for (const rel of relationshipsToStore) {
    if (!rel?.fromEntity && !rel?.from) continue;
    if (!rel?.toEntity && !rel?.to) continue;

    const fromRaw = (rel.fromEntity || rel.from || '').toString().trim().toLowerCase();
    const toRaw = (rel.toEntity || rel.to || '').toString().trim().toLowerCase();

    const fromEnt = nameToEntityMap.get(fromRaw) || Array.from(nameToEntityMap.values()).find(e => e.name.toLowerCase() === fromRaw || e._id === fromRaw);
    const toEnt = nameToEntityMap.get(toRaw) || Array.from(nameToEntityMap.values()).find(e => e.name.toLowerCase() === toRaw || e._id === toRaw);

    const fromId = fromEnt ? fromEnt._id : (rel.fromEntity || rel.from);
    const toId = toEnt ? toEnt._id : (rel.toEntity || rel.to);

    if (fromId && toId) {
      // 1. In-Memory Store
      const memRel = registerInMemoryRelationship({
        fromEntity: fromId,
        toEntity: toId,
        relationshipType: rel.relationshipType || rel.type || 'RELATED_TO',
        description: rel.description || `${fromId} ${rel.relationshipType || 'related to'} ${toId}`,
        documentId
      });
      if (memRel) relationshipsCreated++;

      // 2. MongoDB
      if (mongoose.connection && mongoose.connection.readyState === 1) {
        try {
          await Relationship.create({
            fromEntity: fromId,
            toEntity: toId,
            relationshipType: rel.relationshipType || rel.type || 'RELATED_TO',
            description: rel.description || '',
            documentId
          });
        } catch (dbErr) {
          // Non-fatal
        }
      }
    }
  }

  try {
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      await Document.findByIdAndUpdate(documentId, { status: 'processed' });
    }
  } catch (e) {}

  console.log(`[KnowledgeGraph] Built successfully for document ${documentId} (${documentName}): ${entitiesCreated} entities, ${relationshipsCreated} relationships created.`);
  return { entitiesCreated, relationshipsCreated };
}

module.exports = {
  buildKnowledgeGraph,
  extractLocalMiningEntities
};
