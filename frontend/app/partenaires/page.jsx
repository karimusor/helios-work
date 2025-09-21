'use client';
import { useState } from 'react';
import { apiPostForm } from '@/lib/api';

export default function Partenaires() {
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setMsg('');

    // ✅ capture la ref du formulaire AVANT tout await (évite "Cannot read properties of null (reading 'reset')")
    const formEl = e.currentTarget;
    const form = new FormData(formEl);

    try {
      setSending(true);
      // Envoi multipart/form-data (fichier optionnel)
      const r = await apiPostForm('/partners', form);
      if (r?.ok) {
        setMsg('Votre demande a été envoyée.');
        formEl.reset(); // ✅ reset sûr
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
    <div className="card" style={{ maxWidth: 560 }}>
      <h3 style={{ marginTop: 0 }}>Devenir partenaire</h3>
      <form className="form" onSubmit={submit}>
        <input className="input" name="name" placeholder="Nom" required />
        <input className="input" name="company" placeholder="Entreprise" />
        <input className="input" name="email" placeholder="Email" />
        <input className="input" name="phone" placeholder="Téléphone" />
        <textarea className="textarea" name="message" placeholder="Message (optionnel)"></textarea>

        <label className="muted">Joindre un document (optionnel)</label>
        <input className="input" name="file" type="file" />

        <button className="btn primary" disabled={sending}>
          {sending ? 'Envoi…' : 'Envoyer'}
        </button>
        {msg && <div className="muted">{msg}</div>}
      </form>
    </div>
  );
}
