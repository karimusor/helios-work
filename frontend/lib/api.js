// Frontend API helpers — SÛRS & rétro-compatibles
// - N'enlève rien : ajoute des helpers manquants
// - Gère les tokens Admin & Candidat (LS + fallback mémoire)
// - Expose API_BASE / API_ORIGIN comme avant

let memToken = null;      // admin token (SSR fallback)
let memCandToken = null;  // candidat token (SSR fallback)

// ---------- Base URLs ----------
export const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_ORIGIN || 'http://localhost:4000';
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || `${API_ORIGIN}/api`;

// ---------- Utils ----------
function buildUrl(path) {
  if (!path) return API_BASE;
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith('/')) return `${API_BASE}${path}`;
  return `${API_BASE}/${path}`;
}

async function _apiFetch(path, init = {}) {
  const url = buildUrl(path);
  const res = await fetch(url, init);
  let payload = null;
  try {
    const text = await res.text();
    payload = text ? JSON.parse(text) : null;
  } catch {
    // ignore JSON parse errors, return raw status + null body
  }
  if (!res.ok) {
    const err = new Error(payload?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.payload = payload;
    throw err;
  }
  return payload ?? { ok: true };
}

// ---------- Public (non authentifié) ----------
export function apiGet(path) {
  return _apiFetch(path, { method: 'GET', cache: 'no-store' });
}
export function apiPost(path, body = {}) {
  return _apiFetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
export function apiPatch(path, body = {}) {
  return _apiFetch(path, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
export function apiDelete(path) {
  return _apiFetch(path, { method: 'DELETE' });
}
export function apiPostForm(path, formData) {
  return _apiFetch(path, { method: 'POST', body: formData });
}

// ---------- Admin token ----------
const TOKEN_KEY = 'token';

export function getToken() {
  if (typeof window === 'undefined') return memToken;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return memToken;
  }
}
export function setToken(t) {
  memToken = t || null;
  if (typeof window !== 'undefined') {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
      // ping pour que Nav se mette à jour
      window.dispatchEvent(new StorageEvent('storage', { key: TOKEN_KEY }));
    } catch {}
  }
  return memToken;
}
export function clearToken() { return setToken(null); }

function withAdminAuthHeaders(init = {}) {
  const token = getToken();
  return {
    ...init,
    headers: {
      ...(init.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
}

// ---------- Admin helpers (conservent les chemins existants: '/admin/...') ----------
export function adminGet(path)    { return _apiFetch(path, withAdminAuthHeaders({ method: 'GET', cache: 'no-store' })); }
export function adminPost(path,b) { return _apiFetch(path, withAdminAuthHeaders({ method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(b||{}) })); }
export function adminPatch(path,b){ return _apiFetch(path, withAdminAuthHeaders({ method: 'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(b||{}) })); }
export function adminDelete(path) { return _apiFetch(path, withAdminAuthHeaders({ method: 'DELETE' })); }

// ---------- Candidat token ----------
const CAND_TOKEN_KEY = 'cand_token';

export function getCandidateToken() {
  if (typeof window === 'undefined') return memCandToken;
  try {
    return localStorage.getItem(CAND_TOKEN_KEY);
  } catch {
    return memCandToken;
  }
}
export function setCandidateToken(t) {
  memCandToken = t || null;
  if (typeof window !== 'undefined') {
    try {
      if (t) localStorage.setItem(CAND_TOKEN_KEY, t);
      else localStorage.removeItem(CAND_TOKEN_KEY);
      window.dispatchEvent(new StorageEvent('storage', { key: CAND_TOKEN_KEY }));
    } catch {}
  }
  return memCandToken;
}
export function clearCandidateToken() { return setCandidateToken(null); }

function withCandidateAuthHeaders(init = {}) {
  const token = getCandidateToken();
  return {
    ...init,
    headers: {
      ...(init.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
}

// ---------- Candidat helpers ----------
export function apiGetCandidate(path) {
  return _apiFetch(path, withCandidateAuthHeaders({ method: 'GET', cache: 'no-store' }));
}
export function apiPostCandidate(path, body = {}) {
  return _apiFetch(path, withCandidateAuthHeaders({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }));
}
export function apiPatchCandidate(path, body = {}) {
  return _apiFetch(path, withCandidateAuthHeaders({
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }));
}
export function apiDeleteCandidate(path) {
  return _apiFetch(path, withCandidateAuthHeaders({ method: 'DELETE' }));
}
export function apiPostFormCandidate(path, formData) {
  return _apiFetch(path, withCandidateAuthHeaders({ method: 'POST', body: formData }));
}
