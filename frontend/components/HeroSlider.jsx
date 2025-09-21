'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

export default function HeroSlider({
  images = [],
  intervalMs = 3000,               // ⏱️ défaut: 3s
  rounded = 14,
  titleLines = ['LES SPÉCIALISTES', 'DE LA LIVRAISON'],
  subtitle = 'DANS LE CANTON DE VAUD',
}) {
  const [i, setI] = useState(0);
  const count = images.length;
  const timerRef = useRef(null);

  // précharge
  useEffect(() => {
    images.forEach((src) => {
      const im = new Image();
      im.src = src;
    });
  }, [images]);

  // timer helpers
  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };
  const startTimer = () => {
    if (count > 1) {
      timerRef.current = setInterval(() => {
        setI((x) => (x + 1) % count);
      }, intervalMs);
    }
  };

  // auto-rotation
  useEffect(() => {
    stopTimer();
    startTimer();
    return stopTimer;
  }, [count, intervalMs]);

  // nav handlers
  const goNext = () => {
    stopTimer();
    setI((x) => (x + 1) % count);
    startTimer();
  };
  const goPrev = () => {
    stopTimer();
    setI((x) => (x - 1 + count) % count);
    startTimer();
  };

  // pause au survol (optionnel mais agréable)
  const onMouseEnter = () => stopTimer();
  const onMouseLeave = () => startTimer();

  // styles
  const wrapStyle = useMemo(
    () => ({
      position: 'relative',
      borderRadius: rounded,
      overflow: 'hidden',
      border: '1px solid var(--border)',
      background: '#fff',
    }),
    [rounded]
  );

  const frameStyle = {
    position: 'relative',
    width: '100%',
    // hauteur validée précédemment
    aspectRatio: '21 / 7',
  };

  const imgStyleBase = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'opacity 450ms ease',
  };

  const overlayStyle = {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(180deg, rgba(0,0,0,.10) 0%, rgba(0,0,0,.22) 100%)',
    pointerEvents: 'none',
  };

  const textWrapStyle = {
    position: 'absolute',
    left: '50%',
    top: '78%', // texte bien plus bas
    transform: 'translate(-50%, -50%)',
    width: 'min(1100px, 92%)',
    textAlign: 'center',
    color: 'rgba(255,255,255,0.78)',
    textTransform: 'uppercase',
    lineHeight: 1.08,
    padding: '0 16px',
  };

  const titleStyle = {
    margin: 0,
    fontWeight: 800,
    letterSpacing: '.4px',
    fontSize: 'clamp(16px, 4.2vw, 44px)',
    textShadow: '0 2px 8px rgba(0,0,0,.25)',
  };

  const subtitleStyle = {
    margin: '8px 0 0',
    fontWeight: 700,
    letterSpacing: '.4px',
    fontSize: 'clamp(11px, 1.8vw, 16px)',
    opacity: 0.8,
    textShadow: '0 2px 6px rgba(0,0,0,.22)',
  };

  const hrStyle = {
    width: 56,
    height: 3,
    background: 'rgba(255,255,255,0.78)',
    borderRadius: 2,
    margin: '12px auto 10px',
  };

  // flèches
  const navBtnBase = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    width: 40,
    height: 40,
    borderRadius: '9999px',
    border: '1px solid rgba(255,255,255,.6)',
    background: 'rgba(0,0,0,.35)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    backdropFilter: 'blur(2px)',
    zIndex: 3,
  };

  const leftBtn = { ...navBtnBase, left: 12 };
  const rightBtn = { ...navBtnBase, right: 12 };

  return (
    <div className="card" style={{ padding: 0 }}>
      <div
        style={wrapStyle}
        aria-label="Bannière de présentation"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div style={frameStyle}>
          {images.map((src, idx) => (
            <img
              key={src}
              src={src}
              alt=""
              style={{ ...imgStyleBase, opacity: idx === i ? 1 : 0 }}
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
          ))}

          {/* flèches */}
          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Image précédente"
                style={leftBtn}
                onClick={goPrev}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Image suivante"
                style={rightBtn}
                onClick={goNext}
              >
                ›
              </button>
            </>
          )}

          <div style={overlayStyle} />

          {(titleLines?.length || subtitle) && (
            <div style={textWrapStyle}>
              {titleLines?.map((line, k) => (
                <h2 key={k} style={titleStyle}>{line}</h2>
              ))}
              <div style={hrStyle} />
              {subtitle && <div style={subtitleStyle}>{subtitle}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


