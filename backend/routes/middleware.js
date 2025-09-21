import jwt from 'jsonwebtoken';

/**
 * Middleware d’authentification ADMIN
 * Attend un header: Authorization: Bearer <token>
 * Vérifie le token avec JWT_SECRET (ou 'dev-secret' en dev).
 */
export function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token) {
      return res.status(401).json({ ok: false, error: 'No token' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    req.admin = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ ok: false, error: 'Invalid token' });
  }
}

/**
 * Token d’amorçage pour /admin/seed (sécurité simple).
 * Attend Authorization: Bearer <ADMIN_TOKEN>.
 */
export function requireAdminToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || token !== (process.env.ADMIN_TOKEN || 'dev-token')) {
    return res.status(401).json({ ok: false, error: 'Invalid admin seed token' });
  }
  next();
}

/**
 * Middleware d’authentification CANDIDAT
 * Attend un header: Authorization: Bearer <token>
 * Vérifie le token avec JWT_CANDIDATE_SECRET (ou 'cand-secret' en dev).
 */
export function requireCandidate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token) {
      return res.status(401).json({ ok: false, error: 'No token' });
    }
    const decoded = jwt.verify(
      token,
      process.env.JWT_CANDIDATE_SECRET || 'cand-secret'
    );
    req.candidate = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ ok: false, error: 'Invalid token' });
  }
}
