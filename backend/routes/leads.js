import express from 'express';
import Lead from '../models/Lead.js';

const router = express.Router();

// POST /api/leads  {kind:'cv'|'partner', name, email, phone?, message?}
router.post('/', async (req, res) => {
  const { kind, name, email, phone, message } = req.body || {};
  if (!kind || !name || !email) return res.status(400).json({ error: 'missing' });
  const lead = await Lead.create({ kind, name, email, phone, message });
  return res.status(201).json({ ok: true, id: lead._id });
});

export default router;
