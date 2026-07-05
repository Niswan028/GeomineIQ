const express = require('express');
const router = express.Router();
const Entity = require('../models/Entity');
const Relationship = require('../models/Relationship');

router.get('/entities', async (req, res) => {
  try {
    const entities = await Entity.find();
    res.json(entities);
  } catch (error) {
    console.error('Entities fetch error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.get('/relationships', async (req, res) => {
  try {
    const relationships = await Relationship.find()
      .populate('fromEntity')
      .populate('toEntity');
    res.json(relationships);
  } catch (error) {
    console.error('Relationships fetch error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
