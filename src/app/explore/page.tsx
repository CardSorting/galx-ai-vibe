import React from 'react';
import { Navbar } from '@/components/Vibecoding/Navbar';
import { CuratedShowcaseGrid } from '@/components/Curation/CuratedShowcaseGrid';

export const metadata = {
  title: 'Explore Curated Sandbox Apps | GALX AI',
  description: 'Browse, test, favorite, and bookmark native sandbox experiments curated by administrators.',
};

export default function GalxExplorePage() {
  return (
    <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 space-y-10">
        {/* Banner */}
        <div className="text-center space-y-3 relative py-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
            <span>🚀</span> Curated Experiments Platform
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-100 tracking-tight">
            Explore <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-sky-400">galx.ai</span> Sandboxes
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto leading-relaxed">
            Experience high-performance web applications, 3D WebGL canvases, AI tools, and interactive audio playground sandboxes inline.
          </p>
        </div>

        <CuratedShowcaseGrid title="All Published Sandboxes" subtitle="Filter by category or search by experiment name." />
      </main>
    </div>
  );
}
