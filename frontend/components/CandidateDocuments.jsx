// frontend/components/CandidateDocuments.jsx
'use client';
import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_ORIGIN || 'http://localhost:4000';

// essaie plusieurs clés possibles pour récupérer le token candidat (au cas où)
function getCandToken() {
  if (typeof window === 'undefined') return '';
  return (
    localStorage.getItem('helios_candidate_token') ||
    localStorage.getItem('helios_cand_token') ||
    localStorage.getItem('candidate_token') ||
    localStorage.getItem('cand_token') ||
    localStorage.getItem('token') ||
    ''
  );
}

export default function CandidateDocuments() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  async function load() {
    setLoading(true);
    setErr('');
    try {
      const token = getCandToken();
      const res = await fetch(`${API}/api/candidate/documents`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        let payload = null;
        try { payload = await res.json(); } catch {}
        throw new Error(payload?.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      setDocs(Array.isArray(data?.documents) ? data.documents : []);
    } catch (e) {
      setErr(e.message || 'Impossible de charger les documents');
      setDocs([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) return <div className="muted">Chargement…</div>;
  if (err) return <div style={{ color: 'crimson' }}>{err}</div>;
  if (docs.length === 0) return <div className="muted">Aucun document pour le moment.</div>;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="table" style={{ width: '100%' }}>
        <thead>
          <tr><th>Titre</th><th>Type</th><th>Période</th><th>Fichier</th><th>Date</th></tr>
        </thead>
        <tbody>
          {docs.map(d => (
            <tr key={d._id}>
              <td>{d.title || d.originalname}</td>
              <td>{d.type}</td>
              <td>{d.period || '—'}</td>
              <td>
                {/* lien DIRECT vers le fichier statique, pas l’endpoint protégé */}
                <a
                  href={`${API}/uploads/candidate-docs/${d.filename}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {d.originalname}
                </a>
              </td>
              <td>{new Date(d.uploadedAt || d.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <style jsx>{`
        .table{border-collapse:collapse}
        .table th,.table td{border-bottom:1px solid #eee;padding:8px;text-align:left}
        .muted{color:#6b7280}
      `}</style>
    </div>
  );
}

