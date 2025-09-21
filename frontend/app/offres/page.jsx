import { API_BASE } from '@/lib/api';

async function getOffers() {
  const r = await fetch(`${API_BASE}/offers`, { cache: 'no-store' });
  if (!r.ok) return [];
  return r.json();
}

export default async function OffresPage() {
  const offers = await getOffers();
  return (
    <>
      <h1 className="section-title">Toutes les offres</h1>
      <div className="grid cards">
        {offers.length===0 && <div className="muted">Aucune offre.</div>}
        {offers.map(o=>(
          <article key={o._id} className="card">
            <h3 style={{margin:'0 0 6px'}}>{o.title}</h3>
            <p className="muted" style={{margin:0}}>{o.location}</p>
            {o.description && <p style={{marginTop:8}}>{o.description}</p>}
          </article>
        ))}
      </div>
    </>
  );
}

