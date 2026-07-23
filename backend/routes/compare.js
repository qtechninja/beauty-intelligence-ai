const express = require('express');
const analysisModel = require('../models/analysisModel');
const comparisonModel = require('../models/comparisonModel');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  try {
    const comparisons = comparisonModel.getAll(req.app.locals.db, req.user.id);
    res.json({ data: comparisons });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch comparisons' });
  }
});

router.post('/', (req, res) => {
  try {
    const { beforeId, afterId } = req.body;
    if (!beforeId || !afterId) return res.status(400).json({ error: 'beforeId and afterId are required' });
    if (beforeId === afterId) return res.status(400).json({ error: 'Cannot compare an analysis with itself' });

    const db = req.app.locals.db;
    const beforeAnalysis = analysisModel.getById(db, beforeId, req.user.id);
    const afterAnalysis = analysisModel.getById(db, afterId, req.user.id);

    if (!beforeAnalysis) return res.status(404).json({ error: 'Before analysis not found' });
    if (!afterAnalysis) return res.status(404).json({ error: 'After analysis not found' });

    const comparison = comparisonModel.create(db, req.user.id, beforeId, afterId, beforeAnalysis, afterAnalysis);
    res.status(201).json({ data: { comparison, beforeAnalysis, afterAnalysis } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Comparison failed' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const comparison = comparisonModel.getById(req.app.locals.db, req.params.id, req.user.id);
    if (!comparison) return res.status(404).json({ error: 'Comparison not found' });
    res.json({ data: comparison });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch comparison' });
  }
});

module.exports = router;
