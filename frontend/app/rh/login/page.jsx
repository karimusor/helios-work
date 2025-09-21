'use client';
import React from 'react';
import { apiPost, setToken } from '@/lib/api';

export default function Login(){
  const [email,setEmail] = React.useState('rh@helioswork.ch');
  const [password,setPassword] = React.useState('Helios123!');
  const [msg,setMsg] = React.useState('');

  async function submit(e){
    e.preventDefault();
    setMsg('');
    try {
      const j = await apiPost('/admin/login', { email, password });
      if (j?.ok && j?.token) {
        setToken(j.token);    // ✅ stocke sous 'helios_admin_token'
        location.href = '/rh';
      } else {
        setMsg('❌ Identifiants invalides');
      }
    } catch {
      setMsg('❌ Identifiants invalides');
    }
  }

  return (
    <section>
      <h1 className="section-title">Connexion RH</h1>
      <form onSubmit={submit} className="card" style={{maxWidth:500}}>
        <div><label>Email</label><input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} /></div>
        <div><label>Mot de passe</label><input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
        <div style={{marginTop:12}}><button className="btn">Se connecter</button></div>
        {msg && <div style={{marginTop:8}}>{msg}</div>}
      </form>
    </section>
  );
}
