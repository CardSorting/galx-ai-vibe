import React from 'react';
import { Sparkles, Music, Palette, Smile, Star, Gift } from 'lucide-react';

interface VibeEnhancerMatrixProps {
  onApplyVibe: (vibePrompt: string) => void;
  disabled?: boolean;
}

export const VibeEnhancerMatrix: React.FC<VibeEnhancerMatrixProps> = ({ onApplyVibe, disabled }) => {
  const vibes = [
    { label: '🎈 Party Balloons', prompt: 'Add floating colorful party balloons with pop animation', icon: <Gift className="w-3.5 h-3.5 text-pink-400" /> },
    { label: '🎨 Rainbow Theme', prompt: 'Paint the app with bright rainbow gradient colors and glowing cards', icon: <Palette className="w-3.5 h-3.5 text-purple-400" /> },
    { label: '🐶 Cute Pet Helper', prompt: 'Add a cute animated pet buddy that cheers when you tap buttons', icon: <Smile className="w-3.5 h-3.5 text-amber-400" /> },
    { label: '🔊 Happy Sound SFX', prompt: 'Add fun happy chime sound effects whenever buttons are tapped', icon: <Music className="w-3.5 h-3.5 text-sky-400" /> },
    { label: '⭐ Star Reward Points', prompt: 'Add a star counter that gives you shiny gold stars when you click', icon: <Star className="w-3.5 h-3.5 text-yellow-400" /> },
  ];

  return (
    <div className="vibe-enhancer-matrix flex items-center justify-between px-3 py-2 bg-slate-950/90 border-t border-slate-800 text-xs font-sans">
      <div className="flex items-center gap-1.5 font-bold text-slate-300 shrink-0">
        <Sparkles className="w-4 h-4 text-pink-400 animate-bounce" />
        <span className="text-xs">Fun Ideas:</span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
        {vibes.map((v) => (
          <button
            key={v.label}
            onClick={() => onApplyVibe(v.prompt)}
            disabled={disabled}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-pink-500/50 text-slate-200 text-xs font-medium transition shrink-0 disabled:opacity-50 shadow-sm"
          >
            {v.icon}
            <span>{v.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
