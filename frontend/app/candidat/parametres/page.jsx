'use client';

import { useEffect, useState } from 'react';
import {
  apiGetCandidate,
  apiPatchCandidate,
  setToken, // pour mettre à jour le token après changement d'email
} from '@/lib/api';

const LANGS = [
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
];

export default function CandidateSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // Préférences
  const [language, setLanguage] = useState('fr');
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);
  const [theme, setTheme] = useState('system');

  // Compte
  const [email, setEmail] = useState('');
  const [currentPasswordForEmail, setCurrentPasswordForEmail] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Contact
  const [phone, setPhone] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);

  useEffect(() => {
    (async () => {
      setMsg('');
      try {
        const r = await apiGetCandidate('/candidate/profile');
        const me = await apiGetCandidate('/candidate/me');

        const s = r?.profile?.settings || {};
        setLanguage(s.language || 'fr');
        setEmailNotif(s.emailNotifications ?? true);
        setSmsNotif(s.smsNotifications ?? false);
        setTheme(s.theme || 'system');

        setEmail(me?.user?.email || '');
        setPhone(me?.user?.phone || '');
      } catch {
        setMsg("Impossible de charger les paramètres.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function savePreferences(e) {
    e.preventDefault();
    setMsg('');
    try {
      await apiPatchCandidate('/candidate/profile', {
        settings: {
          language,
          emailNotifications: emailNotif,
          smsNotifications: smsNotif,
          theme,
        },
      });
      setMsg('Préférences enregistrées ✅');
    } catch {
      setMsg('Erreur lors de la sauvegarde des préférences.');
    }
  }

  async function saveEmail(e) {
    e.preventDefault();
    if (!email || !currentPasswordForEmail) return;
    setSavingEmail(true);
    setMsg('');
    try {
      const r = await apiPatchCandidate('/candidate/account/email', {
        currentPassword: currentPasswordForEmail,
        newEmail: email,
      });
      if (r?.token) setToken(r.token); // token mis à jour avec le nouvel email
      setCurrentPasswordForEmail('');
      setMsg('Email mis à jour ✅');
    } catch (e2) {
      setMsg(e2?.payload?.error || 'Erreur lors de la mise à jour de l’email.');
    } finally {
      setSavingEmail(false);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    setSavingPassword(true);
    setMsg('');
    try {
      await apiPatchCandidate('/candidate/account/password', {
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setMsg('Mot de passe mis à jour ✅');
    } catch (e2) {
      setMsg(e2?.payload?.error || 'Erreur lors de la mise à jour du mot de passe.');
    } finally {
      setSavingPassword(false);
    }
  }

  async function savePhone(e) {
    e.preventDefault();
    setSavingPhone(true);
    setMsg('');
    try {
      await apiPatchCandidate('/candidate/account/phone', { phone });
      setMsg('Téléphone mis à jour ✅');
    } catch {
      setMsg('Erreur lors de la mise à jour du téléphone.');
    } finally {
      setSavingPhone(false);
    }
  }

  if (loading) return <div className="card" style={{ padding: 16 }}>Chargement…</div>;

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card" style={{ padding: 16 }}>
        <h2 style={{ margin: 0 }}>Paramètres</h2>
        {!!msg && <div style={{ marginTop: 8, color: '#2563eb' }}>{msg}</div>}
      </div>

      {/* Préférences */}
      <form className="card" onSubmit={savePreferences} style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Préférences</h3>
        <div style={{ display:'grid', gap:12, maxWidth: 600 }}>
          <label className="field">
            <div className="label">Langue de l’interface</div>
            <select className="input" value={language} onChange={(e)=>setLanguage(e.target.value)}>
              {LANGS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            <div className="muted" style={{ marginTop: 6 }}>Change l’attribut HTML (pas de traduction automatique sans i18n).</div>
          </label>

          <label className="field">
            <div className="label">Thème</div>
            <select className="input" value={theme} onChange={(e)=>setTheme(e.target.value)}>
              <option value="system">Système</option>
              <option value="light">Clair</option>
              <option value="dark">Sombre</option>
            </select>
          </label>

          <div className="field">
            <div className="label">Notifications</div>
            <label className="checkbox"><input type="checkbox" checked={emailNotif} onChange={(e)=>setEmailNotif(e.target.checked)} /> Email</label>
            <label className="checkbox"><input type="checkbox" checked={smsNotif} onChange={(e)=>setSmsNotif(e.target.checked)} /> SMS</label>
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <button className="btn primary">Enregistrer les préférences</button>
        </div>
      </form>

      {/* Compte */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Compte</h3>

        <form onSubmit={saveEmail} style={{ display:'grid', gap:10, maxWidth: 520 }}>
          <div className="label">Changer d’email</div>
          <input className="input" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Nouvel email" />
          <input className="input" type="password" value={currentPasswordForEmail} onChange={(e)=>setCurrentPasswordForEmail(e.target.value)} placeholder="Mot de passe actuel" />
          <button className="btn" disabled={savingEmail}>{savingEmail ? 'Mise à jour…' : 'Mettre à jour l’email'}</button>
        </form>

        <hr style={{ margin:'16px 0', border:'none', borderTop:'1px solid #eee' }} />

        <form onSubmit={savePassword} style={{ display:'grid', gap:10, maxWidth: 520 }}>
          <div className="label">Changer le mot de passe</div>
          <input className="input" type="password" value={currentPassword} onChange={(e)=>setCurrentPassword(e.target.value)} placeholder="Mot de passe actuel" />
          <input className="input" type="password" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} placeholder="Nouveau mot de passe (min. 8 caractères)" />
          <button className="btn" disabled={savingPassword}>{savingPassword ? 'Mise à jour…' : 'Mettre à jour le mot de passe'}</button>
        </form>
      </div>

      {/* Coordonnées */}
      <form className="card" onSubmit={savePhone} style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Coordonnées</h3>
        <div style={{ display:'grid', gap:10, maxWidth: 520 }}>
          <label className="field">
            <div className="label">Téléphone</div>
            <input className="input" value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="+41 79 ..." />
          </label>
        </div>
        <div style={{ marginTop: 12 }}>
          <button className="btn">Mettre à jour le téléphone</button>
        </div>
      </form>

      <style jsx>{`
        .card{border:1px solid #eee;border-radius:12px;background:#fff}
        .input{width:100%;min-height:42px;border:1px solid rgba(0,0,0,.15);border-radius:10px;padding:10px 12px}
        .btn{padding:8px 12px;border:1px solid rgba(0,0,0,.15);background:#fff;border-radius:10px;cursor:pointer}
        .btn.primary{background:#16a34a;color:#fff;border-color:#16a34a}
        .checkbox{display:flex;gap:8px;align-items:center;margin:6px 0}
        .label{font-weight:600;margin:6px 0}
        .muted{color:#6b7280}
      `}</style>
    </div>
  );
}
