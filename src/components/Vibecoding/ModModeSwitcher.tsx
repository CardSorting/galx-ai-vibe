import React from 'react';
import { Bot, Palette, Code2, ShieldCheck } from 'lucide-react';

export type ExecMode = 'auto' | 'design' | 'dev';

interface ModModeSwitcherProps {
  mode: ExecMode;
  onModeChange: (mode: ExecMode) => void;
}

export const ModModeSwitcher: React.FC<ModModeSwitcherProps> = ({ mode, onModeChange }) => {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 shadow-inner">
        <button
          type="button"
          onClick={() => onModeChange('auto')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
            mode === 'auto'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="AUTO Agency Mode: Zero-syntax AI agency with 1-click decision chips for non-developers"
        >
          <Bot className="w-3.5 h-3.5 text-purple-400" />
          <span>AUTO Agency</span>
          <span className="px-1.5 py-0.2 rounded bg-purple-500/30 text-purple-200 text-[9px] font-bold">
            DEFAULT
          </span>
        </button>

        <button
          type="button"
          onClick={() => onModeChange('design')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
            mode === 'design'
              ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Studio Design Mode: Studio-grade UI layout & typography steering"
        >
          <Palette className="w-3.5 h-3.5 text-pink-400" />
          <span>Studio Design</span>
        </button>

        <button
          type="button"
          onClick={() => onModeChange('dev')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
            mode === 'dev'
              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Developer Mode: Direct code execution & console telemetry"
        >
          <Code2 className="w-3.5 h-3.5 text-sky-400" />
          <span>Developer</span>
        </button>
      </div>

      {mode === 'auto' && (
        <span className="text-[11px] text-purple-400 font-medium flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Zero-Syntax Shielding Active
        </span>
      )}
    </div>
  );
};
