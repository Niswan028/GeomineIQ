const mongoose = require('mongoose');

const relationshipSchema = new mongoose.Schema({
  fromEntity: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  toEntity: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  relationshipType: { type: String, required: true },
  description: { type: String, default: '' },
  documentId: {
    type: mongoose.Schema.Types.Mixed
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Relationship', relationshipSchema);
