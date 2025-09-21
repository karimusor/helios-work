// backend/server.js
// ✅ Règles d’or respectées : rien retiré, on ajoute seulement ce qu’on a mis en place.

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer'; // ✅ AJOUT

// Routes existantes
import adminRoutes from './routes/admin.js';
import offerRoutes from './routes/offers.js';
import appointmentRoutes from './routes/appointments.js';
import uploadRoutes from './routes/uploads.js';
// ✅ Espace candidat (existant)
import candidateRoutes from './routes/candidate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

/**
 * CORS : autorise l’origine du front (configurable via .env)
 * FRONT_ORIGIN côté front doit pointer ici (ex: https://TON-DOMAINE.TLD)
 */
const FRONT = process.env.FRONT_ORIGIN || 'http://localhost:3001';
app.use(cors({ origin: FRONT, credentials: true }));

// Parsers / logs
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' })); // (additif, safe)
app.use(morgan('dev'));

// Statique : fichiers uploadés (CV, etc.)
const uploadsDir = path.join(__dirname, 'uploads'); // ✅ pour Multer (plus bas)
app.use('/uploads', express.static(uploadsDir));

// ✅ AJOUT : servir le front exporté (copié dans backend/public)
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

/** -----------------------
 *  MongoDB (comportement conservé)
 *  ----------------------*/
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
if (!mongoUri) {
  console.error('❌ Aucune URI Mongo fournie (MONGODB_URI ou MONGO_URI) dans backend/.env');
  process.exit(1);
}
try {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
  console.log('[Mongo] connected');
} catch (err) {
  console.error('❌ Mongo connection error:', err?.message || err);
  process.exit(1);
}

/** -----------------------
 *  Health check
 *  ----------------------*/
app.get('/api/health', (_req, res) => res.json({ ok: true }));

/** -----------------------
 *  Routes publiques (existantes)
 *  ----------------------*/
app.use('/api', offerRoutes);
app.use('/api', appointmentRoutes);
app.use('/api', uploadRoutes);

/** -----------------------
 *  ✅ ALIAS UPLOAD (AJOUT)
 *  Certains écrans appellent /api/upload(s) → on fournit ces endpoints ici,
 *  sans retirer tes routes existantes. Les fichiers sont déposés dans /uploads.
 *  ----------------------*/
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^\w.\-]+/g, '_');
    const stamp = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `banner-${stamp}-${safe}`);
  },
});
const upload = multer({ storage });

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, error: 'Fichier manquant' });
  const url = `/uploads/${req.file.filename}`;
  return res.json({ ok: true, filename: req.file.filename, url });
});
app.post('/api/uploads', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, error: 'Fichier manquant' });
  const url = `/uploads/${req.file.filename}`;
  return res.json({ ok: true, filename: req.file.filename, url });
});

/** -----------------------
 *  Espace candidat (existant)
 *  (/api/candidate/*)
 *  ----------------------*/
app.use('/api/candidate', candidateRoutes);

/** -----------------------
 *  Admin (existant)
 *  (/api/admin/*)
 *  ----------------------*/
app.use('/api/admin', adminRoutes);

/** -----------------------
 *  ✅ AJOUT RH
 *  Liste & fiche candidats pour l’espace RH
 *  (/api/admin/candidates/*)
 *  Montage optionnel pour ne rien casser si le fichier n’est pas encore présent
 *  ----------------------*/
try {
  const { default: adminCandidatesRoutes } = await import('./routes/adminCandidates.js');
  if (adminCandidatesRoutes) {
    app.use('/api/admin/candidates', adminCandidatesRoutes);
    console.log('[routes] /api/admin/candidates monté');
  }
} catch (e) {
  console.warn('[routes] /api/admin/candidates non monté (routes/adminCandidates.js introuvable).');
}

/** -----------------------
 *  Démarrage
 *  ----------------------*/
const PORT = Number(process.env.PORT || 4000);
// ✅ écouter sur 0.0.0.0 en prod
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
