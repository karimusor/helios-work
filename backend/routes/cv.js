import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import CvSubmission from '../models/CvSubmission.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (_req, file, cb) => {
    const safe = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    cb(null, safe);
  },
});
const upload = multer({ storage });

const router = Router();

// POST /api/cv  (form-data: name, email, phone?, message?, file)
router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    const { name, email, phone, message } = req.body || {};
    if (!name || !email) return res.status(400).json({ error: 'Missing fields' });

    const f = req.file;
    const saved = await CvSubmission.create({
      name, email, phone, message,
      originalName: f?.originalname, filename: f?.filename,
      size: f?.size, mime: f?.mimetype,
    });

    res.status(201).json({ ok: true, id: saved._id.toString() });
  } catch (e) { next(e); }
});

export default router;
