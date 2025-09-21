// frontend/components/SendDocModal.jsx
'use client';
import { useState } from 'react';
import { adminPost } from '@/lib/api';

export default function SendDocModal({ open, onClose, candidate, onDone }) {
  const [type, setType] = useState('fiche_de_paie');
  const [period, setPeriod] = useState(''); // ex: 2025-09
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  if (!open || !candidate) return null;

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (!file) return setErr('Choisissez un fichier');
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', type);
      fd.append('period', period);
      fd.append('title', title);

      await fetch(`${process.env.NEXT_PUBLIC_API_ORIGIN || 'http://localhost:4000'}/api/admin/candidates/${candidate._id}/documents`, {
        method: 'POST',
        body: fd,
        credentials: 'include',
        headers: { Authorization: `Bearer ${localStorage.getItem('helios_admin_token') || ''}` },
      });

      onDone && onDone();
      onClose && onClose();
    } catch (e) {
      setErr('Échec de l’envoi');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal">
      <div className="card">
        <h3 style={{marginTop:0}}>Envoyer un document à {candidate?.name || candidate?.fullName || 'ce candidat'}</h3>
        <form onSubmit={submit}>
          <label className="lbl">Type</label>
          <select className="input" value={type} onChange={e=>setType(e.target.value)}>
            <option value="fiche_de_paie">Fiche de paie</option>
            <option value="heures">Heures effectuées</option>
            <option value="autre">Autre</option>
          </select>

          <label className="lbl">Période (AAAA-MM)</label>
          <input className="input" placeholder="2025-09" value={period} onChange={e=>setPeriod(e.target.value)} />

          <label className="lbl">Titre (optionnel)</label>
          <input className="input" placeholder="Titre" value={title} onChange={e=>setTitle(e.target.value)} />

          <label className="lbl">Fichier</label>
          <input type="file" className="input" onChange={e=>setFile(e.target.files?.[0] || null)} />

          {err && <div className="err">{err}</div>}

          <div style={{marginTop:12,display:'flex',gap:8}}>
            <button className="btn" type="button" onClick={onClose}>Fermer</button>
            <button className="btn primary" disabled={busy}>{busy?'Envoi…':'Envoyer'}</button>
          </div>
        </form>
      </div>
      <style jsx>{`
        .modal{position:fixed;inset:0;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;z-index:50}
        .card{background:#fff;border:1px solid #eee;border-radius:12px;padding:16px;min-width:360px;max-width:90vw}
        .input{width:100%;min-height:42px;border:1px solid rgba(0,0,0,.15);border-radius:10px;padding:10px 12px;margin:6px 0}
        .btn{padding:8px 12px;border:1px solid rgba(0,0,0,.15);background:#fff;border-radius:10px;cursor:pointer}
        .btn.primary{background:#16a34a;color:#fff;border-color:#16a34a}
        .lbl{display:block;margin-top:8px;font-size:.9rem;color:#334155}
        .err{color:#b91c1c;margin-top:6px}
      `}</style>
    </div>
  );
}
