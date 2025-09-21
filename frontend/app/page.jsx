import Link from 'next/link';
import HeroSlider from '@/components/HeroSlider';
import CvLink from '@/components/CvLink';
import OffersRecent from '@/components/OffersRecent'; // petites cartes + modal "Postuler"

/* Bloc d’intro */
function IntroHelios() {
  return (
    <section className="card" style={{ lineHeight: 1.55, marginTop: 40, marginBottom: 40 }}>
      <h2 style={{ marginTop: 0, marginBottom: 8, textAlign: 'center' }}>
        Bienvenue chez <strong>HELIOS WORK</strong>
      </h2>

      <p>
        <strong>HELIOS WORK</strong> est une entreprise lausannoise spécialisée dans le
        <strong> transport et la livraison</strong>. Grâce à notre partenariat avec <strong>Uber Eats</strong>,
        nous recrutons et sélectionnons avec soin des livreurs fiables et motivés.
      </p>

      <h3 style={{ marginTop: 16, marginBottom: 6 }}>👉 Pour nos <strong>livreurs</strong> :</h3>
      <p>
        Nous gérons l’ensemble de l’administration et des salaires, dans le strict respect des
        réglementations en vigueur. Avec <strong>HELIOS WORK</strong>, vous bénéficiez d’une
        <strong> entreprise de confiance</strong> qui protège vos droits et garantit des conditions
        de travail équitables.
      </p>

      <h3 style={{ marginTop: 16, marginBottom: 6 }}>👉 Pour nos <strong>partenaires restaurants</strong> :</h3>
      <p>
        Nous mettons à votre disposition des <strong>livreurs qualifiés</strong> ainsi que des
        <strong> véhicules adaptés</strong>. Nous assurons la gestion complète des salaires et des
        obligations administratives afin que vous puissiez vous concentrer sur votre activité.
      </p>

      <p>
        🚀 Notre flotte de scooters est également disponible pour renforcer vos livraisons et
        répondre à vos besoins urgents.
      </p>

      <p style={{ marginBottom: 0 }}>
        ✉️ N’hésitez pas à nous contacter pour obtenir une offre personnalisée. Avec
        <strong> HELIOS WORK</strong>, la livraison devient simple, rapide et professionnelle.
      </p>
    </section>
  );
}

export default async function Home() {
  return (
    <>
      {/* Slider – écart dessous plus grand */}
      <div style={{ marginBottom: 40 }}>
        <HeroSlider
          images={['/images/uber1.webp', '/images/uber2.webp', '/images/uber3.webp']}
          intervalMs={3000} // 3s
          titleLines={['LES SPÉCIALISTES', 'DE LA LIVRAISON']}
          subtitle="DANS LE CANTON DE VAUD"
        />
      </div>

      {/* 2 grands cadres – plus d’espace avant/après */}
      <div className="home-hero" style={{ marginTop: 40, marginBottom: 40 }}>
        <div className="home-card">
          <img src="/cv-card.jpg" alt="" />
          <div className="overlay" />
          <div className="title">Déposer votre CV</div>
          {/* 👇 redirige vers /candidats?tab=register si non connecté */}
          <CvLink className="btn primary action">Déposer</CvLink>
        </div>
        <div className="home-card">
          <img src="/partner-card.jpg" alt="" />
          <div className="overlay" />
          <div className="title">Devenir partenaire</div>
          <Link className="btn primary action" href="/partenaires">Nous rejoindre</Link>
        </div>
      </div>

      {/* Bloc de présentation – avec marge haut/bas déjà élargie */}
      <IntroHelios />

      {/* Valeurs – marge haute plus grande */}
      <h2 className="section-title" style={{ marginTop: 40 }}>Nos valeurs</h2>
      <div className="grid cards">
        <div className="card"><h3>Réactivité</h3><p className="muted">Réponse rapide pour vos besoins urgents et vos candidatures.</p></div>
        <div className="card"><h3>Sélection soignée</h3><p className="muted">Entretiens et vérification des compétences pour un matching durable.</p></div>
        <div className="card"><h3>Accompagnement</h3><p className="muted">Suivi candidat/entreprise pendant toute la mission.</p></div>
        <div className="card"><h3>Transparence</h3><p className="muted">Process clair, communication simple et sans jargon.</p></div>
      </div>

      {/* Bandeau CTA – plus d’air au-dessus */}
      <div
        className="card"
        style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, marginTop: 40 }}
      >
        <div>
          <strong>Vous recrutez ?</strong>
          <div className="muted">Parlez-nous de votre besoin, on vous propose des profils qualifiés.</div>
        </div>
        <Link href="/rendez-vous" className="btn primary">Prendre RDV</Link>
      </div>

      {/* Offres récentes : petites cartes + pop-up “Postuler” */}
      <OffersRecent />
    </>
  );
}
