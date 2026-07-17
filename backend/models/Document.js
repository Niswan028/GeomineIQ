const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  fileType: { type: String, required: true },
  fileSize: { type: Number, default: 0 },
  fileUrl: { type: String },
  extractedText: { type: String, default: '' },
  documentType: {
    type: String,
    enum: ['maintenance', 'safety', 'inspection', 'equipment', 'regulation', 'general'],
    default: 'general'
  },
  hash: { type: String },
  blockchainTx: { type: String },
  errorMessage: { type: String, default: '' },
  uploadDate: { type: Date, default: Date.now },
  status: { type: String, default: 'uploaded' }
});

module.exports = mongoose.model('Document', documentSchema);
