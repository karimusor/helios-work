'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getToken, clearToken, getCandidateToken, clearCandidateToken } from '@/lib/api';

export default function Nav() {
  const pathname = usePathname();
  const router   = useRouter();

  const [adminToken, setAdminToken] = useState(null);
  const [candToken,  setCandToken]  = useState(null);

  useEffect(() => {
    // lecture initiale
    setAdminToken(getToken());
    setCandToken(getCandidateToken());

    const onAdmin = () => setAdminToken(getToken());
    const onCand  = () => setCandToken(getCandidateToken());

    // écoute des maj cross-onglet + events custom
    window.addEventListener('storage', onAdmin);
    window.addEventListener('storage', onCand);
    window.addEventListener('candidate:auth:changed', onCand);

    return () => {
      window.removeEventListener('storage', onAdmin);
      window.removeEventListener('storage', onCand);
      window.removeEventListener('candidate:auth:changed', onCand);
    };
  }, []);

  const isActive = (p) => (pathname === p ? 'btn active' : 'btn');

  const onLogoutAdmin = () => { clearToken();         setAdminToken(null); router.push('/'); };
  const onLogoutCand  = () => { clearCandidateToken(); setCandToken(null);  router.push('/'); };

  // 👉 route contextuelle au clic (aucun check pendant le rendu)
  const goCandidateSpace = (e) => {
    e.preventDefault();
    const tok = getCandidateToken();
    router.push(tok ? '/candidat/mon-profil' : '/candidats?tab=login');
  };

  return (
    <header className="header">
      {/* Brand */}
      <div className="brand">
        <Link href="/" aria-label="Accueil Helios Work">
          <img
            src="/images/logo-header-128.png"
            srcSet="/images/logo-header-192.png 2x"
            alt="Helios Work"
            width={64}
            height={64}
            style={{ display: 'block', borderRadius: 10, objectFit: 'contain' }}
          />
        </Link>
      </div>

      {/* Boutons */}
      <nav className="nav">
        <Link className={isActive('/deposer-cv')} href="/deposer-cv">Déposer CV</Link>
        <Link className={isActive('/partenaires')} href="/partenaires">Devenir partenaire</Link>
        <Link className="btn primary" href="/rendez-vous">Prendre RDV</Link>

        {/* 👇 remplace l’ancien link fixe par un clic contextuel */}
        <a href="/candidats" className="btn" onClick={goCandidateSpace}>
          Espace candidat
        </a>

        <Link className={isActive('/rh')} href="/rh">Espace RH</Link>

        {/* Déconnexions */}
        {candToken && (
          <button className="btn danger" onClick={onLogoutCand} style={{ marginLeft: 8 }}>
            Déconnexion
          </button>
        )}
        {adminToken && (
          <button className="btn danger" onClick={onLogoutAdmin} style={{ marginLeft: 8 }}>
            Déconnexion
          </button>
        )}
      </nav>
    </header>
  );
}
