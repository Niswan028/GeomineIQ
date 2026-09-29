const Alert = require('../models/Alert');
const Document = require('../models/Document');
const Chunk = require('../models/Chunk');

const RISK_KEYWORDS = ['overdue', 'failed', 'critical', 'urgent', 'immediate', 'danger', 'hazard', 'leak', 'pressure exceeded'];
const EQUIPMENT_REGEX = /\b([A-Z]-\d{3})\b/g;

async function alertExists(equipmentTag, alertType) {
  return Alert.exists({ equipmentTag, alertType, resolved: false });
}

async function createIfNew(data) {
  const exists = await alertExists(data.equipmentTag, data.alertType);
  if (exists) return false;
  await Alert.create(data);
  return true;
}

const mongoose = require('mongoose');

async function detectRisks() {
  if (!mongoose.connection || mongoose.connection.readyState !== 1) {
    return 0;
  }
  let created = 0;

  // 1 — Maintenance frequency: same equipment in 3+ maintenance docs → HIGH
  const maintenanceDocs = await Document.find({ documentType: 'maintenance' }).select('extractedText originalName uploadDate');
  const tagFreq = {};
  for (const doc of maintenanceDocs) {
    const matches = [...new Set((doc.extractedText || '').match(EQUIPMENT_REGEX) || [])];
    for (const tag of matches) {
      if (!tagFreq[tag]) tagFreq[tag] = [];
      tagFreq[tag].push(doc);
    }
  }
  for (const [tag, docs] of Object.entries(tagFreq)) {
    if (docs.length >= 3) {
      const added = await createIfNew({
        equipmentTag: tag,
        alertType: 'Repeated Maintenance',
        severity: 'high',
        description: `Equipment ${tag} appears in ${docs.length} maintenance documents — possible recurring fault.`
      });
      if (added) created++;
    }
  }

  // 2 — Keyword scan in chunks → CRITICAL
  const allChunks = await Chunk.find().select('chunkText documentId');
  for (const chunk of allChunks) {
    const text = (chunk.chunkText || '').toLowerCase();
    const hitKeyword = RISK_KEYWORDS.find(kw => text.includes(kw));
    if (!hitKeyword) continue;

    const tagMatches = (chunk.chunkText || '').match(EQUIPMENT_REGEX);
    const tag = tagMatches?.[0] ?? 'UNKNOWN';
    const alertType = `Keyword: ${hitKeyword}`;

    const added = await createIfNew({
      equipmentTag: tag,
      alertType,
      severity: 'critical',
      description: `Risk keyword "${hitKeyword}" detected in document chunk. Context: ${chunk.chunkText.substring(0, 120)}…`
    });
    if (added) created++;
  }

  // 3 — Stale inspection: document not updated in 30+ days → MEDIUM
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const staleDocs = await Document.find({
    documentType: 'inspection',
    uploadDate: { $lt: thirtyDaysAgo }
  }).select('originalName uploadDate extractedText');

  for (const doc of staleDocs) {
    const tagMatches = (doc.extractedText || '').match(EQUIPMENT_REGEX);
    const tag = tagMatches?.[0] ?? 'UNKNOWN';
    const alertType = `Stale Inspection: ${doc.originalName}`;

    const added = await createIfNew({
      equipmentTag: tag,
      alertType,
      severity: 'medium',
      description: `Inspection document "${doc.originalName}" has not been updated since ${new Date(doc.uploadDate).toLocaleDateString()}.`
    });
    if (added) created++;
  }

  console.log(`Risk detection complete — ${created} new alert(s) created`);
  return created;
}

module.exports = { detectRisks };
