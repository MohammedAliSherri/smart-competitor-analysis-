import express from 'express';
import Competitor from '../models/Competitor.js';
import { get, findById } from '../data/store.js';

const router = express.Router();

// GET /api/competitors
router.get('/', async (req, res) => {
  try {
    let competitors = [];
    try {
      competitors = await Competitor.find().lean();
      if (competitors.length === 0) {
        // If MongoDB is empty, fall back to JSON store
        competitors = await get('competitors');
      }
    } catch (err) {
      competitors = await get('competitors');
    }
    res.json({ competitors, total: competitors.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load competitors' });
  }
});

// GET /api/competitors/:id
router.get('/:id', async (req, res) => {
  try {
    let competitor = null;
    try {
      competitor = await Competitor.findById(req.params.id).lean();
    } catch (err) {
      const id = parseInt(req.params.id);
      competitor = await findById('competitors', id);
    }
    if (!competitor) return res.status(404).json({ error: 'Competitor not found' });
    res.json(competitor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load competitor' });
  }
});

export default router;
