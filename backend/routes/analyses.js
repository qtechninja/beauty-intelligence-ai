const express = require('express');
const analysisModel = require('../models/analysisModel');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;
    const result = analysisModel.getAll(req.app.locals.db, req.user.id, { limit, offset });
    res.json({ data: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch analyses' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const analysis = analysisModel.getById(req.app.locals.db, req.params.id, req.user.id);
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
    res.json({ data: analysis });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch analysis' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = analysisModel.remove(req.app.locals.db, req.params.id, req.user.id);
    if (!deleted) return res.status(404).json({ error: 'Analysis not found' });
    res.json({ data: { success: true } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete analysis' });
  }
});

module.exports = router;
