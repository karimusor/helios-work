'use client';

import { useEffect, useState } from 'react';
import { apiGetCandidate } from '@/lib/api';

function Badge({ status }) {
  const map = {
    pending:  { label: 'En cours',  bg: '#fffbeb', b: '#f59e0b', c: '#92400e' },
    accepted: { label: 'Acceptée',  bg: '#ecfdf5', b: '#10b981', c: '#065f46' },
    rejected: { label: 'Refusée',   bg: '#fef2f2', b: '#ef4444', c: '#7f1d1d' },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: 999,
      background: s.bg,
      border: `1px solid ${s.b}`,
      color: s.c,
      fontSize: 12,
      fontWeight: 600
    }}>{s.label}</span>
  );
}

export default function MesCandidaturesPage() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setMsg('');
        const data = await apiGetCandidate('/candidate/applications');
        setItems(data.applications || []);
      } catch (e) {
        setMsg(e?.payload?.error || e?.message || 'Erreur');
      }
    })();
  }, []);

  return (
    <div className="card" style={{ padding: 12 }}>
      <h3 style={{ marginTop: 0 }}>Mes candidatures</h3>
      <p className="muted" style={{ marginTop: -6 }}>
        Retrouve ici l’historique de tes postulations. Ton statut sera mis à jour
        après traitement par notre équipe RH.
      </p>

      {msg && <div style={{ color: '#b91c1c', marginBottom: 8 }}>{msg}</div>}

      {items.length === 0 ? (
        <div className="muted" style={{ padding: 8 }}>Aucune candidature pour le moment.</div>
      ) : (
        <div className="table-wrap">
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Offre</th>
                <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Statut</th>
                <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Date</th>
                <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Décision</th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td style={{ padding: 8, borderBottom: '1px solid #f3f4f6' }}>
                    {it.offerTitle}
                  </td>
                  <td style={{ padding: 8, borderBottom: '1px solid #f3f4f6' }}>
                    <Badge status={it.status} />
                  </td>
                  <td style={{ padding: 8, borderBottom: '1px solid #f3f4f6' }}>
                    {new Date(it.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: 8, borderBottom: '1px solid #f3f4f6', color:'#6b7280' }}>
                    {it.decidedAt ? new Date(it.decidedAt).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style jsx>{`
        .muted { color: #6b7280; }
        .table-wrap { overflow: auto; }
        .card {
          border-radius: 14px;
          border: 1px solid rgba(0,0,0,0.08);
          background: #fff;
        }
      `}</style>
    </div>
  );
}
