const mongoose = require('mongoose');

const chunkSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  chunkText: { type: String, required: true },
  embedding: { type: [Number], default: [] },
  chunkIndex: { type: Number, required: true }
});

module.exports = mongoose.model('Chunk', chunkSchema);
