import React from 'react';
import { Bot, Palette, Zap, ShieldCheck } from 'lucide-react';

export type SwarmPersona = 'auto' | 'designer' | 'performance' | 'security';

interface SwarmPersonaSelectorProps {
  persona: SwarmPersona;
  onPersonaChange: (persona: SwarmPersona) => void;
}

export const SwarmPersonaSelector: React.FC<SwarmPersonaSelectorProps> = ({ persona, onPersonaChange }) => {
  return (
    <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-sans">
      <button
        type="button"
        onClick={() => onPersonaChange('auto')}
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition ${
          persona === 'auto'
            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            : 'text-slate-400 hover:text-slate-200'
        }`}
        title="AUTO Agency Swarm: Balanced full-stack execution"
      >
        <Bot className="w-3 h-3 text-purple-400" />
        <span>AUTO Swarm</span>
      </button>

      <button
        type="button"
        onClick={() => onPersonaChange('designer')}
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition ${
          persona === 'designer'
            ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
            : 'text-slate-400 hover:text-slate-200'
        }`}
        title="Creative Designer: Visual wow-factor, glassmorphic blurs, gradients"
      >
        <Palette className="w-3 h-3 text-pink-400" />
        <span>Designer</span>
      </button>

      <button
        type="button"
        onClick={() => onPersonaChange('performance')}
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition ${
          persona === 'performance'
            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
            : 'text-slate-400 hover:text-slate-200'
        }`}
        title="Performance Engineer: 60FPS canvas physics, zero GC memory slabs"
      >
        <Zap className="w-3 h-3 text-sky-400" />
        <span>Performance</span>
      </button>

      <button
        type="button"
        onClick={() => onPersonaChange('security')}
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition ${
          persona === 'security'
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            : 'text-slate-400 hover:text-slate-200'
        }`}
        title="Security & Armor: WCAG AA accessibility, input sanitization"
      >
        <ShieldCheck className="w-3 h-3 text-emerald-400" />
        <span>Security</span>
      </button>
    </div>
  );
};
