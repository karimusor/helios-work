// backend/routes/forms.js
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { CvSubmission } from '../models/CvSubmission.js';
import { PartnerRequest } from '../models/PartnerRequest.js';

const router = Router();

// upload storage
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, path.join(process.cwd(), 'backend', 'uploads')),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^\w-]+/g, '_');
    cb(null, `${Date.now()}_${base}${ext}`); // simple unique name
  },
});
const upload = multer({ storage });

// POST /api/cv
router.post('/cv', upload.single('file'), async (req, res) => {
  const { name, email, phone, message } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: 'name, email requis' });
  const doc = await CvSubmission.create({
    name, email, phone, message, file: req.file ? `/uploads/${req.file.filename}` : null,
  });
  res.status(201).json({ ok: true, id: doc._id });
});

// POST /api/partners
router.post('/partners', upload.single('file'), async (req, res) => {
  const { company, contact, email, phone, message } = req.body || {};
  if (!company || !contact || !email) return res.status(400).json({ error: 'champs requis' });
  const doc = await PartnerRequest.create({
    company, contact, email, phone, message, file: req.file ? `/uploads/${req.file.filename}` : null,
  });
  res.status(201).json({ ok: true, id: doc._id });
});

export default router;
