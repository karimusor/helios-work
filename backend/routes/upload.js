cd C:\devfinal2\helios-work\backend
if (!(Test-Path .\routes)) { mkdir .\routes | Out-Null }
@'
import express from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import CV from "../models/CV.js";
import PartnerRequest from "../models/PartnerRequest.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dossier uploads
const uploadsDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

// Config multer (disque)
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const safe = (file.originalname || "file").replace(/\s+/g, "_");
    cb(null, `${unique}-${safe}`);
  },
});
const upload = multer({ storage });

const router = express.Router();

// Dépôt de CV (multipart/form-data: name, email?, phone?, file)
router.post("/cv", upload.single("file"), async (req, res) => {
  try {
    const { name, email, phone } = req.body || {};
    const f = req.file;
    if (!name || !f) {
      return res.status(400).json({ ok: false, error: "Missing name or file" });
    }
    const doc = await CV.create({
      name,
      email: email || "",
      phone: phone || "",
      originalname: f.originalname,
      filename: f.filename,
      mimetype: f.mimetype,
      size: f.size,
    });
    return res.json({ ok: true, cv: doc });
  } catch (e) {
    console.error("CV upload error:", e);
    return res.status(500).json({ ok: false, error: "Server error" });
  }
});

// Demande partenaire (multipart/form-data: name obligatoire, company/email/phone/message optionnels, file optionnel)
router.post("/partners", upload.single("file"), async (req, res) => {
  try {
    const { name, company, email, phone, message } = req.body || {};
    if (!name) return res.status(400).json({ ok: false, error: "Missing name" });

    const f = req.file;
    const payload = {
      name,
      company: company || "",
      email: email || "",
      phone: phone || "",
      message: message || "",
    };
    if (f) {
      payload.originalname = f.originalname;
      payload.filename = f.filename;
      payload.mimetype = f.mimetype;
      payload.size = f.size;
    }

    const doc = await PartnerRequest.create(payload);
    return res.json({ ok: true, partner: doc });
  } catch (e) {
    console.error("Partner upload error:", e);
    return res.status(500).json({ ok: false, error: "Server error" });
  }
});

export default router;
'@ | Set-Content -Encoding UTF8 .\routes\uploads.js

