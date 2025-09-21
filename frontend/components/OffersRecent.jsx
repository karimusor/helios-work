'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import OfferModal from '@/components/OfferModal';

/** Normalise différentes formes de réponses backend */
function normalizeOffers(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.offers)) return data.offers;
  if (Array.isArray(data?.docs)) return data.docs;
  return [];
}

/**
 * Bloc "Offres récentes" — petites cartes.
 * -> Clique = ouvre un modal lié à **cette offre** (contenu édité côté RH).
 */
export default function OffersRecent({ initialOffers }) {
  const [offers, setOffers] = useState(Array.isArray(initialOffers) ? initialOffers : []);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiGet('/offers?limit=6');
        setOffers(normalizeOffers(res));
      } catch {}
    })();
  }, []);

  function openModal(o) {
    setActive(o);
    setOpen(true);
  }
  function closeModal() {
    setActive(null);
    setOpen(false);
  }

  return (
    <section className="offers-recent">
      <h2>Offres récentes</h2>

      {(!offers || offers.length === 0) && (
        <div className="muted">Aucune offre disponible pour le moment.</div>
      )}

      <div className="grid">
        {offers.map((o) => (
          <article key={o._id || o.id || o.title} className="offer-card card">
            <div className="title">{o.title || 'Offre'}</div>
            <div className="meta">
              <span>{o.location || '—'}</span>
              {o.contract && <span> · {o.contract}</span>}
              {o.hours && <span> · {o.hours}</span>}
            </div>
            <div className="actions">
              <button className="btn ghost" onClick={() => openModal(o)}>Détails</button>
              <button className="btn primary" onClick={() => openModal(o)}>Postuler</button>
            </div>
          </article>
        ))}
      </div>

      {/* Modal détails / postuler — CONTENU LIÉ À L’OFFRE */}
      {open && (
        <OfferModal
          open
          mode="view"
          offer={active}
          applyHref="/candidats?tab=register"
          onClose={closeModal}
          onSave={() => {}}
        />
      )}

      <style jsx>{`
        .offers-recent { margin-top: 24px; }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill,minmax(240px,1fr));
          gap: 12px;
        }
        .offer-card .title { font-weight: 600; margin-bottom: 2px; }
        .offer-card .meta { color: #6b7280; margin-bottom: 10px; }
        .actions { display: flex; gap: 8px; }
        .btn { padding: 8px 12px; border-radius: 8px; border: 1px solid #ddd; background: #fff; cursor: pointer; }
        .btn.ghost { background: #fff; }
        .btn.primary { background: #16a34a; border-color: #16a34a; color: #fff; font-weight: 600; }
        .muted { color: #6b7280; }
      `}</style>
    </section>
  );
}

