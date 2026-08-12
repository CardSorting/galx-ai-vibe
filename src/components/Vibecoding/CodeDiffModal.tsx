import React from 'react';
import { GitCompare, X, PlusCircle, FileCode } from 'lucide-react';

interface CodeDiffModalProps {
  isOpen: boolean;
  onClose: () => void;
  diffSummary: string[];
}

export const CodeDiffModal: React.FC<CodeDiffModalProps> = ({ isOpen, onClose, diffSummary }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
              Incremental Code Diff Summary
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Diff Content */}
        <div className="p-5 space-y-2 max-h-80 overflow-y-auto overflow-x-hidden font-mono text-xs scrollbar-thin">
          {diffSummary.length === 0 ? (
            <div className="text-center text-slate-500 py-6 text-xs">
              No code modifications detected in this turn.
            </div>
          ) : (
            diffSummary.map((diff, i) => (
              <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                <PlusCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed break-words whitespace-pre-wrap flex-1">{diff}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
