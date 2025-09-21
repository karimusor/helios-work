'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import {
  apiPost,
  adminGet,
  adminPost,
  adminPatch,
  adminDelete,
  setToken,
  getToken,
  API_ORIGIN,
} from '@/lib/api';
import OfferModal from '@/components/OfferModal';

dayjs.locale('fr');

export default function RhPage() {
  // ----- Auth -----
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [token, setTok] = useState(null);
  const [ready, setReady] = useState(false);

  // ----- Data -----
  const [offers, setOffers] = useState([]);
  const [appPending, setAppPending] = useState([]);
  const [appConfirmed, setAppConfirmed] = useState([]);
  const [cvList, setCvList] = useState([]);
  const [partnerList, setPartnerList] = useState([]);

  // ----- Nouvelle offre -----
  const [newOffer, setNewOffer] = useState({ title: '', location: '', description: '' });

  // Édition
  const [editOpen, setEditOpen] = useState(false);
  const [editOffer, setEditOffer] = useState(null);

  useEffect(() => { setTok(getToken() || null); setReady(true); }, []);

  async function loadAll() {
    const [off, app, cv, partners] = await Promise.all([
      adminGet('/admin/offers'),
      adminGet('/admin/appointments?status=pending'),
      adminGet('/admin/inbox/cv'),
      adminGet('/admin/inbox/partners'),
    ]);
    setOffers(off || []);
    setAppPending(app || []);
    setAppConfirmed((await adminGet('/admin/appointments?status=confirmed')) || []);
    setCvList(cv || []);
    setPartnerList(partners || []);
  }
  useEffect(() => { if (ready && token) loadAll(); }, [ready, token]);

  // RDV
  async function confirm(id){ await adminPatch(`/admin/appointments/${id}`, { action:'confirm' }); await loadAll(); }
  async function cancel(id) { await adminPatch(`/admin/appointments/${id}`, { action:'cancel'  }); await loadAll(); }
  async function revertToPrevious(id){
    try{ await adminPatch(`/admin/appointments/${id}`, { action:'pending' }); }
    catch{ await adminPatch(`/admin/appointments/${id}`, { action:'cancel' }); }
    await loadAll();
  }
  async function delApp(id){ await adminPatch(`/admin/appointments/${id}`, { action:'delete' }); await loadAll(); }

  // Offres
  async function createOffer(e){
    e.preventDefault();
    if (!newOffer.title.trim()) return;
    const created = await adminPost('/admin/offers', newOffer);
    const createdOffer = created?.offer || created;
    setNewOffer({ title:'', location:'', description:'' });
    await loadAll();
    setEditOffer(createdOffer);
    setEditOpen(true);
  }
  async function delOffer(id){ await adminDelete(`/admin/offers/${id}`); await loadAll(); }
  function openEdit(o){ setEditOffer(o); setEditOpen(true); }

  // Inbox CV
  async function delCV(id){ await adminDelete(`/admin/inbox/cv/${id}`); await loadAll(); }
  async function delPartner(id){ await adminDelete(`/admin/inbox/partners/${id}`); await loadAll(); }

  async function acceptCV(id){ await adminPatch(`/admin/inbox/cv/${id}`, { action: 'accept' }); await loadAll(); }
  async function rejectCV(id){ await adminPatch(`/admin/inbox/cv/${id}`, { action: 'reject' }); await loadAll(); }

  // Login RH
  async function submitLogin(e){
    e.preventDefault();
    setErr('');
    try {
      const res = await apiPost('/admin/login', { email, password });
      if (res?.ok && res?.token) { setToken(res.token); setTok(res.token); }
      else setErr('Échec de connexion');
    } catch { setErr('Échec de connexion'); }
  }

  if (!token) {
    return (
      <div className="login">
        <form className="card" onSubmit={submitLogin}>
          <h2 style={{ marginTop: 0 }}>Espace RH</h2>
          <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" />
          <input type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mot de passe" />
          {err && <div className="msg">{err}</div>}
          <button className="btn primary">Se connecter</button>
        </form>
        <style jsx>{`
          .login{max-width:420px;margin:40px auto}
          .card{border:1px solid #eee;border-radius:12px;padding:16px;background:#fff}
          .input{width:100%;min-height:42px;border:1px solid rgba(0,0,0,.15);border-radius:10px;padding:10px 12px;margin:6px 0}
          .btn{padding:10px 14px;border:1px solid rgba(0,0,0,.15);background:#fff;border-radius:10px;cursor:pointer}
          .btn.primary{background:#16a34a;border-color:#16a34a;color:#fff}
          .msg{color:#b91c1c;margin-top:6px}
        `}</style>
      </div>
    );
  }

  return (
    <div className="grid" style={{ gap: 16 }}>
      {/* KPI */}
      <div className="kpi">
        <div className="card"><div>Offres</div><strong>{offers.length}</strong></div>
        <div className="card"><div>RDV à confirmer</div><strong>{appPending.length}</strong></div>
        <div className="card"><div>RDV confirmés</div><strong>{appConfirmed.length}</strong></div>
        <div className="card"><div>CV reçus</div><strong>{cvList.length}</strong></div>
        <div className="card"><div>Partenaires</div><strong>{partnerList.length}</strong></div>
      </div>

      {/* RDV à confirmer */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Demandes de RDV à confirmer</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%' }}>
            <thead><tr><th>Nom</th><th>Téléphone</th><th>Date</th><th style={{ width: 220 }}>Actions</th></tr></thead>
            <tbody>
              {appPending.length === 0 && <tr><td colSpan="4" className="muted">Aucune demande</td></tr>}
              {appPending.map((a) => (
                <tr key={a._id}>
                  <td>{a.name}</td>
                  <td>{a.phone}</td>
                  <td>{dayjs(a.datetime).format('ddd DD MMM HH:mm')}</td>
                  <td style={{ whiteSpace:'nowrap' }}>
                    <button className="btn" onClick={()=>confirm(a._id)}>Confirmer</button>
                    <button className="btn danger" onClick={()=>cancel(a._id)} style={{ marginLeft:8 }}>Annuler</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RDV confirmés */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>RDV confirmés</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%' }}>
            <thead><tr><th>Nom</th><th>Téléphone</th><th>Date</th><th style={{ width: 160 }}>Actions</th></tr></thead>
            <tbody>
              {appConfirmed.length === 0 && <tr><td colSpan="4" className="muted">Aucun RDV</td></tr>}
              {appConfirmed.map((a) => (
                <tr key={a._id}>
                  <td>{a.name}</td>
                  <td>{a.phone}</td>
                  <td>{dayjs(a.datetime).format('ddd DD MMM HH:mm')}</td>
                  <td style={{ whiteSpace:'nowrap' }}>
                    <button className="btn" onClick={()=>revertToPrevious(a._id)}>Annuler</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Offres */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Offres d'emploi</h3>
        <form className="form" onSubmit={createOffer}>
          <input className="input" value={newOffer.title} onChange={e=>setNewOffer(s=>({...s, title:e.target.value}))} placeholder="Titre" />
          <input className="input" value={newOffer.location} onChange={e=>setNewOffer(s=>({...s, location:e.target.value}))} placeholder="Lieu" />
          <textarea className="textarea" value={newOffer.description} onChange={e=>setNewOffer(s=>({...s, description:e.target.value}))} placeholder="Description" />
          <button className="btn">Ajouter</button>
        </form>

        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', marginTop: 12 }}>
            <thead><tr><th>Titre</th><th>Lieu</th><th>Description</th><th style={{ width: 160 }}></th></tr></thead>
            <tbody>
              {offers.length === 0 && <tr><td colSpan="4" className="muted">Aucune offre</td></tr>}
              {offers.map((o) => (
                <tr key={o._id}>
                  <td>{o.title}</td>
                  <td>{o.location}</td>
                  <td>{o.description}</td>
                  <td style={{ whiteSpace:'nowrap' }}>
                    <button className="btn" onClick={()=>openEdit(o)}>Éditer</button>
                    <button className="btn danger" style={{ marginLeft:8 }} onClick={()=>delOffer(o._id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CV reçus */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>CV reçus</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', tableLayout: 'auto' }}>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Fichier</th>
                <th style={{ width: 220 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cvList.length === 0 && <tr><td colSpan="5" className="muted">Aucun CV</td></tr>}
              {cvList.map((cv) => {
                const label = cv.originalname || cv.filename || 'Fichier';
                const href = cv.fileUrl
                  ? cv.fileUrl
                  : (cv.filename ? `${API_ORIGIN}/uploads/${cv.filename}` : null);

                const decided = cv.decision && cv.decision !== 'pending';

                return (
                  <tr key={cv._id}>
                    <td>{cv.name}</td>
                    <td>{cv.email}</td>
                    <td>{cv.phone}</td>
                    <td>
                      {href ? (
                        <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
                      ) : (
                        <span className="muted">{label}</span>
                      )}
                    </td>
                    <td style={{ whiteSpace:'nowrap' }}>
                      {!decided ? (
                        <>
                          <button className="btn" onClick={()=>acceptCV(cv._id)}>Accepter</button>
                          <button className="btn" onClick={()=>rejectCV(cv._id)} style={{ marginLeft:6 }}>Refuser</button>
                          <button className="btn danger" onClick={()=>delCV(cv._id)} style={{ marginLeft:6 }}>Supprimer</button>
                        </>
                      ) : cv.decision === 'accepted' ? (
                        <span className="badge ok">Accepté</span>
                      ) : (
                        <span className="badge ko">Refusé</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Partenaires */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Demandes partenaires</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', tableLayout: 'auto' }}>
            <thead>
              <tr>
                <th>Entreprise</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Message</th>
                <th style={{ width: 110 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {partnerList.length === 0 && <tr><td colSpan="5" className="muted">Aucune demande</td></tr>}
              {partnerList.map((p) => (
                <tr key={p._id}>
                  <td>{p.company}</td>
                  <td>{p.email}</td>
                  <td>{p.phone}</td>
                  <td>{p.message}</td>
                  <td style={{ whiteSpace:'nowrap' }}>
                    <button className="btn danger" onClick={()=>delPartner(p._id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal édition offre */}
      {editOpen && (
        <OfferModal
          open
          mode="edit"
          offer={editOffer}
          onClose={() => { setEditOpen(false); setEditOffer(null); }}
          onSave={async () => { await loadAll(); }}
        />
      )}

      <style jsx>{`
        .grid{display:grid;gap:16px}
        .kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
        .card{border:1px solid #eee;border-radius:12px;padding:12px;background:#fff}
        .table{width:100%;border-collapse:collapse}
        .table th,.table td{border-bottom:1px solid #eee;padding:8px;text-align:left;vertical-align:top}
        .input,.textarea{width:100%;min-height:42px;border:1px solid rgba(0,0,0,.15);border-radius:10px;padding:10px 12px;margin:6px 0}
        .textarea{min-height:90px}
        .btn{padding:8px 12px;border:1px solid rgba(0,0,0,.15);background:#fff;border-radius:10px;cursor:pointer}
        .btn.primary{background:#16a34a;color:#fff;border-color:#16a34a}
        .btn.danger{border-color:#ef4444;color:#ef4444}
        .muted{color:#6b7280}
        .badge{display:inline-block;padding:4px 10px;border-radius:999px;font-size:12px}
        .badge.ok{background:#dcfce7;color:#166534;border:1px solid #16a34a}
        .badge.ko{background:#fee2e2;color:#991b1b;border:1px solid #ef4444}
      `}</style>
    </div>
  );
}
