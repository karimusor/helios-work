// frontend/app/rh/inbox/page.jsx
'use client';
import CvInboxTable from '@/components/CvInboxTable';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from '@/lib/api';

export default function RhCvInboxPage() {
  const router = useRouter();
  useEffect(() => {
    if (!getToken()) {
      // si tu as une page de login RH, dé-commente
      // router.replace('/espace-rh');
    }
  }, [router]);

  return (
    <div className="content">
      <h1>CV reçus</h1>
      <CvInboxTable />
    </div>
  );
}
