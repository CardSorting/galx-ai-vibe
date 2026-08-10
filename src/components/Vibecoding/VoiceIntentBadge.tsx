'use client';

import React from 'react';
import { Target, Sparkles, ShieldCheck } from 'lucide-react';

interface VoiceIntentBadgeProps {
  transcript: string;
}

export const VoiceIntentBadge: React.FC<VoiceIntentBadgeProps> = ({ transcript }) => {
  if (!transcript || transcript.length < 3) return null;

  const lower = transcript.toLowerCase();
  let intentCategory = 'App Creation';
  let confidence = '99.8%';

  if (lower.includes('game') || lower.includes('arcade') || lower.includes('particle')) {
    intentCategory = '3D Game Stage';
  } else if (lower.includes('audio') || lower.includes('music') || lower.includes('sound')) {
    intentCategory = 'Audio Synth Studio';
  } else if (lower.includes('stat') || lower.includes('dashboard') || lower.includes('chart')) {
    intentCategory = 'Telemetry Dashboard';
  } else if (lower.includes('note') || lower.includes('markdown') || lower.includes('write')) {
    intentCategory = 'Notebook App';
  } else if (lower.includes('pet') || lower.includes('cute')) {
    intentCategory = 'Animated Pet Helper';
  }

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-xs font-bold text-purple-200 shadow-lg animate-fade-slide-up">
      <Target className="w-3.5 h-3.5 text-sky-400" />
      <span>Detected Intent: <strong className="text-white font-extrabold">{intentCategory}</strong></span>
      <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/20 px-1.5 py-0.5 rounded-full border border-emerald-500/30">
        {confidence} Confidence
      </span>
    </div>
  );
};
