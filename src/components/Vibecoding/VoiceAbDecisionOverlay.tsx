'use client';

import React, { useEffect, useState } from 'react';
import { DecisionOption, RecursiveBuildBrief } from '@/lib/lumi/auto-agency-engine';
import { AgencyVoiceAssistant } from './AgencyVoiceAssistant';
import Link from 'next/link';
import { Sparkles, ArrowRight, HelpCircle, Target, Rocket, FileText, ChevronDown, ChevronUp, Layers, CheckCircle2, Home } from 'lucide-react';

interface VoiceAbDecisionOverlayProps {
  question: string;
  options: [DecisionOption, DecisionOption, DecisionOption, DecisionOption];
  onSelectOption: (option: DecisionOption) => void;
  onLaunchNow: () => void;
  onBackToConversation?: () => void;
  userPrompt?: string;
  recursiveBrief?: RecursiveBuildBrief;
  turnNumber: number;
}

export const VoiceAbDecisionOverlay: React.FC<VoiceAbDecisionOverlayProps> = ({
  question,
  options,
  onSelectOption,
  onLaunchNow,
  onBackToConversation,
  userPrompt,
  recursiveBrief,
  turnNumber,
}) => {
  const [isBriefExpanded, setIsBriefExpanded] = useState(false);

  useEffect(() => {
    const spokenText = recursiveBrief?.spokenSummary || `${question}. Pick an option below to expand your build brief!`;
    AgencyVoiceAssistant.speak(spokenText);
  }, [question, recursiveBrief]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === 'a') onSelectOption(options[0]);
      if (key === 'b') onSelectOption(options[1]);
      if (key === 'c') onSelectOption(options[2]);
      if (key === 'd') onSelectOption(options[3]);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, onSelectOption]);

  const completeness = recursiveBrief?.completenessPercent || 25;
  const tokenCount = recursiveBrief?.tokenCount || 240;
  const collectedSpecs = recursiveBrief?.collectedSpecs || [];

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-50 flex items-center justify-center p-4 select-none font-sans overflow-y-auto">
      <div className="w-full max-w-3xl bg-slate-900 border-2 border-purple-500/40 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5 animate-fade-slide-up my-auto">
        {/* Top Living Build Brief Header */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/90 via-slate-950 to-sky-950/90 border border-purple-500/30 space-y-2 text-left shadow-lg">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-200 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                Discovery Pass {turnNumber}
              </span>

              <span className="text-xs font-extrabold text-slate-300">
                Spec Completeness: <strong className="text-purple-300">{completeness}%</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/20">
                📜 {tokenCount} Context Tokens
              </span>

              {onBackToConversation && (
                <button
                  type="button"
                  onClick={onBackToConversation}
                  className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition border border-slate-700"
                >
                  💬 Back to Agent
                </button>
              )}

              <button
                type="button"
                onClick={onLaunchNow}
                className="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1 transition shadow-lg"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>Launch App Now</span>
              </button>
            </div>
          </div>

          {/* Completeness Progress Bar */}
          <div className="w-full bg-slate-950 h-2 rounded-full border border-slate-800 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 via-sky-400 to-emerald-400 h-full transition-all duration-500"
              style={{ width: `${completeness}%` }}
            />
          </div>

          {/* Floating Collected Specs Badges */}
          {collectedSpecs.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Specs Added:</span>
              {collectedSpecs.map((spec, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-200 text-[10px] font-bold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  {spec.label}
                </span>
              ))}
            </div>
          )}

          {/* Expandable Living Brief Markdown Viewer */}
          {recursiveBrief?.livingMarkdown && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsBriefExpanded(!isBriefExpanded)}
                className="text-[11px] font-bold text-sky-300 hover:text-sky-100 flex items-center gap-1 transition"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{isBriefExpanded ? 'Hide Living Build Brief' : 'View Living Build Brief Markdown'}</span>
                {isBriefExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {isBriefExpanded && (
                <pre className="mt-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-y-auto overflow-x-hidden max-h-36 whitespace-pre-wrap break-words scrollbar-thin">
                  {recursiveBrief.livingMarkdown}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Current Probing Question */}
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center justify-center sm:justify-start gap-2">
            <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
            {question}
          </h2>
          <p className="text-xs text-slate-400 font-semibold">
            Tap any card below to expand your build brief context window:
          </p>
        </div>

        {/* 4 Dynamic Choice Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {options.map((opt, idx) => {
            const keys = ['A', 'B', 'C', 'D'];
            const keyLabel = keys[idx] || `${idx + 1}`;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectOption(opt)}
                className="p-4 rounded-2xl bg-slate-950/80 hover:bg-purple-950/60 border-2 border-slate-800 hover:border-purple-500 text-left transition-all duration-300 group space-y-2 shadow-xl hover:scale-[1.02] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-lg bg-purple-600 text-white font-black text-xs shadow">
                    {keyLabel}
                  </span>
                  <ArrowRight className="w-4 h-4 text-purple-300 group-hover:translate-x-1 transition-transform" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-black text-purple-100 text-xs sm:text-sm">{opt.label}</h3>
                  <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed font-medium">
                    {opt.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
