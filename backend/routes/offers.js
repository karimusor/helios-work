import express from 'express';
import Offer from '../models/Offer.js';

const router = express.Router();

// Public: offres récentes / toutes
router.get('/offers', async (req, res) => {
  const limit = Number(req.query.limit || 0);
  let q = Offer.find().sort({ createdAt: -1 });
  if (limit > 0) q = q.limit(limit);
  const items = await q;
  res.json(items);
});

export default router;

