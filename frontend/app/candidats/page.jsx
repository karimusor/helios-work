'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiPost, setCandidateToken, getCandidateToken } from '@/lib/api';

async function postFirst(urls, body) {
  let lastErr;
  for (const u of urls) {
    try {
      return await apiPost(u, body);
    } catch (err) {
      if (err?.status === 404) { lastErr = err; continue; }
      throw err;
    }
  }
  throw lastErr || new Error('Endpoint introuvable');
}

export default function CandidatsPage() {
  const router = useRouter();
  const params = useSearchParams();

  const initialTab = params?.get('tab') === 'login' ? 'login' : 'register';
  const nextUrl = decodeURIComponent(params?.get('next') || '') || '';

  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // register
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [consent, setConsent] = useState(false);
  const [showClause, setShowClause] = useState(false);

  // login
  const [lemail, setLEmail] = useState('');
  const [lpass, setLPass] = useState('');

  // ✅ si déjà connecté ET next fourni → rediriger direct
  useEffect(() => {
    const t = getCandidateToken();
    if (t) {
      router.replace(nextUrl || '/candidat/mon-profil');
    }
  }, [router, nextUrl]);

  async function onRegister(e) {
    e.preventDefault();
    setMsg('');

    if (!name.trim()) return setMsg('Le nom & prénom est obligatoire.');
    if (!email.trim()) return setMsg("L'email est obligatoire.");
    if (!phone.trim()) return setMsg('Le téléphone est obligatoire.');
    if (!password.trim()) return setMsg('Le mot de passe est obligatoire.');
    if (password !== password2) return setMsg('Les mots de passe ne correspondent pas.');
    if (!consent) return setMsg('Veuillez accepter la clause de confidentialité.');

    try {
      setLoading(true);

      const payload = {
        name,
        fullName: name,
        email,
        password,
        phone,
        phoneNumber: phone,
        tel: phone,
      };

      const data = await postFirst(
        ['/candidate/auth/register', '/candidate/register', '/candidate/signup'],
        payload
      );

      const token = data?.token || data?.jwt || data?.accessToken || data?.data?.token;
      if (token) {
        setCandidateToken(token);
        if (typeof window !== 'undefined') window.dispatchEvent(new Event('candidate:auth:changed'));
      }

      router.replace(nextUrl || '/candidat/mon-profil');
    } catch (err) {
      const apiErr = err?.payload?.error || err?.message || 'Inscription impossible';
      setMsg(apiErr);
    } finally {
      setLoading(false);
    }
  }

  async function onLogin(e) {
    e.preventDefault();
    setMsg('');

    if (!lemail.trim() || !lpass.trim()) {
      setMsg('Email et mot de passe requis.');
      return;
    }

    try {
      setLoading(true);

      const data = await postFirst(
        ['/candidate/auth/login', '/candidate/login', '/candidate/signin'],
        { email: lemail, password: lpass }
      );

      const token = data?.token || data?.jwt || data?.accessToken || data?.data?.token;
      if (token) {
        setCandidateToken(token);
        if (typeof window !== 'undefined') window.dispatchEvent(new Event('candidate:auth:changed'));
      }

      router.replace(nextUrl || '/candidat/mon-profil');
    } catch (err) {
      const apiErr = err?.payload?.error || err?.message || 'Identifiants invalides';
      setMsg(apiErr);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cand-auth-shell">
      <div className="container">
        <h1>Espace candidat</h1>

        <div className="tabs">
          <button className={`tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')} type="button">
            Se connecter
          </button>
          <button className={`tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')} type="button">
            Créer un compte
          </button>
        </div>

        <div className="card">
          {tab === 'register' ? (
            <form onSubmit={onRegister} className="form">
              <h2>Créer un compte</h2>
              <input className="input" placeholder="Nom & prénom" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
              <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
              <input className="input" placeholder="Téléphone" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" pattern="^[0-9\\s()+\\-\\.]{6,}$" title="Téléphone invalide" required />
              <input className="input" type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
              <input className="input" type="password" placeholder="Confirmer le mot de passe" value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" required />
              <label className="consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
                <span>
                  En validant votre inscription, vous confirmez avoir pris connaissance de cette{' '}
                  <button type="button" className="linklike" onClick={() => setShowClause(true)} aria-haspopup="dialog" aria-expanded={showClause ? 'true' : 'false'}>
                    clause de confidentialité
                  </button>{' '}
                  et autorisez HELIOS WORK à utiliser vos données dans le cadre de ses missions de recrutement.
                </span>
              </label>
              {msg && <div className="msg">{msg}</div>}
              <button className="btn primary" disabled={loading}>{loading ? 'Création…' : 'Créer mon compte'}</button>
            </form>
          ) : (
            <form onSubmit={onLogin} className="form">
              <h2>Se connecter</h2>
              <input className="input" type="email" placeholder="Email" value={lemail} onChange={(e) => setLEmail(e.target.value)} autoComplete="email" required />
              <input className="input" type="password" placeholder="Mot de passe" value={lpass} onChange={(e) => setLPass(e.target.value)} autoComplete="current-password" required />
              {msg && <div className="msg">{msg}</div>}
              <button className="btn primary" disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'}</button>
            </form>
          )}
        </div>
      </div>

      {showClause && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Clause de confidentialité">
          <div className="modal-card">
            <div className="modal-head">
              <h3>Protection des données et utilisation des documents</h3>
              <button className="icon" onClick={() => setShowClause(false)} aria-label="Fermer">×</button>
            </div>
            <div className="modal-body">
              {/* … (ton texte existant inchangé) … */}
              <p>En validant, vous confirmez avoir pris connaissance de cette clause…</p>
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={() => setShowClause(false)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .cand-auth-shell .container { max-width: 940px; margin: 0 auto; padding: 24px 16px 60px; }
        h1 { margin: 0 0 12px; }
        .tabs { display: flex; gap: 8px; margin-bottom: 12px; }
        .tab { padding: 8px 12px; border: 1px solid rgba(0,0,0,.08); border-radius: 10px; background: #fff; cursor: pointer; }
        .tab.active { border-color: rgba(34,197,94,.35); background: linear-gradient(0deg, rgba(34,197,94,.06), rgba(34,197,94,.06)); box-shadow: 0 0 0 2px rgba(34,197,94,.10) inset; }
        .card { border: 1px solid rgba(0,0,0,.08); border-radius: 14px; background: #fff; padding: 16px; }
        .form { display: grid; gap: 10px; }
        .input { width: 100%; min-height: 42px; border-radius: 10px; border: 1px solid rgba(0,0,0,.12); padding: 10px 12px; }
        .btn { padding: 10px 14px; border-radius: 10px; border: 1px solid rgba(0,0,0,.12); background: #fff; cursor: pointer; }
        .btn.primary { border-color: rgba(16, 185, 129, .5); background: #16a34a; color: #fff; }
        .msg { color: #b91c1c; font-size: 14px; }
        .consent { display: flex; align-items: flex-start; gap: 8px; font-size: 14px; line-height: 1.4; }
        .consent input { margin-top: 3px; }
        .linklike { appearance: none; border: 0; background: transparent; padding: 0; margin: 0; cursor: pointer; color: #059669; text-decoration: underline; }
        .modal { position: fixed; inset: 0; background: rgba(0,0,0,.35); display: grid; place-items: center; z-index: 60; padding: 12px; }
        .modal-card { width: min(900px, 92vw); max-height: 86vh; overflow: auto; background: #fff; border: 1px solid rgba(0,0,0,.12); border-radius: 14px; }
        .modal-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-bottom: 1px solid rgba(0,0,0,.08); }
        .modal-body { padding: 14px; }
        .modal-foot { padding: 12px 14px; border-top: 1px solid rgba(0,0,0,.08); display: flex; justify-content: flex-end; gap: 8px; }
        .icon { font-size: 22px; line-height: 1; border: 0; background: transparent; cursor: pointer; padding: 4px 8px; }
      `}</style>
    </div>
  );
}

