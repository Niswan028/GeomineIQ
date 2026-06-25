const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, default: Date.now },
  description: { type: String, required: true },
  equipmentTag: { type: String },
  regulationViolated: { type: String },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  source: { type: String }
});

module.exports = mongoose.model('Incident', incidentSchema);
