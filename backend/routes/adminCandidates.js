// backend/routes/adminCandidates.js
import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';

import { requireAdmin } from './middleware.js';
import CandidateUser from '../models/CandidateUser.js';
import CandidateProfile from '../models/CandidateProfile.js';
import CandidateDocument from '../models/CandidateDocument.js';

const router = express.Router();

/* ----------------------- stockage fichiers RH -> candidats ----------------------- */
const docsDir = path.join(process.cwd(), 'uploads', 'candidate-docs');
fs.mkdirSync(docsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, docsDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^\w.\-]/g, '_');
    cb(null, `${Date.now()}_${safe}`);
  },
});
const upload = multer({ storage });

/* ----------------------- LISTE des candidats (avec recherche) ----------------------- */
router.get('/', requireAdmin, async (req, res) => {
  try {
    const q = (req.query.q || '').toString().trim();
    const filter = q
      ? {
          $or: [
            { name:  { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } },
            { phone: { $regex: q, $options: 'i' } },
          ],
        }
      : {};
    const candidates = await CandidateUser.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ ok: true, candidates });
  } catch (e) {
    console.error('GET /admin/candidates', e);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ----------------------- PROFIL d’un candidat (pour la page “Voir”) ----------------------- */
/* => C’EST CE ENDPOINT QUI MANQUAIT */
router.get('/:id/profile', requireAdmin, async (req, res) => {
  try {
    const user = await CandidateUser.findById(req.params.id).lean();
    if (!user) return res.status(404).json({ ok: false, error: 'Candidate not found' });

    const profile =
      (await CandidateProfile.findOne({ user: user._id }).lean()) || null;

    res.json({
      ok: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
      },
      profile,
    });
  } catch (e) {
    console.error('GET /admin/candidates/:id/profile', e);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ----------------------- DOCUMENTS d’un candidat (liste) ----------------------- */
router.get('/:id/documents', requireAdmin, async (req, res) => {
  try {
    const docs = await CandidateDocument.find({ candidateId: req.params.id })
      .sort({ uploadedAt: -1 })
      .lean();
    res.json({ ok: true, documents: docs });
  } catch (e) {
    console.error('GET /admin/candidates/:id/documents', e);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ----------------------- ENVOI d’un document au candidat ----------------------- */
/* FormData: file, type=[fiche_de_paie|heures|autre], period="YYYY-MM", title */
router.post('/:id/documents', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    const cand = await CandidateUser.findById(req.params.id);
    if (!cand) return res.status(404).json({ ok: false, error: 'Candidate not found' });
    if (!req.file) return res.status(400).json({ ok: false, error: 'File missing' });

    const { type = 'autre', period = '', title = '' } = req.body || {};
    const doc = await CandidateDocument.create({
      candidateId: cand._id,
      title,
      type,
      period,
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      uploadedAt: new Date(),
    });

    res.json({ ok: true, document: doc });
  } catch (e) {
    console.error('POST /admin/candidates/:id/documents', e);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ----------------------- SUPPRESSION d’un document (optionnel) ----------------------- */
router.delete('/documents/:docId', requireAdmin, async (req, res) => {
  try {
    const doc = await CandidateDocument.findByIdAndDelete(req.params.docId);
    if (doc) {
      const p = path.join(docsDir, doc.filename);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
    res.json({ ok: true });
  } catch (e) {
    console.error('DELETE /admin/candidates/documents/:docId', e);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

export default router;

