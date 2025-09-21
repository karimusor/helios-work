'use client';
import { useEffect } from 'react';
import { apiGetCandidate } from '@/lib/api';

function applyTheme(theme) {
  const html = document.documentElement;
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;

  html.classList.remove('dark', 'light');
  if (theme === 'dark') html.classList.add('dark');
  else if (theme === 'light') html.classList.add('light');
  else html.classList.add(prefersDark ? 'dark' : 'light');
}

export default function SettingsApplier() {
  useEffect(() => {
    let cleanup;
    (async () => {
      try {
        const r = await apiGetCandidate('/candidate/profile');
        const s = r?.profile?.settings || {};
        if (s.language) document.documentElement.setAttribute('lang', s.language);
        applyTheme(s.theme || 'system');

        if ((s.theme || 'system') === 'system' && window.matchMedia) {
          const mq = window.matchMedia('(prefers-color-scheme: dark)');
          const handler = () => applyTheme('system');
          mq.addEventListener?.('change', handler);
          cleanup = () => mq.removeEventListener?.('change', handler);
        }
      } catch {}
    })();
    return () => cleanup && cleanup();
  }, []);
  return null;
}
