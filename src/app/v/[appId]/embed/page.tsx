import React from 'react';
import { HeroAppCanvas } from '@/components/Vibecoding/HeroAppCanvas';

export default async function EmbedRoutePage({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  return (
    <div className="h-screen w-screen bg-slate-950 overflow-hidden">
      <HeroAppCanvas serverUrl="/api/lumi?file=/index.html" />
    </div>
  );
}
