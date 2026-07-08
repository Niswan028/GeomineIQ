const express = require('express');
const Document = require('../models/Document');

const router = express.Router();

router.get('/blockchain/logs', async (req, res) => {
  try {
    const docs = await Document.find({ hash: { $exists: true, $ne: '' } })
      .select('originalName hash blockchainTx uploadDate status')
      .sort({ uploadDate: -1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/blockchain/verify/:hash', async (req, res) => {
  try {
    const doc = await Document.findOne({ hash: req.params.hash })
      .select('originalName hash blockchainTx uploadDate status');
    if (!doc) return res.status(404).json({ found: false });
    res.json({ found: true, document: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
