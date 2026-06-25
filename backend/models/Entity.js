const mongoose = require('mongoose');

const entitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['equipment', 'chemical', 'regulation', 'procedure', 'personnel'],
    required: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  occurrences: { type: Number, default: 1 }
});

module.exports = mongoose.model('Entity', entitySchema);
