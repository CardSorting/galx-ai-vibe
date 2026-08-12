import React from 'react';
import { History, RotateCcw, Clock, Check, X, ShieldCheck, Sliders, Sparkles } from 'lucide-react';
import { sanitizeDisplayMessage } from './VoiceConversationAgent';

interface VersionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  turns: any[];
  onRestoreSnapshot: (index: number) => void;
}

export const VersionHistoryDrawer: React.FC<VersionHistoryDrawerProps> = ({
  isOpen,
  onClose,
  turns,
  onRestoreSnapshot,
}) => {
  if (!isOpen) return null;

  const userTurns = turns.filter((t) => t.sender === 'user' || t.sender === 'human');

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-end transition-opacity font-sans">
      <div className="w-full max-w-md bg-slate-950 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
              Pass Version History & BuildSpec Audit
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition text-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Timeline Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300 shadow">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <div>
                <span className="font-bold text-slate-200 block">Pass 1 (Base Seed)</span>
                <span className="text-[10px] text-slate-500">Initial compiled build spec brief</span>
              </div>
            </div>
            <button
              onClick={() => {
                onRestoreSnapshot(1);
                onClose();
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold transition shadow"
            >
              <RotateCcw className="w-3 h-3" />
              Restore
            </button>
          </div>

          {userTurns.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No additional evolution turns recorded yet. Speak or chat to evolve pass versions.
            </div>
          ) : (
            userTurns.map((turn, index) => {
              const passNum = index + 1;
              const timeDisplay = typeof turn.timestamp === 'number'
                ? new Date(turn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : (turn.timestamp || 'Just now');

              return (
                <div
                  key={turn.id || index}
                  className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 font-extrabold text-[10px]">
                      Pass {passNum} Checkpoint
                    </span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3 text-sky-400" />
                      {timeDisplay}
                    </span>
                  </div>

                  <p className="text-slate-200 font-medium line-clamp-2 leading-relaxed">
                    "{sanitizeDisplayMessage(turn.text)}"
                  </p>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                      <Sliders className="w-3 h-3 text-purple-400" />
                      <span>AST Spec Synced</span>
                    </span>

                    <button
                      onClick={() => {
                        onRestoreSnapshot(passNum);
                        onClose();
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-[11px] font-bold transition border border-slate-700"
                    >
                      <RotateCcw className="w-3 h-3 text-sky-400" />
                      Restore Pass {passNum}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
