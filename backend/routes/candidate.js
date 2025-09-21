// backend/routes/candidate.js
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

import CandidateUser from '../models/CandidateUser.js';
import CandidateProfile from '../models/CandidateProfile.js';
import CandidateDocument from '../models/CandidateDocument.js';
import Application from '../models/Application.js';
import Offer from '../models/Offer.js';
import CvSubmission from '../models/CvSubmission.js';
import { requireCandidate } from './middleware.js';

const router = express.Router();

/* ----------------------------- Auth: register/login ---------------------------- */
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ ok: false, error: 'Missing fields' });
    }
    const exists = await CandidateUser.findOne({ email: String(email).toLowerCase() });
    if (exists) return res.status(409).json({ ok: false, error: 'Email already used' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await CandidateUser.create({
      name,
      email: String(email).toLowerCase(),
      phone: phone || '',
      passwordHash,
    });

    const token = jwt.sign(
      { sub: user._id, email: user.email, role: 'candidate' },
      process.env.JWT_CANDIDATE_SECRET || 'cand-secret',
      { expiresIn: '30d' }
    );

    return res.json({
      ok: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await CandidateUser.findOne({ email: String(email).toLowerCase() });
    if (!user) return res.status(401).json({ ok: false, error: 'Invalid login' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ ok: false, error: 'Invalid login' });

    const token = jwt.sign(
      { sub: user._id, email: user.email, role: 'candidate' },
      process.env.JWT_CANDIDATE_SECRET || 'cand-secret',
      { expiresIn: '30d' }
    );

    return res.json({
      ok: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* --------------------------------- Espace perso -------------------------------- */
router.get('/me', requireCandidate, async (req, res) => {
  try {
    const user = await CandidateUser.findById(req.candidate.sub).lean();
    if (!user) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.json({
      ok: true,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* -------------------------------- Profil candidat ------------------------------- */
router.get('/profile', requireCandidate, async (req, res) => {
  try {
    const userId = req.candidate.sub;
    let p = await CandidateProfile.findOne({ user: userId }).lean();
    if (!p) {
      p = await CandidateProfile.create({ user: userId });
      p = p.toObject();
    }
    return res.json({ ok: true, profile: p });
  } catch (e) {
    console.error('profile get', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

router.patch('/profile', requireCandidate, async (req, res) => {
  try {
    const userId = req.candidate.sub;
    const payload = req.body || {};
    const updated = await CandidateProfile.findOneAndUpdate(
      { user: userId },
      { $set: payload },
      { upsert: true, new: true }
    ).lean();
    return res.json({ ok: true, profile: updated });
  } catch (e) {
    console.error('profile patch', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* -------------------------------- Upload fichiers ------------------------------- */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uid = req.candidate?.sub || 'anon';
    const safe = file.originalname.replace(/[^\w.\-]+/g, '_');
    const unique = `${Date.now()}_${uid}`;
    cb(null, `${unique}_${safe}`);
  },
});
const upload = multer({ storage });

/**
 * POST /api/candidate/profile/upload
 * FormData: file, field=[cv|idCopy|workPermit|avs|diplomas|references]
 */
router.post('/profile/upload', requireCandidate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ ok: false, error: 'No file' });
    const field = (req.body?.field || 'cv').toString();
    const url = `/uploads/${req.file.filename}`;

    const userId = req.candidate.sub;
    const prof = await CandidateProfile.findOneAndUpdate(
      { user: userId },
      field === 'diplomas' || field === 'references'
        ? { $push: { [`documents.${field}`]: { uploaded: true, url, name: req.file.originalname } } }
        : { $set: { [`documents.${field}`]: { uploaded: true, url, name: req.file.originalname } } },
      { upsert: true, new: true }
    ).lean();

    return res.json({ ok: true, url, profile: prof });
  } catch (e) {
    console.error('upload error', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ---------------------- Documents envoyés au candidat (RH) ---------------------- */
const rhDocsDir = path.join(__dirname, '..', 'uploads', 'candidate-docs');
fs.mkdirSync(rhDocsDir, { recursive: true });

router.get('/documents', requireCandidate, async (req, res) => {
  try {
    const userId = req.candidate.sub;
    const docs = await CandidateDocument.find({ candidateId: userId })
      .sort({ uploadedAt: -1 })
      .lean();
    return res.json({ ok: true, documents: docs });
  } catch (e) {
    console.error('GET /candidate/documents', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

router.get('/documents/:docId/download', requireCandidate, async (req, res) => {
  try {
    const userId = req.candidate.sub;
    const doc = await CandidateDocument.findOne({ _id: req.params.docId, candidateId: userId });
    if (!doc) return res.status(404).json({ ok: false, error: 'Not found' });
    const filePath = path.join(rhDocsDir, doc.filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ ok: false, error: 'File not found' });
    res.download(filePath, doc.originalname);
  } catch (e) {
    console.error('download doc error', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ------------------------------ Compte (email/mdp/tel) ------------------------- */
router.patch('/account/email', requireCandidate, async (req, res) => {
  try {
    const { currentPassword, newEmail } = req.body || {};
    if (!currentPassword || !newEmail) {
      return res.status(400).json({ ok: false, error: 'Missing fields' });
    }
    const user = await CandidateUser.findById(req.candidate.sub);
    if (!user) return res.status(404).json({ ok: false, error: 'Not found' });

    const ok = await user.comparePassword(currentPassword);
    if (!ok) return res.status(401).json({ ok: false, error: 'Invalid password' });

    const clean = String(newEmail).toLowerCase();
    const exists = await CandidateUser.findOne({ _id: { $ne: user._id }, email: clean });
    if (exists) return res.status(409).json({ ok: false, error: 'Email already used' });

    user.email = clean;
    await user.save();

    const token = jwt.sign(
      { sub: user._id, email: user.email, role: 'candidate' },
      process.env.JWT_CANDIDATE_SECRET || 'cand-secret',
      { expiresIn: '30d' }
    );

    return res.json({
      ok: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (e) {
    console.error('account email patch', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

router.patch('/account/password', requireCandidate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ ok: false, error: 'Missing fields' });
    }
    const user = await CandidateUser.findById(req.candidate.sub);
    if (!user) return res.status(404).json({ ok: false, error: 'Not found' });

    const ok = await user.comparePassword(currentPassword);
    if (!ok) return res.status(401).json({ ok: false, error: 'Invalid password' });

    user.passwordHash = await bcrypt.hash(String(newPassword), 10);
    await user.save();

    return res.json({ ok: true });
  } catch (e) {
    console.error('account password patch', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

router.patch('/account/phone', requireCandidate, async (req, res) => {
  try {
    const { phone } = req.body || {};
    const user = await CandidateUser.findByIdAndUpdate(
      req.candidate.sub,
      { $set: { phone: phone || '' } },
      { new: true }
    ).lean();

    return res.json({
      ok: true,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (e) {
    console.error('account phone patch', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ------------------------------- Candidature (apply) ---------------------------- */
/**
 * POST /api/candidate/apply
 * body: { offerId? }
 * - Crée une trace Application (status 'pending')
 * - Pousse une ligne “CV reçus” liée à applicationId/candidateId/offerId
 * - Met un lien fichier uniquement si le candidat a un vrai CV
 */
router.post('/apply', requireCandidate, async (req, res) => {
  try {
    const userId = req.candidate.sub;

    const user = await CandidateUser.findById(userId).lean();
    if (!user) return res.status(404).json({ ok: false, error: 'Candidate not found' });

    const offerId = req.body?.offerId || null;
    let offerTitle = 'Candidature (site)';
    if (offerId) {
      const off = await Offer.findById(offerId).lean();
      if (off?.title) offerTitle = off.title;
    }

    // CV éventuel depuis le profil
    const profile = await CandidateProfile.findOne({ user: userId }).lean();
    const cvUrl =
      (profile?.documents?.cv?.url || '').trim() ||
      (profile?.experience?.cvUrl || '').trim() ||
      '';

    // 1) Trace Application (suivi + statut initial)
    const app = await Application.create({
      candidateId: user._id,
      offerId,
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      cvUrl: cvUrl || '',
      status: 'pending',
    });

    // 2) Inbox RH “CV reçus”
    const fileName = cvUrl ? cvUrl.split('/').pop() : '';
    await CvSubmission.create({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      originalName: offerTitle,
      filename: fileName || '',
      mime: '',
      size: 0,
      fileUrl: cvUrl || '',

      // Liaisons fortes -> pour MAJ statut
      applicationId: app._id,
      candidateId: user._id,
      offerId: offerId || null,
    });

    return res.json({ ok: true, application: app });
  } catch (e) {
    console.error('candidate/apply error', e);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ----------------------- Liste “Mes candidatures” ----------------------- */
// GET /api/candidate/applications
router.get('/applications', requireCandidate, async (req, res) => {
  try {
    const apps = await Application.find({ candidateId: req.candidate.sub })
      .sort({ createdAt: -1 })
      .lean();

    const offerIds = [...new Set(apps.map(a => String(a.offerId)).filter(Boolean))];
    let titlesById = {};
    if (offerIds.length) {
      const offers = await Offer.find({ _id: { $in: offerIds } }, { _id: 1, title: 1 }).lean();
      titlesById = Object.fromEntries(offers.map(o => [String(o._id), o.title]));
    }

    const out = apps.map(a => ({
      id: a._id,
      offerTitle: a.offerId ? (titlesById[String(a.offerId)] || 'Offre') : 'Candidature (site)',
      status: a.status || 'pending',
      createdAt: a.createdAt,
      decidedAt: a.decidedAt || null,
    }));

    res.json({ ok: true, applications: out });
  } catch (e) {
    console.error('GET /candidate/applications', e);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

export default router;
