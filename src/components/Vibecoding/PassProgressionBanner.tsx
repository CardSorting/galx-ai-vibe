import React from 'react';
import { Trophy, Zap, Sparkles } from 'lucide-react';
import { PassState } from '@/lib/lumi/pass-progression-engine';

interface PassProgressionBannerProps {
  passState: PassState;
}

export const PassProgressionBanner: React.FC<PassProgressionBannerProps> = ({ passState }) => {
  const { passNumber, level, xp, xpToNextLevel } = passState;
  const percent = Math.min(100, (xp / xpToNextLevel) * 100);

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-purple-950/80 via-slate-900 to-sky-950/80 border-b border-purple-500/30 text-xs font-sans">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-200 font-extrabold shadow">
          <Trophy className="w-3.5 h-3.5 text-yellow-400" />
          <span>Pass {passNumber} Complete</span>
        </div>

        <div className="flex items-center gap-1.5 text-slate-300 font-bold">
          <Zap className="w-3.5 h-3.5 text-sky-400" />
          <span>Level {level} Builder</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-28 sm:w-36 bg-slate-950 h-2 rounded-full border border-slate-800 overflow-hidden">
          <div
            className="bg-gradient-to-r from-purple-500 to-sky-400 h-full transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="text-[10px] font-mono font-bold text-slate-400">
          {xp} / {xpToNextLevel} XP
        </span>
      </div>
    </div>
  );
};
