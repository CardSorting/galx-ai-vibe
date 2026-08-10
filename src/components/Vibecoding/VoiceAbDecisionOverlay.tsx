'use client';

import React, { useEffect } from 'react';
import { DecisionOption } from '@/lib/lumi/auto-agency-engine';
import { AgencyVoiceAssistant } from './AgencyVoiceAssistant';
import { Sparkles, ArrowRight, HelpCircle, Target, MessageSquareQuote } from 'lucide-react';

interface VoiceAbDecisionOverlayProps {
  question: string;
  optionA: DecisionOption;
  optionB: DecisionOption;
  onSelectOption: (option: DecisionOption) => void;
  userPrompt?: string;
}

export const VoiceAbDecisionOverlay: React.FC<VoiceAbDecisionOverlayProps> = ({
  question,
  optionA,
  optionB,
  onSelectOption,
  userPrompt,
}) => {
  useEffect(() => {
    AgencyVoiceAssistant.speak(`${question}. Option A: ${optionA.description}. Or Option B: ${optionB.description}`);
  }, [question, optionA, optionB]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'a') {
        onSelectOption(optionA);
      } else if (e.key.toLowerCase() === 'b') {
        onSelectOption(optionB);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [optionA, optionB, onSelectOption]);

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-50 flex items-center justify-center p-4 select-none font-sans">
      <div className="w-full max-w-2xl bg-slate-900 border-2 border-purple-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 animate-fade-slide-up">
        {/* Goal & Guidance Header Card */}
        {userPrompt && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/90 via-slate-950 to-sky-950/90 border border-purple-500/30 space-y-1 text-left shadow-lg">
            <div className="flex items-center gap-1.5 text-xs font-black text-sky-400 uppercase tracking-wider">
              <Target className="w-4 h-4 text-sky-400" />
              <span>Your Spoken App Goal:</span>
            </div>
            <p className="text-sm sm:text-base font-black text-slate-100 italic">
              "{userPrompt}"
            </p>
          </div>
        )}

        {/* Question Header */}
        <div className="space-y-1.5 text-center sm:text-left">
          <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
            AI Follow-Up Clarification
          </span>

          <h2 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center justify-center sm:justify-start gap-2 pt-1">
            <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
            {question}
          </h2>
          <p className="text-xs text-slate-400 font-semibold">
            Tap a card or press shortcut keys [A] / [B] to make your choice:
          </p>
        </div>

        {/* 2 Big A/B Decision Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onSelectOption(optionA)}
            className="p-5 rounded-2xl bg-purple-950/60 hover:bg-purple-900/80 border-2 border-purple-500 hover:border-purple-300 text-left transition-all duration-300 group space-y-3 shadow-xl hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-purple-500 text-white font-black text-xs shadow">
                A
              </span>
              <ArrowRight className="w-5 h-5 text-purple-300 group-hover:translate-x-1.5 transition-transform" />
            </div>

            <div className="space-y-1">
              <h3 className="font-black text-purple-100 text-sm">{optionA.label}</h3>
              <p className="text-xs text-purple-200/90 leading-relaxed font-medium">
                {optionA.description}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectOption(optionB)}
            className="p-5 rounded-2xl bg-slate-950/90 hover:bg-slate-900 border-2 border-slate-700 hover:border-slate-500 text-left transition-all duration-300 group space-y-3 shadow-xl hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-slate-700 text-white font-black text-xs shadow">
                B
              </span>
              <ArrowRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1.5 transition-transform" />
            </div>

            <div className="space-y-1">
              <h3 className="font-black text-slate-100 text-sm">{optionB.label}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {optionB.description}
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
