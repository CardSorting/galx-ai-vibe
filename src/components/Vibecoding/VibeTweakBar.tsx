import React from 'react';
import { Moon, Palette, Zap, Volume2, Image, BarChart3, Sparkles } from 'lucide-react';

interface VibeTweakBarProps {
  onApplyTweak: (tweakPrompt: string) => void;
  disabled?: boolean;
}

export const VibeTweakBar: React.FC<VibeTweakBarProps> = ({ onApplyTweak, disabled }) => {
  const tweaks = [
    { label: '🌙 Dark Mode', prompt: 'Apply a sleek dark mode theme with glowing accent borders', icon: <Moon className="w-3 h-3 text-purple-400" /> },
    { label: '🎨 Shift Colors', prompt: 'Shift color palette to vibrant futuristic neon blue and purple', icon: <Palette className="w-3 h-3 text-pink-400" /> },
    { label: '⚡ Speed Boost', prompt: 'Increase animation speed and add smooth physics transitions', icon: <Zap className="w-3 h-3 text-sky-400" /> },
    { label: '🔊 Add Sound', prompt: 'Add interactive audio sound effects to buttons and canvas clicks', icon: <Volume2 className="w-3 h-3 text-amber-400" /> },
    { label: '🖼️ Render Logo', prompt: 'Generate a new high resolution AI logo asset and set it in the header', icon: <Image className="w-3 h-3 text-emerald-400" /> },
    { label: '📊 Add Charts', prompt: 'Add an interactive stats summary chart card to the app dashboard', icon: <BarChart3 className="w-3 h-3 text-indigo-400" /> },
  ];

  return (
    <div className="vibe-tweak-bar space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 px-1">
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-sky-400" />
          One-Click Vibe Tweaks
        </span>
        <span className="text-[10px] text-slate-500 font-normal">Instant AI Enhancements</span>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {tweaks.map((tweak) => (
          <button
            key={tweak.label}
            onClick={() => onApplyTweak(tweak.prompt)}
            disabled={disabled}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 text-slate-300 text-[11px] font-medium transition shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {tweak.icon}
            <span>{tweak.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
