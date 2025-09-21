'use client';

import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import { apiGet, apiPostCandidate } from '@/lib/api'; // 👈 ici

dayjs.locale('fr');

export default function RendezVous() {
  const [weekStart, setWeekStart] = useState(dayjs().startOf('isoWeek')); // lundi
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null); // ISO string
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState('');

  const weekLabel = useMemo(() => {
    const start = weekStart.format('DD MMM');
    const end   = weekStart.add(6, 'day').format('DD MMM YYYY');
    return `${start} → ${end}`;
  }, [weekStart]);

  async function load() {
    const d = await apiGet(`/appointments/slots?start=${weekStart.format('YYYY-MM-DD')}`);
    setData(d);
    setSelected(null);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [weekStart]);

  async function submit(e) {
    e.preventDefault();
    setMsg('');

    // ✅ capture la ref du formulaire AVANT tout await
    const formEl = e.currentTarget;
    const form = new FormData(formEl);

    const name  = (form.get('name')  || '').toString().trim();
    const phone = (form.get('phone') || '').toString().trim();

    // ✅ vérifs front
    if (!name || !phone || !selected) {
      setMsg('Veuillez saisir votre nom, votre téléphone et choisir un créneau.');
      return;
    }

    try {
      setSending(true);

      // 👇 envoie AUTH si le candidat est connecté (sinon route publique comme avant)
      const r = await apiPostCandidate('/appointments', { name, phone, datetime: selected });

      if (r?.ok) {
        setMsg('Votre demande a été envoyée. Nous vous confirmerons rapidement.');
        formEl.reset();      // ✅ évite “reading 'reset'”
        setSelected(null);
        await load();
      } else {
        setMsg('Erreur: ' + (r?.error || 'inconnue'));
      }
    } catch (err) {
      setMsg('Erreur réseau: ' + err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <div className="week-nav">
          <button className="btn" onClick={() => setWeekStart(s => s.add(-1,'week'))}>← Semaine préc.</button>
          <div style={{ flex: 1, textAlign: 'center', fontWeight: 700 }}>{weekLabel}</div>
          <button className="btn" onClick={() => setWeekStart(s => s.add(1,'week'))}>Semaine suiv. →</button>
        </div>

        {!data && <div className="muted">Chargement des créneaux…</div>}
        {data && (
          <div className="grid cards">
            {data.days.map(day => (
              <div key={day.date} className="card">
                <h3 style={{ marginTop: 0 }}>{dayjs(day.date).format('ddd DD MMM')}</h3>
                {day.slots.length === 0 && <div className="muted">Aucun créneau</div>}
                <div className="slot-grid">
                  {day.slots.map(s => {
                    const value = dayjs(s.iso).toISOString();
                    const selectedISO = selected || '';
                    return (
                      <button
                        key={value}
                        type="button"
                        className={'slot ' + (selectedISO === value ? 'selected' : '')}
                        onClick={() => setSelected(value)}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Vos informations</h3>
        <form className="form" onSubmit={submit}>
          <input
            className="input"
            name="name"
            placeholder="Nom & Prénom"
            required
          />
          <input
            className="input"
            name="phone"
            placeholder="Téléphone"
            inputMode="tel"
            pattern="^[0-9\\s()+\\-\\.]{6,}$"
            title="Téléphone invalide"
            required
          />
          <button className="btn primary" disabled={sending}>
            {sending ? 'Envoi…' : 'Demander ce créneau'}
          </button>
          {msg && <div className="muted">{msg}</div>}
        </form>
      </div>
    </div>
  );
}




