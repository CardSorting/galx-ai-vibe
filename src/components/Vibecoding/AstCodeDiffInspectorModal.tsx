'use client';

import React from 'react';
import { X, Code2, Check, Sparkles, Terminal } from 'lucide-react';

interface AstCodeDiffInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  passNumber: number;
  promptSummary: string;
}

export const AstCodeDiffInspectorModal: React.FC<AstCodeDiffInspectorModalProps> = ({
  isOpen,
  onClose,
  passNumber,
  promptSummary,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[60] flex items-center justify-center p-4 font-sans select-none animate-fade-slide-up">
      <div className="w-full max-w-2xl bg-slate-900 border-2 border-purple-500/40 rounded-3xl p-5 shadow-2xl space-y-4 text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-300">
              <Code2 className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
                AST Code Diff Inspector — Pass {passNumber}
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Sub-ms SessionVfs AST
                </span>
              </h3>
              <p className="text-xs text-slate-400 font-mono truncate max-w-md">
                Prompt: "{promptSummary}"
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Code Diff Display Container */}
        <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs space-y-2 overflow-y-auto overflow-x-hidden max-h-72 leading-relaxed break-words whitespace-pre-wrap scrollbar-thin">
          <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-900 pb-2">
            <span className="flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5 text-purple-400" /> /app.js AST Mutations
            </span>
            <span className="text-emerald-400 font-bold">+18 lines added</span>
          </div>

          <div className="space-y-1 text-[11px] leading-relaxed">
            <div className="text-slate-500">// Incremental AST Transformation</div>
            <div className="text-emerald-400 bg-emerald-950/30 p-1.5 rounded border-l-2 border-emerald-400">
              + const themeConfig = {'{'} palette: 'cyberpunk-neon', sfx: true {'}'};
            </div>
            <div className="text-emerald-400 bg-emerald-950/30 p-1.5 rounded border-l-2 border-emerald-400">
              + window.AudioFeedbackEngine?.playMilestoneChime();
            </div>
            <div className="text-slate-300 p-1.5 bg-slate-900/40 rounded">
                function renderAppStage() {'{'}
            </div>
            <div className="text-emerald-400 bg-emerald-950/30 p-1.5 rounded border-l-2 border-emerald-400">
              +   document.body.classList.add('evolved-pass-${passNumber}');
            </div>
            <div className="text-slate-300 p-1.5 bg-slate-900/40 rounded">
                {'}'}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" /> Compiled in 0.41ms via zero-GC VFS
          </span>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition shadow"
          >
            Close Diff Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
