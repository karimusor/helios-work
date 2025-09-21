'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCandidateToken } from '@/lib/api';

/**
 * CvLink : choisit dynamiquement la destination
 * - connecté candidat -> hrefIfAuth (par défaut: /deposer-cv)
 * - invité           -> hrefIfGuest (par défaut: /candidats?tab=register)
 */
export default function CvLink({
  hrefIfAuth = '/deposer-cv',
  hrefIfGuest = '/candidats?tab=register',
  children,
  ...props
}) {
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const check = () => setIsAuth(!!getCandidateToken());
    check();
    window.addEventListener('candidate:auth:changed', check);
    return () => window.removeEventListener('candidate:auth:changed', check);
  }, []);

  const href = isAuth ? hrefIfAuth : hrefIfGuest;
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
