'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CandidatIndex() {
  const router = useRouter();
  useEffect(() => { router.replace('/candidat/mon-profil'); }, [router]);
  return null;
}
