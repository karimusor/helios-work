'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function RhLayout({ children }) {
  const pathname = usePathname();
  const Item = ({ href, children }) => (
    <Link href={href} className={`rh-menu-item ${pathname === href ? 'active' : ''}`}>
      {children}
    </Link>
  );

  return (
    <div className="rh-shell">
      <div className="rh-grid rh-fullbleed">
        <aside className="rh-sidebar card">
          <nav className="rh-menu">
            <Item href="/rh">Accueil</Item>
            <Item href="/rh/candidats">Candidats</Item>
          </nav>
        </aside>
        <main className="rh-content">{children}</main>
      </div>

      {/* CSS SCOPÉ à /rh/* */}
      <style jsx global>{`
        .rh-shell {
          --border: rgba(0,0,0,.08);
          --page-pad: 14px;       /* padding latéral */
          --content-max: 1120px;  /* largeur max du contenu (ajuste si besoin) */
        }

        /* Full-bleed : la grille occupe toute la largeur pour coller la sidebar à gauche */
        .rh-fullbleed {
          width: 100vw;
          margin-left: calc(50% - 50vw);
          margin-right: calc(50% - 50vw);
        }

        .rh-grid {
          padding: 0 var(--page-pad) 32px;
          display: grid;
          grid-template-columns: 260px 1fr;  /* menu + zone contenu */
          gap: 24px;
          box-sizing: border-box;
        }

        /* Sidebar collée au bord gauche */
        .rh-sidebar.card {
          position: sticky;
          top: 12px;
          align-self: start;
          padding: 12px;
          border-radius: 14px;
          border: 1px solid var(--border);
          background: #fff;
          margin-left: 0;
        }

        .rh-menu { display: grid; gap: 10px; }
        .rh-menu-item {
          display:block; padding:12px 14px; border-radius:12px;
          border:1px solid var(--border); background:#fff; text-decoration:none; color:inherit;
          transition: all .15s ease; font-weight:500;
        }
        .rh-menu-item:hover { border-color: rgba(0,0,0,.18); transform: translateY(-1px); }
        .rh-menu-item.active {
          border-color: rgba(34,197,94,.35);
          box-shadow: 0 0 0 2px rgba(34,197,94,.10) inset;
          background: linear-gradient(0deg, rgba(34,197,94,.06), rgba(34,197,94,.06));
        }

        /* 📌 Contenu CENTRÉ dans la colonne de droite, avec largeur max */
        .rh-content {
          display: grid;
          gap: 16px;
          min-width: 0;
          max-width: var(--content-max);
          width: 100%;
          justify-self: center;   /* <<< centre le contenu dans le track de droite */
        }
        .rh-content > .card { width: 100%; }

        @media (max-width: 1200px) {
          .rh-shell { --content-max: 980px; }
        }
        @media (max-width: 980px) {
          .rh-grid { grid-template-columns: 1fr; padding: 0 14px 28px; }
          .rh-content { max-width: none; justify-self: stretch; }
          .rh-sidebar.card { position: static; }
        }
      `}</style>
    </div>
  );
}
