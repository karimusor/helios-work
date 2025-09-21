'use client';
import { useRouter } from 'next/navigation';
import { apiPost } from '@/lib/api';
import { useState } from 'react';

export default function Login(){
  const { push } = useRouter();
  const [err, setErr] = useState('');

  async function onSubmit(e){
    e.preventDefault();
    setErr('');
    const email = e.target.email.value.trim();
    const password = e.target.password.value;
    const r = await apiPost('/admin/login', { email, password });
    if (r.ok) {
      localStorage.setItem('rh_jwt', r.token);
      push('/rh');
    } else {
      setErr(r.error || 'Identifiants invalides');
    }
  }

  return (
    <>
      <h1 className="section-title">Connexion RH</h1>
      <form className="card" onSubmit={onSubmit}>
        <div className="row">
          <input className="input" name="email" placeholder="Email" defaultValue="rh@helioswork.ch" />
          <input className="input" name="password" placeholder="Mot de passe" type="password" defaultValue="Helios123!" />
        </div>
        <div className="actions" style={{marginTop:12}}>
          <button className="btn primary" type="submit">Se connecter</button>
          {err && <span className="muted">{err}</span>}
        </div>
      </form>
    </>
  );
}
