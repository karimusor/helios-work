'use client';
import { useState } from 'react';
import { apiPostForm } from '@/lib/api';

export default function DeposerCV() {
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    // ✅ capture la ref du formulaire AVANT tout await
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const f = form.get('file');
    if (!f || !f.size) { setMsg('Veuillez joindre votre CV.'); return; }

    try {
      setSending(true);
      const r = await apiPostForm('/cv', form); // multipart/form-data
      if (r?.ok) {
        setMsg('CV envoyé. Merci !');
        formEl.reset(); // ✅ évite “reading \'reset\'”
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
      <h3 style={{ marginTop: 0 }}>Déposer votre CV</h3>
      <form className="form" onSubmit={submit}>
        <input className="input" name="name" placeholder="Nom & Prénom" required />
        <input className="input" name="email" placeholder="Email" />
        <input className="input" name="phone" placeholder="Téléphone" />
        <input className="input" name="file" type="file" accept=".pdf,.doc,.docx" />
        <button className="btn primary" disabled={sending}>{sending ? 'Envoi…' : 'Envoyer'}</button>
        {msg && <div className="muted">{msg}</div>}
      </form>
    </div>
  );
}





