'use client';
import { useEffect, useState, useMemo } from 'react';
import {
  apiGetCandidate,
  apiPatchCandidate,
  apiPostFormCandidate,
  API_ORIGIN,              // ✅ on importe l'origin du backend
} from '@/lib/api';

export default function MonProfil() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [p, setP] = useState(null);

  // ✅ helper: rend une URL absolue vers le backend pour éviter les 404
  const abs = (url) => {
    if (!url) return '';
    return /^https?:\/\//i.test(url) ? url : `${API_ORIGIN}${url}`;
  };

  useEffect(() => {
    (async () => {
      try {
        const r = await apiGetCandidate('/candidate/profile');
        setP(r.profile);
      } catch {
        setMsg("Impossible de charger le profil.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const completion = useMemo(() => {
    if (!p) return 0;
    let total = 0, filled = 0;

    const add = (val) => { total++; if (val && String(val).trim() !== '') filled++; };

    // Expérience
    add(p?.experience?.lastPosition);
    add(p?.experience?.company);
    add(p?.experience?.duration);
    add(p?.experience?.missions);

    // Préférences
    add((p?.preferences?.sectors || []).length);
    add((p?.preferences?.functions || []).length);
    add(p?.preferences?.keySkills);
    add(p?.preferences?.itLevel);
    add((p?.preferences?.languages || []).length);

    // Disponibilité
    add(
      p?.availability?.contracts?.temporaire ||
      p?.availability?.contracts?.fixe ||
      p?.availability?.contracts?.tempsPartiel ||
      p?.availability?.contracts?.tempsPlein
    );
    add(p?.availability?.availableFrom);

    // Consentement
    add(p?.consent?.agreed);

    // Docs clés
    add(p?.documents?.cv?.uploaded);
    add(p?.documents?.idCopy?.uploaded);
    add(p?.documents?.workPermit?.uploaded);

    if (!total) return 0;
    return Math.min(100, Math.round((filled / total) * 100));
  }, [p]);

  async function onSave(e) {
    e.preventDefault();
    setMsg('');
    setSaving(true);
    try {
      const form = new FormData(e.currentTarget);

      const payload = {
        experience: {
          lastPosition: form.get('lastPosition') || '',
          company: form.get('company') || '',
          duration: form.get('duration') || '',
          missions: form.get('missions') || '',
        },
        preferences: {
          sectors: (form.get('sectors') || '').split(',').map(s => s.trim()).filter(Boolean),
          functions: (form.get('functions') || '').split(',').map(s => s.trim()).filter(Boolean),
          keySkills: form.get('keySkills') || '',
          itLevel: form.get('itLevel') || 'Intermédiaire',
          languages: (form.get('languages') || '')
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
            .map(x => {
              const m = x.match(/^(.*)\((.*)\)$/);
              return m ? { name: m[1].trim(), level: m[2].trim() } : { name: x, level: '' };
            }),
        },
        availability: {
          contracts: {
            temporaire: !!form.get('contrat_temporaire'),
            fixe: !!form.get('contrat_fixe'),
            tempsPartiel: !!form.get('contrat_temps_partiel'),
            tempsPlein: !!form.get('contrat_temps_plein'),
          },
          availableFrom: form.get('availableFrom') || null,
        },
        consent: {
          agreed: !!form.get('consent'),
          place: form.get('place') || '',
          date: form.get('consentDate') || null,
          signature: form.get('signature') || '',
        },
      };

      const r = await apiPatchCandidate('/candidate/profile', payload);
      setP(r.profile);
      setMsg('Profil enregistré ✅');
    } catch {
      setMsg('Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  }

  async function upload(field, file) {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('field', field);
    const r = await apiPostFormCandidate('/candidate/profile/upload', fd);
    setP(r.profile);
    setMsg('Document importé ✅');
  }

  if (loading) return <div className="card panel">Chargement…</div>;
  if (!p) return <div className="card panel">Profil introuvable.</div>;

  return (
    <div className="content">
      <div className="card panel">
        <div style={{ display:'grid', gap:10 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:12 }}>
            <div>
              <h2 style={{ margin: 0 }}>Mon profil</h2>
              <div className="muted">Complète tes informations pour accélérer le placement.</div>
            </div>
            <div style={{ minWidth: 180 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--text-muted)' }}>
                <span>Complétion</span><span>{completion}%</span>
              </div>
              <div className="progress"><span style={{ width: `${completion}%` }} /></div>
            </div>
          </div>
        </div>
      </div>

      <form className="card panel form" onSubmit={onSave}>
        {/* 2. Expérience professionnelle */}
        <h3 className="section-title">2. Expérience professionnelle</h3>
        <div style={{ display:'grid', gap:12 }}>
          <input className="input" name="lastPosition" placeholder="Dernier poste occupé" defaultValue={p?.experience?.lastPosition || ''} />
          <input className="input" name="company" placeholder="Nom de l’entreprise" defaultValue={p?.experience?.company || ''} />
          <input className="input" name="duration" placeholder="Durée" defaultValue={p?.experience?.duration || ''} />
          <textarea className="input" name="missions" placeholder="Principales missions" rows={4} defaultValue={p?.experience?.missions || ''} />
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
            {/* ✅ lien absolu pour éviter 404 */}
            {p?.experience?.cvUrl && <a href={abs(p.experience.cvUrl)} target="_blank" rel="noreferrer" className="btn">Voir CV</a>}
            <label className="btn" style={{ cursor:'pointer' }}>
              Joindre CV
              <input type="file" hidden onChange={(e) => upload('cv', e.target.files?.[0])} />
            </label>
          </div>
        </div>

        {/* 3. Compétences & domaines recherché */}
        <h3 className="section-title" style={{ marginTop: 18 }}>3. Compétences & domaines recherché</h3>
        <div style={{ display:'grid', gap:12 }}>
          <input className="input" name="sectors" placeholder="Secteurs souhaités (sépare par des virgules)" defaultValue={(p?.preferences?.sectors || []).join(', ')} />
          <input className="input" name="functions" placeholder="Fonctions recherchées (sépare par des virgules)" defaultValue={(p?.preferences?.functions || []).join(', ')} />
          <input className="input" name="keySkills" placeholder="Compétences clés" defaultValue={p?.preferences?.keySkills || ''} />
          <div style={{ display:'flex', gap: 16, flexWrap:'wrap' }}>
            <label><input type="radio" name="itLevel" value="Débutant" defaultChecked={p?.preferences?.itLevel === 'Débutant'} /> Débutant</label>
            <label><input type="radio" name="itLevel" value="Intermédiaire" defaultChecked={!p?.preferences?.itLevel || p?.preferences?.itLevel === 'Intermédiaire'} /> Intermédiaire</label>
            <label><input type="radio" name="itLevel" value="Avancé" defaultChecked={p?.preferences?.itLevel === 'Avancé'} /> Avancé</label>
          </div>
          <input className="input" name="languages" placeholder="Langues parlées (ex: Français (C1), Anglais (B2))" defaultValue={(p?.preferences?.languages || []).map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(', ')} />
        </div>

        {/* 4. Disponibilités */}
        <h3 className="section-title" style={{ marginTop: 18 }}>4. Disponibilités</h3>
        <div style={{ display:'grid', gap:12 }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2, minmax(160px, 1fr))', gap: 8 }}>
            <label><input type="checkbox" name="contrat_temporaire" defaultChecked={p?.availability?.contracts?.temporaire} /> Temporaire</label>
            <label><input type="checkbox" name="contrat_fixe" defaultChecked={p?.availability?.contracts?.fixe} /> Fixe</label>
            <label><input type="checkbox" name="contrat_temps_partiel" defaultChecked={p?.availability?.contracts?.tempsPartiel} /> Temps partiel</label>
            <label><input type="checkbox" name="contrat_temps_plein" defaultChecked={p?.availability?.contracts?.tempsPlein} /> Temps plein</label>
          </div>
          <label>Date de disponibilité :
            <input className="input" type="date" name="availableFrom"
              defaultValue={p?.availability?.availableFrom ? new Date(p.availability.availableFrom).toISOString().slice(0,10) : ''} />
          </label>
        </div>

        {/* 5. Documents */}
        <h3 className="section-title" style={{ marginTop: 18 }}>5. Documents à fournir</h3>
        <div style={{ display:'grid', gap:12 }}>
          <div className="card" style={{ padding:12, borderRadius:12 }}>
            <div style={{ display:'grid', gap: 12, gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))' }}>
              {[
                { key:'idCopy', label:"Copie d'identité" },
                { key:'workPermit', label:'Permis de travail / autorisation de séjour' },
                { key:'avs', label:'AVS' },
              ].map(d => (
                <div key={d.key} className="card" style={{ padding:12 }}>
                  <div style={{ fontWeight:600, marginBottom:6 }}>{d.label}</div>
                  {p?.documents?.[d.key]?.uploaded && p?.documents?.[d.key]?.url ? (
                    // ✅ lien absolu vers backend
                    <a href={abs(p.documents[d.key].url)} target="_blank" rel="noreferrer" className="btn" style={{ marginTop:6 }}>Voir</a>
                  ) : <div className="muted">Non transmis</div>}
                  <label className="btn" style={{ marginTop: 6, cursor:'pointer' }}>
                    Importer
                    <input type="file" hidden onChange={(e) => upload(d.key, e.target.files?.[0])} />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding:12, borderRadius:12 }}>
            <div style={{ fontWeight:600 }}>Diplômes ou certificats</div>
            <div className="muted" style={{ margin: '4px 0 8px' }}>
              {(p?.documents?.diplomas || []).length ? `${p.documents.diplomas.length} fichier(s) transmis` : 'Aucun fichier'}
            </div>
            {/* (facultatif) tu peux lister les fichiers comme ceci :
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:8 }}>
              {(p?.documents?.diplomas || []).map((f, i) => (
                <a key={i} className="btn" href={abs(f.url)} target="_blank" rel="noreferrer">Ouvrir</a>
              ))}
            </div> */}
            <label className="btn" style={{ cursor:'pointer' }}>
              Importer
              <input type="file" multiple hidden onChange={(e) => Array.from(e.target.files || []).forEach(f => upload('diplomas', f))} />
            </label>
          </div>

          <div className="card" style={{ padding:12, borderRadius:12 }}>
            <div style={{ fontWeight:600 }}>Références (si disponibles)</div>
            <div className="muted" style={{ margin: '4px 0 8px' }}>
              {(p?.documents?.references || []).length ? `${p.documents.references.length} fichier(s) transmis` : 'Aucun fichier'}
            </div>
            {/* (facultatif) lister les références :
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:8 }}>
              {(p?.documents?.references || []).map((f, i) => (
                <a key={i} className="btn" href={abs(f.url)} target="_blank" rel="noreferrer">Ouvrir</a>
              ))}
            </div> */}
            <label className="btn" style={{ cursor:'pointer' }}>
              Importer
              <input type="file" multiple hidden onChange={(e) => Array.from(e.target.files || []).forEach(f => upload('references', f))} />
            </label>
          </div>
        </div>

        {/* 6. Déclaration & consentement */}
        <h3 className="section-title" style={{ marginTop: 18 }}>6. Déclaration, protection des données et signature</h3>
        <div style={{ display:'grid', gap:12 }}>
          <label className="checkbox">
            <input type="checkbox" name="consent" defaultChecked={!!p?.consent?.agreed} /> 
            J’autorise l’agence à traiter mes données dans le cadre de ses activités de placement.
          </label>
          <div style={{ display:'grid', gap:8, gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <input className="input" name="place" placeholder="Lieu" defaultValue={p?.consent?.place || ''} />
            <input className="input" type="date" name="consentDate"
              defaultValue={p?.consent?.date ? new Date(p.consent.date).toISOString().slice(0,10) : ''} />
          </div>
          <input className="input" name="signature" placeholder="Signature (nom/prénom ou dataURL)" defaultValue={p?.consent?.signature || ''} />
        </div>

        <div className="savebar">
          {msg && <div className="muted" style={{ alignSelf:'center', marginRight:'auto' }}>{msg}</div>}
          <button className="btn primary" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer le profil'}</button>
        </div>
      </form>
    </div>
  );
}
