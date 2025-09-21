'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import { apiGetCandidate } from '@/lib/api';

dayjs.locale('fr');

export default function MesRendezVousPage() {
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');

  async function load() {
    try {
      setLoading(true);
      setErr('');
      // ✅ endpoint AUTH candidat
      const data = await apiGetCandidate('/candidate/appointments');
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e?.payload?.error || e?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div>
      <h2 className="section-title">Mes rendez-vous</h2>
      <div className="muted" style={{ marginTop: -8, marginBottom: 16 }}>
        Retrouvez vos demandes de rendez-vous et leurs statuts.
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <Link href="/rendez-vous" className="btn primary">Prendre RDV</Link>
      </div>

      {loading && <div className="card">Chargement…</div>}
      {err && <div className="card" style={{ color: '#b91c1c' }}>{err}</div>}

      {!loading && !err && list.length === 0 && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div>Vous n’avez pas encore de rendez-vous.</div>
          <Link href="/rendez-vous" className="btn" style={{ marginTop: 10 }}>
            Voir les créneaux disponibles
          </Link>
        </div>
      )}

      {!loading && !err && list.length > 0 && (
        <div className="grid cards">
          {list.map(a => (
            <div className="card" key={a._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>
                    {dayjs(a.datetime).format('dddd DD MMM YYYY')}
                  </div>
                  <div className="muted">{dayjs(a.datetime).format('HH:mm')}</div>
                </div>
                <StatusPill status={a.status} />
              </div>
              {a.name && <div style={{ marginTop: 8 }}><strong>Nom :</strong> {a.name}</div>}
              {a.phone && <div><strong>Téléphone :</strong> {a.phone}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    pending:  { label: 'En attente',  icon: '⏳', bg: 'rgba(234,179,8,.15)',  color:'#854d0e' },
    confirmed:{ label: 'Confirmé',    icon: '✅', bg: 'rgba(16,185,129,.15)', color:'#065f46' },
    cancelled:{ label: 'Annulé',      icon: '❌', bg: 'rgba(239,68,68,.15)',  color:'#7f1d1d' },
  };
  const s = map[status] || { label: status || '—', icon: '•', bg: 'rgba(0,0,0,.06)', color:'#111827' };
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:6,
      padding:'4px 10px', borderRadius: 999, fontWeight:600,
      background: s.bg, color: s.color, whiteSpace:'nowrap'
    }}>
      <span aria-hidden>{s.icon}</span>{s.label}
    </span>
  );
}
