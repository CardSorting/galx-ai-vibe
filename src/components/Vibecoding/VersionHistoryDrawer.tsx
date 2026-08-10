import React from 'react';
import { History, RotateCcw, Clock, Check, X, ShieldCheck } from 'lucide-react';
import { ChatTurn } from './VibecodingStudio';

interface VersionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  turns: ChatTurn[];
  onRestoreSnapshot: (index: number) => void;
}

export const VersionHistoryDrawer: React.FC<VersionHistoryDrawerProps> = ({
  isOpen,
  onClose,
  turns,
  onRestoreSnapshot,
}) => {
  if (!isOpen) return null;

  const userTurns = turns.filter((t) => t.sender === 'user');

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-end transition-opacity">
      <div className="w-full max-w-md bg-slate-950 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
              Snapshot Version History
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
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <div>
                <span className="font-semibold text-slate-200 block">Version 0 (Base Seed)</span>
                <span className="text-[10px] text-slate-500">Original project startup state</span>
              </div>
            </div>
            <button
              onClick={() => {
                onRestoreSnapshot(0);
                onClose();
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold transition shadow"
            >
              <RotateCcw className="w-3 h-3" />
              Restore
            </button>
          </div>

          {userTurns.length === 0 ? (
            <div className="p-6 text-center text-slate-500 text-xs">
              No prompt turns recorded yet. Build an app to see checkpoint versions.
            </div>
          ) : (
            userTurns.map((turn, index) => (
              <div
                key={turn.id}
                className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20 text-sky-300 font-semibold text-[10px]">
                    Version {index + 1}
                  </span>
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(turn.timestamp).toLocaleTimeString()}
                  </span>
                </div>

                <p className="text-slate-300 font-medium line-clamp-2 leading-relaxed">
                  "{turn.text}"
                </p>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => {
                      onRestoreSnapshot(index + 1);
                      onClose();
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-medium transition"
                  >
                    <RotateCcw className="w-3 h-3 text-sky-400" />
                    Restore Checkpoint
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
