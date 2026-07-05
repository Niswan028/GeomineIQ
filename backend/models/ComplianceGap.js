const mongoose = require('mongoose');

const complianceGapSchema = new mongoose.Schema({
  documentName: { type: String, required: true },
  complianceScore: { type: Number, required: true },
  summary: { type: String },
  gaps: [
    {
      description: String,
      regulation: String,
      severity: { type: String, enum: ['critical', 'high', 'medium', 'low'] },
      suggestion: String
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ComplianceGap', complianceGapSchema);
