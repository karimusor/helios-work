// backend/routes/admin.js
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import nodemailer from 'nodemailer';

import { requireAdmin, requireAdminToken } from './middleware.js';
import AdminUser from '../models/AdminUser.js';
import Offer from '../models/Offer.js';
import Appointment from '../models/Appointment.js';
import CV from '../models/CV.js';
import PartnerRequest from '../models/PartnerRequest.js';
import CvSubmission from '../models/CvSubmission.js';
import Application from '../models/Application.js';

const router = express.Router();

/* ------------------------------------ Helpers ----------------------------------- */
function asStringArray(val) {
  if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean);
  if (typeof val === 'string') {
    return val.split(/\r?\n|•|-/g).map(s => s.trim()).filter(Boolean);
  }
  return [];
}

/* --------------------------------- Mailer --------------------------------- */
const transporter = nodemailer.createTransport(
  process.env.SMTP_URL
    ? process.env.SMTP_URL
    : {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '465', 10),
        secure: true,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      }
);

async function sendDecisionEmail(to, action) {
  const from = process.env.MAIL_FROM || 'no-reply@helioswork.ch';
  const subject = 'Suite à votre candidature';

  const textAccepted = `Bonjour,
Nous vous remercions pour votre postulation.
Après une première analyse de votre CV, nous allons prendre contact avec vous dans les plus brefs délais.
Merci de votre patience.
Cordialement,

Helios Work`;

  const textRejected = `Bonjour,
Nous vous remercions pour votre postulation.
Après une étude approfondie de votre dossier, nous sommes au regret de vous informer que votre candidature n’a pas été retenue.
Nous vous remercions d’avoir pris le temps de postuler et nous vous souhaitons bonne chance dans vos recherches.
Cordialement,
Helios Work`;

  const text = action === 'accept' ? textAccepted : textRejected;
  await transporter.sendMail({ from, to, subject, text });
}

/* --------------------------------- Auth / Seed ---------------------------------- */
router.get('/seed', requireAdminToken, async (_req, res) => {
  const email = process.env.ADMIN_EMAIL || 'rh@helioswork.ch';
  const password = process.env.ADMIN_PASSWORD || 'Helios123!';
  let user = await AdminUser.findOne({ email });
  if (user) return res.json({ ok: true, already: true, email });
  const passwordHash = await bcrypt.hash(password, 10);
  user = await AdminUser.create({ email, passwordHash });
  return res.json({ ok: true, email: user.email });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ ok: false, error: 'Missing credentials' });

  const user = await AdminUser.findOne({ email: String(email).toLowerCase() });
  if (!user) return res.status(401).json({ ok: false, error: 'Invalid login' });

  const ok = await user.comparePassword(password);
  if (!ok) return res.status(401).json({ ok: false, error: 'Invalid login' });

  const token = jwt.sign(
    { sub: user._id, email: user.email },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '7d' }
  );
  return res.json({ ok: true, token });
});

/* ------------------------------ Offres d’emploi --------------------------------- */
router.get('/offers', requireAdmin, async (_req, res) => {
  const items = await Offer.find().sort({ createdAt: -1 });
  res.json(items);
});

router.post('/offers', requireAdmin, async (req, res) => {
  const { title, location, description, contractType, sector, missions, profile, benefits, imageUrl } = req.body || {};
  if (!title) return res.status(400).json({ ok: false, error: 'Missing title' });

  const o = await Offer.create({
    title,
    location,
    description,
    contractType: contractType || '',
    sector: sector || '',
    missions: asStringArray(missions),
    profile:  asStringArray(profile),
    benefits: asStringArray(benefits),
    imageUrl: imageUrl || '',
  });

  res.json({ ok: true, offer: o });
});

router.patch('/offers/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const b = req.body || {};
  const updates = {};

  if ('title'       in b) updates.title       = b.title;
  if ('location'    in b) updates.location    = b.location;
  if ('description' in b) updates.description = b.description;
  if ('contractType' in b) updates.contractType = b.contractType || '';
  if ('sector'       in b) updates.sector       = b.sector || '';
  if ('missions'  in b) updates.missions  = asStringArray(b.missions);
  if ('profile'   in b) updates.profile   = asStringArray(b.profile);
  if ('benefits'  in b) updates.benefits  = asStringArray(b.benefits);
  if ('imageUrl'  in b) updates.imageUrl  = b.imageUrl || '';

  const o = await Offer.findByIdAndUpdate(id, updates, { new: true });
  if (!o) return res.status(404).json({ ok: false, error: 'Not found' });
  res.json({ ok: true, offer: o });
});

