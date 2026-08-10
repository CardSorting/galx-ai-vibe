'use client';

import React from 'react';
import { HeroAppCanvas } from '@/components/Vibecoding/HeroAppCanvas';

export default function UserEmbedRoutePage() {
  return (
    <div className="h-screen w-screen bg-slate-950 overflow-hidden relative">
      <HeroAppCanvas serverUrl="/api/lumi?file=/index.html" />
    </div>
  );
}
