// backend/utils/candidateAuth.js
import jwt from 'jsonwebtoken';

export function decodeCandidateFromReq(req) {
  try {
    // Authorization: Bearer <token>
    const auth = req.headers?.authorization || '';
    const m = auth.match(/^Bearer\s+(.+)/i);
    let token = m ? m[1] : null;

    // fallback cookie (si tu le poses côté front plus tard)
    if (!token && req.cookies) {
      token = req.cookies.cand_token || req.cookies.candidate_token || null;
    }
    if (!token) return null;

    return jwt.verify(
      token,
      process.env.JWT_CANDIDATE_SECRET || 'cand-secret'
    );
  } catch {
    return null;
  }
}
