// frontend/app/candidat/mes-documents/page.jsx
'use client';

import CandidateDocuments from '@/components/CandidateDocuments';

export default function CandidateDocumentsPage() {
  return (
    <div className="card" style={{ padding: 12 }}>
      <h3 style={{ marginTop: 0 }}>Mes documents</h3>
      <CandidateDocuments />
    </div>
  );
}
