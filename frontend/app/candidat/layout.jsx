// frontend/app/candidat/layout.jsx
'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { getCandidateToken } from '@/lib/api';
import SettingsApplier from '@/components/SettingsApplier'; // applique thème & langue depuis le profil

export default function CandidateLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!getCandidateToken()) router.replace('/candidats');
  }, [router]);

  const isActive = (href) =>
    pathname === href || pathname.startsWith(href + '/');

  const Item = ({ href, children }) => (
    <Link href={href} className={`menu-item ${isActive(href) ? 'active' : ''}`}>
      {children}
    </Link>
  );

  return (
    <div className="candidat-shell">
      {/* Applique: html.lang + thème (light/dark/system) sans rien casser */}
      <SettingsApplier />

      <div className="hero">
        <div className="hero-body">
          <h1>Mon espace</h1>
          <p>Gère ton profil, tes documents et tes candidatures depuis un espace clair et sécurisé.</p>
        </div>
      </div>

      {/* full-bleed pour coller le menu à gauche */}
      <div className="grid-shell cand-fullbleed">
        <aside className="sidebar card">
          <div className="menu-vertical">
            <Item href="/candidat/mon-profil">Mon profil</Item>
            <Item href="/candidat/mes-documents">Mes documents</Item>
            <Item href="/candidat/mes-candidatures">Mes candidatures</Item>
            <Item href="/candidat/mes-rendez-vous">Mes rendez-vous</Item>
            <Item href="/candidat/parametres">Paramètres</Item>
          </div>
        </aside>

        {/* contenu centré */}
        <main className="content">{children}</main>
      </div>

      {/* CSS scoppé à /candidat/* — uniquement du style */}
      <style jsx global>{`
        /* ===== Thème (variables) ===== */
        .candidat-shell {
          --accent: #16a34a;
          --accent-2: #22c55e;
          --text: #111827;
          --text-muted: #6b7280;
          --border: rgba(0,0,0,0.08);
          --bg: #ffffff;
          --bg-soft: #f8fafc;
          --page-pad: 14px;       /* padding latéral de page */
          --content-max: 1240px;  /* largeur max du contenu (modifie si besoin) */
        }
        /* Mode sombre (appliqué quand SettingsApplier pose html.dark) */
        html.dark .candidat-shell {
          --text: #e5e7eb;
          --text-muted: #9ca3af;
          --border: rgba(255,255,255,0.12);
          --bg: #0b0f19;
          --bg-soft: #0f1524;
        }

        .candidat-shell .hero {
          background:
            radial-gradient(1200px 300px at 20% -200px, rgba(34,197,94,0.10), transparent),
            linear-gradient(0deg, var(--bg), var(--bg));
          border-bottom: 1px solid var(--border);
          margin-bottom: 22px;
          color: var(--text);
        }
        .candidat-shell .hero .hero-body {
          width: 100%;
          padding: 20px var(--page-pad);
          margin: 0;
        }
        .candidat-shell .hero h1 { margin: 0 0 4px 0; font-size: 28px; line-height: 1.2; }
        .candidat-shell .hero p { margin: 0; color: var(--text-muted); }

        /* === Full-bleed pour ignorer le container global et coller la sidebar === */
        .cand-fullbleed {
          width: 100vw;
          margin-left: calc(50% - 50vw);
          margin-right: calc(50% - 50vw);
        }

        .candidat-shell .grid-shell {
          padding: 0 var(--page-pad) 40px;
          display: grid;
          grid-template-columns: 300px 1fr;  /* menu + zone contenu */
          gap: 28px;
          box-sizing: border-box;
          color: var(--text);
          background: var(--bg);
        }

        /* Sidebar bien à gauche */
        .candidat-shell .sidebar.card {
          position: sticky;
          top: 16px;
          align-self: start;
          padding: 12px;
          border-radius: 14px;
          border: 1px solid var(--border);
          background: var(--bg);
          margin-left: 0;
        }

        .candidat-shell .menu-vertical { display: grid; gap: 10px; }
        .candidat-shell .menu-item {
          display: block;
          padding: 12px 14px;
          border: 1px solid var(--border);
          border-radius: 12px;
          background: var(--bg);
          color: var(--text);
          text-decoration: none;
          transition: all .15s ease;
          font-weight: 500;
        }
        .candidat-shell .menu-item:hover { border-color: rgba(0,0,0,0.18); transform: translateY(-1px); }
        html.dark .candidat-shell .menu-item:hover { border-color: rgba(255,255,255,0.22); }
        .candidat-shell .menu-item.active {
          border-color: rgba(34,197,94,.35);
          background: linear-gradient(0deg, rgba(34,197,94,.06), rgba(34,197,94,.06));
          box-shadow: 0 0 0 2px rgba(34,197,94,.10) inset;
        }

        /* 📌 Contenu centré dans la colonne de droite, largeur max contrôlée */
        .candidat-shell .content {
          display: grid;
          gap: 16px;
          min-width: 0;
          width: 100%;
          max-width: var(--content-max);
          justify-self: center;   /* centre le contenu */
        }

        /* Cartes / formulaires */
        .candidat-shell .card {
          border-radius: 14px;
          box-shadow: 0 1px 1px rgba(0,0,0,0.02), 0 2px 10px rgba(0,0,0,0.03);
          border: 1px solid var(--border);
          background: var(--bg);
          color: var(--text);
        }
        .candidat-shell .panel { padding: 16px; }
        .candidat-shell .muted { color: var(--text-muted); }
        .candidat-shell .section-title { font-size: 18px; margin: 4px 0 12px; }
        .candidat-shell .progress {
          height: 10px; background: var(--bg-soft); border-radius: 999px;
          border: 1px solid var(--border); overflow: hidden;
        }
        .candidat-shell .progress > span {
          display: block; height: 100%; width: 0%;
          background: linear-gradient(90deg, var(--accent), var(--accent-2));
          transition: width .3s ease;
        }

        /* ===== Elargissement du BAS (formulaire & cartes) ===== */
        .candidat-shell .content > .card,
        .candidat-shell form.card,
        .candidat-shell .panel.form,
        .candidat-shell .content .card.panel.form {
          width: 100% !important;
          max-width: none !important;
        }
        .candidat-shell .form {
          width: 100% !important;
          max-width: none !important; /* annule d'éventuels max-width globaux */
        }
        .candidat-shell .form .input,
        .candidat-shell .form textarea.input {
          width: 100% !important;
          color: var(--text);
          background: var(--bg);
          border-color: var(--border);
        }

        /* Responsive */
        @media (max-width: 1200px) {
          .candidat-shell { --content-max: 1120px; }
        }
        @media (max-width: 980px) {
          .candidat-shell .grid-shell { grid-template-columns: 1fr; padding: 0 14px 28px; }
          .candidat-shell .sidebar.card { position: static; }
          .candidat-shell .content { max-width: none; justify-self: stretch; }
        }
      `}</style>
    </div>
  );
}
