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
    enum: [
      'geological_report',
      'production_offtake',
      'parliamentary_inquiry',
      'environmental_clearance',
      'borehole_litholog',
      'mine_plan',
      'maintenance',
      'safety',
      'inspection',
      'equipment',
      'regulation',
      'general'
    ],
    default: 'general'
  },
  pageCount: { type: Number, default: 1 },
  isScanned: { type: Boolean, default: false },
  verified: { type: Boolean, default: true },
  extractionTimestamp: { type: Date, default: Date.now },
  pages: [{
    pageNumber: { type: Number, required: true },
    text: { type: String, default: '' },
    section: { type: String, default: '' },
    confidence: { type: Number, default: 100 },
    method: { type: String, default: 'digital' }
  }],
  hash: { type: String },
  blockchainTx: { type: String },
  errorMessage: { type: String, default: '' },
  uploadDate: { type: Date, default: Date.now },
  status: { type: String, default: 'uploaded' }
});

module.exports = mongoose.model('Document', documentSchema);
