'use client';

import { useEffect, useState } from 'react';
import { adminGet, adminDelete } from '@/lib/api';

export default function CvInboxTable() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');

  async function load() {
    try {
      setMsg('');
      const data = await adminGet('/admin/inbox/cv');
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setMsg(e?.payload?.error || e?.message || 'Erreur chargement CV');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id) {
    try {
      await adminDelete(`/admin/inbox/cv/${id}`);
      setItems(items.filter(i => i._id !== id));
    } catch (e) {
      alert(e?.payload?.error || e?.message || 'Suppression impossible');
    }
  }

  return (
    <div className="card" style={{ padding: 12 }}>
      <h3 style={{ marginTop: 0 }}>CV reçus</h3>

      {msg && <div style={{ color: '#b91c1c', marginBottom: 8 }}>{msg}</div>}

      <div className="table">
        <div className="thead">
          <div>Nom</div>
          <div>Email</div>
          <div>Téléphone</div>
          <div>Fichier</div>
          <div>Actions</div>
        </div>

        {items.length === 0 ? (
          <div className="row muted">Aucun CV</div>
        ) : (
          items.map((it) => {
            const link = it.fileUrl || (it.filename ? `/uploads/${it.filename}` : '');
            const hasFile = Boolean(link);
            const text = it.originalname || it.filename || '—';

            return (
              <div className="row" key={it._id}>
                <div>{it.name || '—'}</div>
                <div>{it.email || '—'}</div>
                <div>{it.phone || '—'}</div>
                <div>
                  {hasFile ? (
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      {text}
                    </a>
                  ) : (
                    <span>{text}</span>
                  )}
                </div>
                <div>
                  <button className="btn danger" onClick={() => remove(it._id)}>Supprimer</button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <style jsx>{`
        .table { display:grid; gap:6px; }
        .thead, .row { display:grid; grid-template-columns: 1.1fr 1.2fr .9fr 1.4fr .7fr; align-items:center; }
        .thead { font-weight:600; border-bottom:1px solid rgba(0,0,0,.08); padding-bottom:6px; }
        .row { padding:8px 0; border-bottom:1px solid rgba(0,0,0,.04); }
        .muted { color:#6b7280; }
        .btn { padding:6px 10px; border:1px solid rgba(0,0,0,.15); border-radius:8px; background:#fff; cursor:pointer; }
        .btn.danger { color:#b91c1c; border-color:#fecaca; background:#fee2e2; }
      `}</style>
    </div>
  );
}
