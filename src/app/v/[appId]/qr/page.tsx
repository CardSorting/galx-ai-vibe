import React from 'react';
import { QrShareModal } from '@/components/Vibecoding/QrShareModal';

export default async function QrRoutePage({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  return (
    <div className="h-screen w-screen bg-slate-950 flex items-center justify-center p-4">
      <QrShareModal
        isOpen={true}
        onClose={() => {}}
        serverUrl="/api/lumi?file=/index.html"
      />
    </div>
  );
}
