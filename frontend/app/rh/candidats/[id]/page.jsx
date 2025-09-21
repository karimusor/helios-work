'use client';
import { useEffect, useState } from 'react';
import { adminGet, getToken, API_ORIGIN } from '@/lib/api';

export default function RhCandidatDetail({ params }) {
  const { id } = params;

  // ----- Profil existant -----
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  // ----- Docs RH -> candidat -----
  const [docs, setDocs] = useState([]);
  const [docsErr, setDocsErr] = useState('');
  const [busySend, setBusySend] = useState(false);
  const [file, setFile] = useState(null);
  const [type, setType] = useState('fiche_de_paie');
  const [period, setPeriod] = useState('');
  const [title, setTitle] = useState('');

  // helper pour faire une URL absolue côté backend
  const abs = (u) => (!u ? '' : (u.startsWith('http') ? u : `${API_ORIGIN}${u}`));

  useEffect(() => {
    (async () => {
      try {
        setErr('');
        setLoading(true);
        const r = await adminGet(`/admin/candidates/${id}/profile`);
        setData(r);
      } catch (e) {
        setErr(e?.payload?.error || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  async function loadDocs() {
    try {
      setDocsErr('');
      const r = await adminGet(`/admin/candidates/${id}/documents`);
      setDocs(Array.isArray(r?.documents) ? r.documents : []);
    } catch (e) {
      setDocsErr(e?.payload?.error || 'Impossible de charger les documents');
      setDocs([]);
    }
  }
  useEffect(() => { loadDocs(); }, [id]);

  async function sendDoc(e) {
    e.preventDefault();
    setDocsErr('');
    if (!file) return setDocsErr('Sélectionne un fichier à envoyer.');
    setBusySend(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', type);
      fd.append('period', period);
      fd.append('title', title);

      const token = getToken();
      const res = await fetch(`${API_ORIGIN}/api/admin/candidates/${id}/documents`, {
        method: 'POST',
        body: fd,
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        let p = null; try { p = await res.json(); } catch {}
        throw new Error(p?.error || `HTTP ${res.status}`);
      }
      setFile(null); setTitle(''); setPeriod('');
      await loadDocs();
    } catch (e2) {
      setDocsErr('Échec de l’envoi du document.');
    } finally { setBusySend(false); }
  }

  if (loading) return <div className="card" style={{ padding: 16 }}>Chargement…</div>;
  if (err) return <div className="card" style={{ padding: 16, color: 'crimson' }}>{err}</div>;
  if (!data?.user) return <div className="card" style={{ padding: 16 }}>Candidat introuvable.</div>;

  const { user, profile: p } = data;

  return (
    <div className="grid" style={{ gap: 16 }}>
      {/* 1. Identité */}
      <div className="card" style={{ padding: 16 }}>
        <h2 style={{ margin: 0 }}>{user.name || 'Sans nom'}</h2>
        <div style={{ color:'#6b7280', marginTop: 4 }}>
          <div>Email : {user.email || '—'}</div>
          <div>Téléphone : {user.phone || '—'}</div>
          <div>Créé le : {user.createdAt ? new Date(user.createdAt).toLocaleString() : '—'}</div>
        </div>
      </div>

      {/* 2. Expérience */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>2. Expérience professionnelle</h3>
        <div>Dernier poste : <strong>{p?.experience?.lastPosition || '—'}</strong></div>
        <div>Entreprise : {p?.experience?.company || '—'}</div>
        <div>Durée : {p?.experience?.duration || '—'}</div>
        <div>Missions :</div>
        <div className="muted" style={{ whiteSpace:'pre-wrap' }}>{p?.experience?.missions || '—'}</div>
        {p?.experience?.cvUrl && (
          <a className="btn" href={abs(p.experience.cvUrl)} target="_blank" rel="noreferrer" style={{ marginTop: 8 }}>
            Voir CV
          </a>
        )}
      </div>

      {/* 3. Compétences */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>3. Compétences & domaines recherché</h3>
        <div>Secteurs : {(p?.preferences?.sectors || []).join(', ') || '—'}</div>
        <div>Fonctions : {(p?.preferences?.functions || []).join(', ') || '—'}</div>
        <div>Compétences clés : {p?.preferences?.keySkills || '—'}</div>
        <div>Niveau informatique : {p?.preferences?.itLevel || '—'}</div>
        <div>Langues : {(p?.preferences?.languages || []).map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(', ') || '—'}</div>
      </div>

      {/* 4. Disponibilités */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>4. Disponibilités</h3>
        <div>
          Type de contrat :
          {[
            p?.availability?.contracts?.temporaire ? 'Temporaire' : null,
            p?.availability?.contracts?.fixe ? 'Fixe' : null,
            p?.availability?.contracts?.tempsPartiel ? 'Temps partiel' : null,
            p?.availability?.contracts?.tempsPlein ? 'Temps plein' : null,
          ].filter(Boolean).join(', ') || ' —'}
        </div>
        <div>Date de disponibilité : {p?.availability?.availableFrom ? new Date(p.availability.availableFrom).toLocaleDateString() : '—'}</div>
      </div>

      {/* 5. Documents fournis par le candidat */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>5. Documents à fournir</h3>
        <div style={{ display:'grid', gap:10, gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {[
            { key:'cv', label:'CV' },
            { key:'idCopy', label:"Copie d'identité" },
            { key:'workPermit', label:'Permis de travail / autorisation de séjour' },
            { key:'avs', label:'AVS' },
          ].map(d => (
            <div key={d.key} className="card" style={{ padding:12 }}>
              <div style={{ fontWeight:600, marginBottom:6 }}>{d.label}</div>
              {p?.documents?.[d.key]?.uploaded && p?.documents?.[d.key]?.url ? (
                <a href={abs(p.documents[d.key].url)} target="_blank" rel="noreferrer" className="btn">Ouvrir</a>
              ) : <div className="muted">Non transmis</div>}
            </div>
          ))}
        </div>

        <div className="card" style={{ padding:12, marginTop:10 }}>
          <div style={{ fontWeight:600 }}>Diplômes / certificats</div>
          <div className="muted" style={{ margin:'4px 0 8px' }}>
            {(p?.documents?.diplomas || []).length ? `${p.documents.diplomas.length} fichier(s)` : 'Aucun'}
          </div>
          {(p?.documents?.diplomas || []).map((f, i) => (
            <a key={i} className="btn" style={{ marginRight: 8, marginTop: 6 }}
               href={abs(f.url)} target="_blank" rel="noreferrer">Ouvrir</a>
          ))}
        </div>

        <div className="card" style={{ padding:12, marginTop:10 }}>
          <div style={{ fontWeight:600 }}>Références</div>
          <div className="muted" style={{ margin:'4px 0 8px' }}>
            {(p?.documents?.references || []).length ? `${p.documents.references.length} fichier(s)` : 'Aucun'}
          </div>
          {(p?.documents?.references || []).map((f, i) => (
            <a key={i} className="btn" style={{ marginRight: 8, marginTop: 6 }}
               href={abs(f.url)} target="_blank" rel="noreferrer">Ouvrir</a>
          ))}
        </div>
      </div>

      {/* 6. Consentement */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>6. Déclaration & consentement</h3>
        <div>Consentement : {p?.consent?.agreed ? '✅ donné' : '—'}</div>
        <div>Lieu : {p?.consent?.place || '—'}</div>
        <div>Date : {p?.consent?.date ? new Date(p.consent.date).toLocaleDateString() : '—'}</div>
        <div>Signature : {p?.consent?.signature || '—'}</div>
      </div>

      {/* 7. Envoi docs RH -> candidat */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>7. Documents envoyés au candidat</h3>

        <form onSubmit={sendDoc} style={{ display:'grid', gap:10, maxWidth:520 }}>
          <label className="lbl">Type</label>
          <select className="input" value={type} onChange={e=>setType(e.target.value)}>
            <option value="fiche_de_paie">Fiche de paie</option>
            <option value="heures">Heures effectuées</option>
            <option value="autre">Autre</option>
          </select>

          <label className="lbl">Période (AAAA-MM)</label>
          <input className="input" placeholder="2025-09" value={period} onChange={e=>setPeriod(e.target.value)} />

          <label className="lbl">Titre (optionnel)</label>
          <input className="input" placeholder="Titre du document" value={title} onChange={e=>setTitle(e.target.value)} />

          <label className="lbl">Fichier</label>
          <input type="file" className="input" onChange={e=>setFile(e.target.files?.[0] || null)} />

          {docsErr && <div style={{ color:'crimson' }}>{docsErr}</div>}

          <div style={{ display:'flex', gap:8, marginTop:6 }}>
            <button className="btn primary lg" disabled={busySend}>
              {busySend ? 'Envoi…' : 'Envoyer au candidat'}
            </button>
          </div>
        </form>

        <div style={{ marginTop:16, overflowX:'auto' }}>
          <table className="table" style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign:'left', padding:8, background:'#f8fafc' }}>Titre</th>
                <th style={{ textAlign:'left', padding:8, background:'#f8fafc' }}>Type</th>
                <th style={{ textAlign:'left', padding:8, background:'#f8fafc' }}>Période</th>
                <th style={{ textAlign:'left', padding:8, background:'#f8fafc' }}>Fichier</th>
                <th style={{ textAlign:'left', padding:8, background:'#f8fafc' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {docs.length === 0 && (
                <tr><td colSpan={5} style={{ padding:10, color:'#6b7280' }}>Aucun document</td></tr>
              )}
              {docs.map(d => (
                <tr key={d._id} style={{ borderTop:'1px solid #eee' }}>
                  <td style={{ padding:8 }}>{d.title || d.originalname}</td>
                  <td style={{ padding:8 }}>{d.type}</td>
                  <td style={{ padding:8 }}>{d.period || '—'}</td>
                  <td style={{ padding:8 }}>
                    <a href={`${API_ORIGIN}/uploads/candidate-docs/${d.filename}`} target="_blank" rel="noreferrer">
                      {d.originalname}
                    </a>
                  </td>
                  <td style={{ padding:8 }}>{new Date(d.uploadedAt || d.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <style jsx>{`
          .input{width:100%;min-height:42px;border:1px solid rgba(0,0,0,.15);border-radius:10px;padding:10px 12px}
          .lbl{font-size:.9rem;color:#334155}
          .btn{padding:10px 14px;border:1px solid rgba(0,0,0,.15);background:#fff;border-radius:10px;cursor:pointer}
          .btn.primary{background:#16a34a;border-color:#16a34a;color:#fff;box-shadow:0 6px 12px rgba(22,163,74,.18)}
          .btn.primary:hover{filter:brightness(0.97)}
          .btn.primary:disabled{opacity:.7;cursor:not-allowed}
          .btn.lg{font-weight:600;font-size:15px}
          .table th,.table td{border-bottom:1px solid #eee}
          .muted{color:#6b7280}
        `}</style>
      </div>
    </div>
  );
}
