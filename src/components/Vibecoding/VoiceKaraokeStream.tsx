'use client';

import React from 'react';

interface VoiceKaraokeStreamProps {
  text: string;
}

export const VoiceKaraokeStream: React.FC<VoiceKaraokeStreamProps> = ({ text }) => {
  if (!text) return null;

  const words = text.split(' ');

  return (
    <div className="flex flex-wrap gap-1.5 border-l-4 border-purple-500 pl-3 py-1 font-black text-base sm:text-lg italic">
      {words.map((word, idx) => {
        const isLatest = idx === words.length - 1;
        return (
          <span
            key={idx}
            className={`transition-all duration-200 ${
              isLatest
                ? 'bg-gradient-to-r from-sky-400 via-purple-300 to-pink-400 bg-clip-text text-transparent underline decoration-sky-400/50 underline-offset-4 animate-pulse'
                : 'text-slate-100'
            }`}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
