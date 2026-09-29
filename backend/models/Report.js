const mongoose = require('mongoose');

const fieldTraceabilitySchema = new mongoose.Schema({
  fieldKey: { type: String, required: true },
  label: { type: String, required: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  unit: { type: String, default: '' },
  sourceDocumentName: { type: String, required: true },
  pageNumber: { type: Number, default: 1 },
  section: { type: String, default: '' },
  extractionTimestamp: { type: Date, default: Date.now },
  verified: { type: Boolean, default: true },
  confidence: { type: Number, default: 1.0 }
}, { _id: false });

const reportSectionSchema = new mongoose.Schema({
  sectionId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  fields: [fieldTraceabilitySchema],
  tableData: { type: mongoose.Schema.Types.Mixed, default: null }
}, { _id: false });

const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  templateId: { type: String, default: 'geological_production_summary' },
  houseOfParliament: { type: String, default: '' },
  questionNumber: { type: String, default: '' },
  sittingDate: { type: String, default: '' },
  subject: { type: String, default: '' },
  questionBy: { type: String, default: '' },
  answeredBy: { type: String, default: '' },
  status: {
    type: String,
    enum: ['draft', 'compiled', 'verified', 'published'],
    default: 'compiled'
  },
  reportingPeriod: { type: String, default: 'FY 2024-25' },
  generatedAt: { type: Date, default: Date.now },
  sourceDocuments: [{
    documentName: String,
    hash: String,
    pageCount: Number,
    isScanned: Boolean
  }],
  sections: [reportSectionSchema],
  markdownContent: { type: String, default: '' },
  summary: { type: String, default: '' },
  compilationHash: { type: String, default: '' },
  overallAccuracy: { type: Number, default: 100.0 }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
