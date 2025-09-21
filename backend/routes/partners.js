import { Router } from 'express';
import PartnerRequest from '../models/PartnerRequest.js';

const router = Router();

// POST /api/partners  { company, contactName?, email, phone?, message? }
router.post('/', async (req, res, next) => {
  try {
    const { company, contactName, email, phone, message } = req.body || {};
    if (!company || !email) return res.status(400).json({ error: 'Missing fields' });
    const p = await PartnerRequest.create({ company, contactName, email, phone, message });
    res.status(201).json({ ok: true, id: p._id.toString() });
  } catch (e) { next(e); }
});

export default router;
