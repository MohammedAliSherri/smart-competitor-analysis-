import express from 'express';
import Competitor from '../models/Competitor.js';
import { get, append, nextId } from '../data/store.js';

const router = express.Router();

let competitorsCache = null;
let cacheTime = 0;
const CACHE_DURATION = 5000; // 5 seconds

router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').toLowerCase().trim();
    const industry = req.query.industry || '';
    const status = req.query.status || '';

    let competitors = [];

    const now = Date.now();
    if (!competitorsCache || now - cacheTime > CACHE_DURATION) {
      try {
        competitors = await Competitor.find().lean();
        if (competitors.length === 0) {
          competitors = await get('competitors');
        }
      } catch (err) {
        competitors = await get('competitors');
      }
      competitorsCache = competitors;
      cacheTime = now;
    } else {
      competitors = competitorsCache;
    }

    let filtered = competitors.filter((c) => {
      const matchesSearch =
        !search ||
        c.name?.toLowerCase().includes(search) ||
        c.website?.toLowerCase().includes(search) ||
        c.industry?.toLowerCase().includes(search) ||
        c.status?.toLowerCase().includes(search);

      const matchesIndustry =
        !industry || c.industry === industry;

      const matchesStatus =
        !status || c.status === status;

      return matchesSearch && matchesIndustry && matchesStatus;
    });

    res.json({
      competitors: filtered,
      total: filtered.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load competitors' });
  }
});

// Helper function to generate demo data for a new competitor
function generateDemoData() {
  return {
    marketShare: Math.random() * 20 + 5, // 5-25%
    metrics: {
      webTraffic: Math.floor(Math.random() * 2000000) + 500000,
      growthRate: Math.random() * 25 - 5, // -5% to 25%
      customerSatisfaction: Math.random() * 2 + 3.5 // 3.5-5.5
    },
    socialMedia: {
      twitter: Math.floor(Math.random() * 200000) + 10000,
      linkedin: Math.floor(Math.random() * 150000) + 5000,
      facebook: Math.floor(Math.random() * 350000) + 20000
    }
  };
}

// POST /api/competitors - Add a new competitor
router.post('/', async (req, res) => {
  try {
    const { name, website, status, industry, marketShare, metrics, socialMedia } = req.body;

    if (!name || !website) {
      return res.status(400).json({ error: 'Name and website are required' });
    }

    const id = await nextId('competitors');

    // Generate demo data if not provided
    const demoData = generateDemoData();

    const newCompetitor = {
      id,
      name,
      website,
      status: status || 'active',
      industry: industry || 'Technology',
      marketShare: marketShare || demoData.marketShare,
      metrics: metrics || demoData.metrics,
      socialMedia: socialMedia || demoData.socialMedia
    };

    await append('competitors', newCompetitor);

    // Invalidate cache
    competitorsCache = null;

    res.status(201).json(newCompetitor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add competitor' });
  }
});

export default router;