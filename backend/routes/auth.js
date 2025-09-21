import express from "express";
import AdminUser from "../models/AdminUser.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
const router = express.Router();
router.post("/login", async (req,res) => {
  try{
    const { email, password } = req.body || {};
    if(!email || !password) return res.status(400).json({ error: "missing_fields" });
    const user = await AdminUser.findOne({ email });
    if(!user) return res.status(401).json({ error: "invalid_credentials" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if(!ok) return res.status(401).json({ error: "invalid_credentials" });
    const token = jwt.sign({ sub: user._id.toString(), email }, process.env.JWT_SECRET, { expiresIn: "2d" });
    res.json({ ok: true, token });
  }catch(e){ console.error(e); res.status(500).json({ error: "login_failed" }); }
});
export default router;
