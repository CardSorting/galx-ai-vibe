import React from 'react';
import { Sparkles, ShieldCheck, Smartphone, Eye, Sliders } from 'lucide-react';

interface DesignCoPilotBarProps {
  onApplyCoPilot: (suggestionPrompt: string) => void;
  disabled?: boolean;
}

export const DesignCoPilotBar: React.FC<DesignCoPilotBarProps> = ({ onApplyCoPilot, disabled }) => {
  const suggestions = [
    { label: '✨ Fix WCAG AA Contrast', prompt: 'Audit and update all text colors for WCAG AA 4.5:1 high contrast accessibility', icon: <Eye className="w-3 h-3 text-emerald-400" /> },
    { label: '📱 Enlarge Touch Targets', prompt: 'Expand all mobile touch button target areas to 44px minimum height', icon: <Smartphone className="w-3 h-3 text-sky-400" /> },
    { label: '🎨 Add Shimmer States', prompt: 'Add smooth shimmer loading skeleton states to cards and buttons', icon: <Sparkles className="w-3 h-3 text-pink-400" /> },
    { label: '🪟 Add Glassmorphism', prompt: 'Apply modern glassmorphism backdrop blur to card containers and top bar', icon: <Sliders className="w-3 h-3 text-purple-400" /> },
  ];

  return (
    <div className="design-copilot-bar flex items-center justify-between px-4 py-2 bg-purple-950/40 border-b border-purple-500/20 text-xs">
      <div className="flex items-center gap-1.5 font-semibold text-purple-300">
        <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
        <span>AI Design Co-Pilot:</span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {suggestions.map((s) => (
          <button
            key={s.label}
            onClick={() => onApplyCoPilot(s.prompt)}
            disabled={disabled}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-purple-900/30 hover:bg-purple-900/60 border border-purple-500/30 text-purple-200 text-[11px] font-medium transition shrink-0 disabled:opacity-50"
          >
            {s.icon}
            <span>{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
