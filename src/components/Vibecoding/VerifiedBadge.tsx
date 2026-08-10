'use client';

import React from 'react';

interface VerifiedBadgeProps {
  username: string;
  badges?: string[];
  size?: 'sm' | 'md' | 'lg';
}

export function VerifiedBadge({ username, badges = [], size = 'sm' }: VerifiedBadgeProps) {
  const isOfficial = username === 'lumi_official' || badges.includes('OFFICIAL');
  const isPro = badges.includes('PRO VIBECODER') || badges.includes('TOP CONTRIBUTOR');

  if (!isOfficial && !isPro) return null;

  const iconSize = size === 'sm' ? 'w-3.5 h-3.5 text-[10px]' : size === 'md' ? 'w-4 h-4 text-xs' : 'w-5 h-5 text-sm';

  return (
    <span
      title={isOfficial ? 'Official GALX.AI Studio Engine' : 'Verified Pro Vibecoder'}
      className={`inline-flex items-center justify-center rounded-full font-bold shadow-md cursor-help transition-transform hover:scale-110 ${iconSize} ${
        isOfficial
          ? 'bg-amber-500 text-slate-950 shadow-amber-500/20'
          : 'bg-sky-500 text-slate-950 shadow-sky-500/20'
      }`}
    >
      ✓
    </span>
  );
}
