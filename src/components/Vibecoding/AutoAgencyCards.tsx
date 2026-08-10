import React, { useEffect } from 'react';
import { GuidedSpecState, DecisionOption, Milestone } from '@/lib/lumi/auto-agency-engine';
import { MapPin, Eye, Zap, CheckCircle2, Clock, PlayCircle, Sparkles, ArrowRight, Star } from 'lucide-react';

interface AutoAgencyCardsProps {
  specState: GuidedSpecState;
  onSelectOption: (option: DecisionOption) => void;
}

export const AutoAgencyCards: React.FC<AutoAgencyCardsProps> = ({ specState, onSelectOption }) => {
  const { breadboard, milestones, activeProbingCard } = specState;
  const [optionA, optionB] = activeProbingCard.options;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'a' && optionA) {
        onSelectOption(optionA);
      } else if (e.key.toLowerCase() === 'b' && optionB) {
        onSelectOption(optionB);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [optionA, optionB, onSelectOption]);

  const friendlyMilestoneTitle = (m: Milestone) => {
    if (m.id === 1) return '🚀 Step 1: Drawing your app';
    if (m.id === 2) return '🎨 Step 2: Adding fun buttons';
    return '✨ Step 3: Adding sparkle magic';
  };

  return (
    <div className="auto-agency-cards space-y-3 font-sans">
      {/* 1. Storybook Step Progress Card */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-950/80 to-slate-900 border border-purple-500/30 space-y-2.5 shadow-lg">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-purple-200 tracking-wide flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
            Magic App Progress
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-bold">
            Building Phase
          </span>
        </div>

        <div className="space-y-1.5 pt-0.5">
          {milestones.map((m: Milestone) => (
            <div
              key={m.id}
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs"
            >
              <div className="flex items-center gap-2.5">
                {m.status === 'completed' ? (
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
                ) : m.status === 'in_progress' ? (
                  <PlayCircle className="w-4.5 h-4.5 text-purple-400 animate-bounce shrink-0" />
                ) : (
                  <Clock className="w-4.5 h-4.5 text-slate-500 shrink-0" />
                )}
                <span className={`font-semibold ${m.status === 'completed' ? 'text-slate-300 line-through' : m.status === 'in_progress' ? 'text-purple-200 font-bold' : 'text-slate-400'}`}>
                  {friendlyMilestoneTitle(m)}
                </span>
              </div>

              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                m.status === 'completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                m.status === 'in_progress' ? 'bg-purple-500/30 text-purple-200 border border-purple-400/40 animate-pulse' :
                'bg-slate-800 text-slate-500'
              }`}>
                {m.status === 'completed' ? 'DONE!' : m.status === 'in_progress' ? 'ACTIVE' : 'NEXT'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Visual Story Map */}
      <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 shadow">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <MapPin className="w-4 h-4 text-sky-400" />
          <span>What Your App Does</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
            <span className="font-bold text-sky-300 flex items-center gap-1 text-[11px]">
              <Eye className="w-3.5 h-3.5 text-sky-400" /> Things You Can Tap
            </span>
            <ul className="space-y-1 text-slate-300 pl-3 list-disc text-[11px]">
              {breadboard.affordances.map((aff: string, i: number) => (
                <li key={i}>{aff}</li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
            <span className="font-bold text-amber-300 flex items-center gap-1 text-[11px]">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Magic Things That Happen
            </span>
            <ul className="space-y-1 text-slate-300 pl-3 list-disc text-[11px]">
              {breadboard.wiring.map((w: string, i: number) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 3. Big 1-Tap Decision Buttons */}
      {optionA && optionB && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/80 to-slate-900 border-2 border-purple-500/40 space-y-3 shadow-2xl">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-slate-100 flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-400 animate-spin" />
              Pick What Happens Next!
            </h4>
            <span className="text-[10px] text-purple-300 font-bold bg-purple-900/60 px-2 py-0.5 rounded-full border border-purple-500/30">Tap A or B</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => onSelectOption(optionA)}
              className="p-3.5 rounded-xl bg-purple-900/60 hover:bg-purple-800/80 border-2 border-purple-500 hover:border-purple-300 text-left transition group space-y-1.5 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-purple-100 text-xs flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg bg-purple-500 text-white text-xs font-black shadow">A</span>
                  {optionA.label}
                </span>
                <ArrowRight className="w-4 h-4 text-purple-300 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-xs text-purple-200/90 leading-relaxed font-medium">
                {optionA.description}
              </p>
            </button>

            <button
              onClick={() => onSelectOption(optionB)}
              className="p-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-slate-700 hover:border-slate-500 text-left transition group space-y-1.5 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-100 text-xs flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg bg-slate-700 text-white text-xs font-black shadow">B</span>
                  {optionB.label}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {optionB.description}
              </p>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