router.delete('/offers/:id', requireAdmin, async (req, res) => {
  await Offer.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

/* ------------------------------ Appointments / Inbox ---------------------------- */
router.get('/appointments', requireAdmin, async (req, res) => {
  const { status } = req.query || {};
  const q = {};
  if (status) q.status = status;
  const items = await Appointment.find(q).sort({ createdAt: -1 });
  res.json(items);
});

router.patch('/appointments/:id', requireAdmin, async (req, res) => {
  const { action } = req.body || {};
  if (!action) return res.status(400).json({ ok: false, error: 'Missing action' });

  if (action === 'delete') {
    await Appointment.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  }

  let update = {};
  if (action === 'confirm') update = { status: 'confirmed' };
  else if (action === 'cancel') update = { status: 'cancelled' };
  else return res.status(400).json({ ok: false, error: 'Invalid action' });

  const doc = await Appointment.findByIdAndUpdate(req.params.id, update, { new: true });
  res.json({ ok: true, appointment: doc });
});

/* ------------------------------ Inbox: CV + Partenaires ------------------------- */
router.get('/inbox/cv', requireAdmin, async (_req, res) => {
  const [legacy, subs] = await Promise.all([
    CV.find().sort({ createdAt: -1 }).lean(),
    CvSubmission.find().sort({ createdAt: -1 }).lean(),
  ]);

  const norm = (x) => ({
    _id: x._id,
    name: x.name,
    email: x.email,
    phone: x.phone,
    originalname: x.originalname || x.originalName || x.filename || '',
    filename: x.filename || '',
    fileUrl: x.fileUrl || '',
    mimetype: x.mimetype || x.mime || '',
    size: x.size || 0,
    createdAt: x.createdAt,

    // pour actions & affichage
    applicationId: x.applicationId || null,
    decision: x.decision || null,
    decidedAt: x.decidedAt || null,
  });

  const items = [...legacy.map(norm), ...subs.map(norm)]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json(items);
});

router.get('/inbox/partners', requireAdmin, async (_req, res) => {
  const items = await PartnerRequest.find().sort({ createdAt: -1 });
  res.json(items);
});

router.delete('/inbox/cv/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  let doc = await CV.findByIdAndDelete(id);
  if (!doc) doc = await CvSubmission.findByIdAndDelete(id);
  if (!doc) return res.status(404).json({ ok: false, error: 'Not found' });
  return res.json({ ok: true });
});

/* ----------------------- Action RH + Email + Statut ----------------------- */
// PATCH /api/admin/inbox/cv/:id  { action: 'accept' | 'reject' }
router.patch('/inbox/cv/:id', requireAdmin, async (req, res) => {
  try {
    const { action } = req.body || {};
    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ ok: false, error: 'Invalid action' });
    }
    const decisionVal = action === 'accept' ? 'accepted' : 'rejected';

    // 1) cibler CvSubmission (nouveau flux), fallback ancien CV
    let cv = await CvSubmission.findById(req.params.id);
    let legacy = null;
    if (cv) {
      cv.decision = decisionVal;
      cv.decidedAt = new Date();
      await cv.save();
    } else {
      legacy = await CV.findById(req.params.id).lean();
    }
    const doc = cv || legacy;
    if (!doc) return res.status(404).json({ ok: false, error: 'Not found' });

    // 2) email (best effort)
    if (doc.email) {
      try { await sendDecisionEmail(doc.email, action); } catch (e) { console.error('Mail error:', e); }
    }

    // 3) MAJ Application (plusieurs stratégies)
    let app = null;

    if (cv?.applicationId) {
      app = await Application.findById(cv.applicationId);
    }
    if (!app && cv?.candidateId && cv?.offerId) {
      app = await Application.findOne({ candidateId: cv.candidateId, offerId: cv.offerId })
        .sort({ createdAt: -1 });
    }
    if (!app && cv?.candidateId) {
      app = await Application.findOne({ candidateId: cv.candidateId }).sort({ createdAt: -1 });
    }
    if (!app && doc.email) {
      app = await Application.findOne({ email: doc.email }).sort({ createdAt: -1 });
    }

    if (app) {
      app.status = decisionVal;
      app.decidedAt = new Date();
      await app.save();
    }

    return res.json({ ok: true });
  } catch (e) {
    console.error('PATCH /admin/inbox/cv/:id', e);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ---------------------------- Upload bannière (admin) --------------------------- */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^\w.\-]+/g, '_');
    const stamp = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `banner-${stamp}-${safe}`);
  },
});
const upload = multer({ storage });

router.post('/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, error: 'Fichier manquant' });
  const url = `/uploads/${req.file.filename}`;
  res.json({ ok: true, filename: req.file.filename, url });
});

router.post('/uploads', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, error: 'Fichier manquant' });
  const url = `/uploads/${req.file.filename}`;
  res.json({ ok: true, filename: req.file.filename, url });
});

export default router;
