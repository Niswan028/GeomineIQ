const mongoose = require('mongoose');

const relationshipSchema = new mongoose.Schema({
  fromEntity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Entity',
    required: true
  },
  toEntity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Entity',
    required: true
  },
  relationshipType: { type: String, required: true }
});

module.exports = mongoose.model('Relationship', relationshipSchema);
