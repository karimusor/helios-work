'use client';
import { useEffect, useState } from 'react';
import { adminGet } from '@/lib/api';
import Link from 'next/link';

export default function RhCandidats() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');

  async function load(search = '') {
    setErr('');
    setLoading(true);
    try {
      const r = await adminGet(`/admin/candidates${search ? `?q=${encodeURIComponent(search)}` : ''}`);
      setRows(r.candidates || []);
    } catch (e) {
      setErr(e?.payload?.error || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="card" style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Candidats</h2>

      <div style={{ display:'flex', gap:8, marginBottom:12 }}>
        <input
          className="input"
          placeholder="Rechercher (nom, email, téléphone)"
          value={q}
          onChange={(e)=>setQ(e.target.value)}
          onKeyDown={(e)=> e.key==='Enter' && load(q)}
          style={{ maxWidth: 420 }}
        />
        <button className="btn" onClick={()=>load(q)}>Rechercher</button>
        <button className="btn" onClick={()=>{ setQ(''); load(''); }}>Réinitialiser</button>
      </div>

      {err && <div className="muted" style={{ color: 'crimson' }}>{err}</div>}

      <div className="table card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'separate', borderSpacing:0 }}>
          <thead>
            <tr style={{ background:'#f8fafc' }}>
              <th style={{ textAlign:'left', padding:12 }}>Nom</th>
              <th style={{ textAlign:'left', padding:12 }}>Email</th>
              <th style={{ textAlign:'left', padding:12 }}>Téléphone</th>
              <th style={{ textAlign:'left', padding:12, width:120 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && rows.length === 0 && (
              <tr><td colSpan={4} style={{ padding:14, color:'#6b7280' }}>Aucun candidat</td></tr>
            )}
            {loading ? (
              <tr><td colSpan={4} style={{ padding:14 }}>Chargement…</td></tr>
            ) : rows.map(c => (
              <tr key={c._id} style={{ borderTop:'1px solid rgba(0,0,0,.06)' }}>
                <td style={{ padding:12 }}>{c.name || '—'}</td>
                <td style={{ padding:12 }}>{c.email || '—'}</td>
                <td style={{ padding:12 }}>{c.phone || '—'}</td>
                <td style={{ padding:12 }}>
                  <Link className="btn" href={`/rh/candidats/${c._id}`}>Voir</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
