'use client';

import React from 'react';
import { Navbar } from '@/components/Vibecoding/Navbar';
import { DeveloperOnboardingHub } from '@/components/Developer/DeveloperOnboardingHub';

export default function PublicDeveloperOnboardingPage() {
  return (
    <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 flex-1">
        <DeveloperOnboardingHub />
      </main>

      <footer className="w-full bg-[#050608] border-t border-slate-800/80 py-8 px-4 sm:px-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">galx.ai</span>
            <span>— Developer SDK & CLI Shipping Engine</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
