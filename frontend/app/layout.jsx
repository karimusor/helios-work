import './globals.css';
import Nav from '@/components/Nav';

export const metadata = { title:'Helios Work', description:'Intérim & Recrutement' };

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <Nav />
        <main className="container">
          {children}
        </main>
        <footer className="footer">
          © {new Date().getFullYear()} Helios Work — Tous droits réservés
        </footer>
      </body>
    </html>
  );
}

