'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  API_BASE,
  getCandidateToken,
  apiPost,
  apiPostForm,
  adminPost,
  adminPatch,
  apiPostCandidate,
} from '@/lib/api';

function postFirst(urls, body, asForm = false) {
  let lastErr;
  const run = async (u) => {
    if (asForm) return apiPostForm(u, body);
    if (u.startsWith('/admin')) return adminPost(u, body);
    return apiPost(u, body);
  };
  return (async () => {
    for (const u of urls) {
      try { return await run(u); }
      catch (err) { if (err?.status === 404) { lastErr = err; continue; } throw err; }
    }
    throw lastErr || new Error('Endpoint introuvable');
  })();
}

export default function OfferModal({
  open = true,
  mode = 'view',
  offer = null,
  onClose = () => {},
  onSave = () => {},
}) {
  const isEdit = mode === 'edit';
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [contractType, setContractType] = useState('Temps partiel');
  const [sector, setSector] = useState('Livraison de repas');
  const [missions, setMissions] = useState('');
  const [profile, setProfile]   = useState('');
  const [benefits, setBenefits] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  // état bouton postuler
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const o = offer || {};
    setTitle(o.title || '');
    setLocation(o.location || '');
    setContractType(o.contractType || 'Temps partiel');
    setSector(o.sector || 'Livraison de repas');
    setMissions(Array.isArray(o.missions) ? o.missions.join('\n') : (o.missions || ''));
    setProfile(Array.isArray(o.profile) ? o.profile.join('\n') : (o.profile || ''));
    setBenefits(Array.isArray(o.benefits) ? o.benefits.join('\n') : (o.benefits || ''));
    setImageUrl(o.imageUrl || '');
  }, [offer]);

  const banner = useMemo(
    () => imageUrl || '/images/uber-hero-1600x360.jpg',
    [imageUrl]
  );

  const defaultMissions = [
    'Assurer la livraison de repas chez les clients avec ponctualité et professionnalisme.',
    'Représenter l’entreprise avec une attitude positive et un excellent contact client.',
    'Respecter les règles de sécurité et d’hygiène en toute circonstance.',
  ];
  const defaultProfile = [
    'Vous résidez à Lausanne ou dans les environs proches.',
    'Permis de circulation valable en Suisse.',
    'Permis de séjour en règle ou citoyen(ne) suisse.',
    'Présentation soignée, ponctualité, rigueur.',
    'Hygiène irréprochable, goût du contact client.',
  ];
  const defaultBenefits = [
    'Activité à temps partiel adaptée aux étudiants et compléments d’activité.',
    'Environnement dynamique, équipe bienveillante.',
    'Entreprise qui valorise ses collaborateurs.',
  ];

  const viewMissions = (missions.trim() ? missions.split('\n') : defaultMissions).filter(Boolean);
  const viewProfile  = (profile.trim() ? profile.split('\n') : defaultProfile).filter(Boolean);
  const viewBenefits = (benefits.trim() ? benefits.split('\n') : defaultBenefits).filter(Boolean);

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setMsg('');
      const fd = new FormData();
      fd.append('file', file);
      const up = await postFirst(['/uploads', '/upload'], fd, true);
      const url = up?.url || up?.file?.url || up?.path || '';
      if (!url) throw new Error("L'upload n'a pas renvoyé d'URL.");
      const abs = url.startsWith('http') ? url : `${API_BASE.replace('/api','')}${url}`;
      setImageUrl(abs);
    } catch (err) {
      setMsg(err?.message || "Échec de l'upload");
    }
  }

  async function saveOffer() {
    setMsg('');
    if (!title.trim()) { setMsg('Titre requis.'); return; }
    if (!location.trim()) { setMsg('Lieu requis.'); return; }

    const payload = {
      title: title.trim(),
      location: location.trim(),
      contractType: contractType.trim(),
      sector: sector.trim(),
      missions: missions.split('\n').map(s => s.trim()).filter(Boolean),
      profile: profile.split('\n').map(s => s.trim()).filter(Boolean),
      benefits: benefits.split('\n').map(s => s.trim()).filter(Boolean),
      imageUrl,
    };

    try {
      setSaving(true);
      let saved;
      if (!offer?._id) saved = await postFirst(['/admin/offers', '/offers'], payload);
      else saved = await adminPatch(`/admin/offers/${offer._id}`, payload);
      const out = saved?.offer || saved?.data || saved;
      onSave(out);
      onClose();
    } catch (err) {
      setMsg(err?.payload?.error || err?.message || 'Sauvegarde impossible');
    } finally {
      setSaving(false);
    }
  }

  // POSTULER : si connecté -> API /candidate/apply ; sinon -> login
  async function applyNow() {
    try {
      setMsg('');
      const token = getCandidateToken();
      const offerId = offer?._id || null;

      if (!token) {
        const next = encodeURIComponent(`/candidat/mes-candidatures${offerId ? `?offer=${offerId}` : ''}`);
        router.push(`/candidats?tab=login&next=${next}`);
        return;
      }

      setApplying(true);
      await apiPostCandidate('/candidate/apply', { offerId });
      setMsg('Candidature envoyée ✅');
      // Option: fermer après succès
      // setTimeout(onClose, 900);
    } catch (err) {
      setMsg(err?.payload?.error || err?.message || 'Envoi impossible');
    } finally {
      setApplying(false);
    }
  }

  if (!open) return null;

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={isEdit ? 'Créer une offre' : (title || 'Offre')}>
      <div className="modal-card">
        <figure className="hero-figure">
          <img src={banner} alt="" className="hero-img-el" />
        </figure>

        <div className="modal-body">
          {isEdit ? (
            <input className="input" placeholder="Titre du poste" value={title} onChange={e=>setTitle(e.target.value)} />
          ) : (
            <h3 style={{ margin: '0 0 8px' }}>{title}</h3>
          )}

          <p><strong>Type de contrat :</strong> {isEdit ? (
            <input className="input" value={contractType} onChange={e=>setContractType(e.target.value)} />
          ) : contractType}</p>

          <p><strong>Secteur :</strong> {isEdit ? (
            <input className="input" value={sector} onChange={e=>setSector(e.target.value)} />
          ) : sector}</p>

          <p><strong>Lieu de travail :</strong> {isEdit ? (
            <input className="input" value={location} onChange={e=>setLocation(e.target.value)} />
          ) : location}</p>

          <h4>✅ Vos missions</h4>
          {isEdit ? (
            <textarea className="textarea" rows={5} value={missions} onChange={e=>setMissions(e.target.value)} placeholder="Une mission par ligne" />
          ) : (
            <ul>{viewMissions.map((li,i)=><li key={i}>{li}</li>)}</ul>
          )}

          <h4>👥 Profil recherché</h4>
          {isEdit ? (
            <textarea className="textarea" rows={5} value={profile} onChange={e=>setProfile(e.target.value)} placeholder="Un point par ligne" />
          ) : (
            <ul>{viewProfile.map((li,i)=><li key={i}>{li}</li>)}</ul>
          )}

          <h4>🚀 Nous offrons</h4>
          {isEdit ? (
            <textarea className="textarea" rows={5} value={benefits} onChange={e=>setBenefits(e.target.value)} placeholder="Un avantage par ligne" />
          ) : (
            <ul>{viewBenefits.map((li,i)=><li key={i}>{li}</li>)}</ul>
          )}

          {isEdit && (
            <div style={{ marginTop: 12 }}>
              <label className="btn">
                Choisir une bannière…
                <input type="file" accept="image/*" onChange={handleImageChange} hidden />
              </label>
            </div>
          )}

          {msg && <div className="msg">{msg}</div>}
        </div>

        <div className="modal-foot">
          {!isEdit && (
            <>
              <button className="btn" onClick={()=>window.print?.()}>Imprimer</button>
              <button className="btn primary" onClick={applyNow} disabled={applying}>
                {applying ? 'Envoi…' : 'POSTULER'}
              </button>
            </>
          )}
          {isEdit && (
            <button className="btn primary" onClick={saveOffer} disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          )}
          <button className="btn" onClick={onClose}>Fermer</button>
        </div>
      </div>

      <style jsx>{`
        .modal { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: grid; place-items: center; z-index: 80; padding: 12px; }
        .modal-card { width: min(980px, 96vw); max-height: 92vh; overflow: auto; background: #fff; border-radius: 12px; border: 1px solid rgba(0,0,0,.12); }
        .hero-figure { margin: 0; }
        .hero-img-el { display: block; width: 100%; height: 210px; object-fit: cover; object-position: center 22%; background: #e5e7eb; }
        .modal-body { padding: 14px; }
        .modal-foot { padding: 12px 14px; border-top: 1px solid rgba(0,0,0,.08); display: flex; gap: 8px; justify-content: flex-end; }
        .input{width:100%;min-height:42px;border:1px solid rgba(0,0,0,.15);border-radius:10px;padding:10px 12px;margin:6px 0}
        .textarea{width:100%;border:1px solid rgba(0,0,0,.15);border-radius:10px;padding:10px 12px;margin:6px 0}
        .btn{padding:10px 14px;border:1px solid rgba(0,0,0,.15);background:#fff;border-radius:10px;cursor:pointer}
        .btn.primary{background:#16a34a;color:#fff;border-color:rgba(16,185,129,.6)}
        .msg{color:#b91c1c;margin-top:6px}
      `}</style>
    </div>
  );
}



  