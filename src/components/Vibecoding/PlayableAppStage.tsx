import React, { useState } from 'react';
import { HeroAppCanvas } from './HeroAppCanvas';
import { ShareableLocalHostHUD } from './ShareableLocalHostHUD';
import { QrShareModal } from './QrShareModal';
import { CardSelectionState } from '@/lib/lumi/card-sorting-engine';
import { Sparkles, QrCode, RefreshCw, Send, Loader2 } from 'lucide-react';
import { ThemePreset } from './ThemePresetBar';

interface PlayableAppStageProps {
  serverUrl: string;
  selections: CardSelectionState['selections'];
  onResetDiscovery: () => void;
  onSendFollowUp: (prompt: string) => Promise<void>;
  isBuilding: boolean;
  onSelectTheme: (theme: ThemePreset) => void;
  activeThemeId?: string;
  passNumber: number;
}

export const PlayableAppStage: React.FC<PlayableAppStageProps> = ({
  serverUrl,
  selections,
  onResetDiscovery,
  onSendFollowUp,
  isBuilding,
  onSelectTheme,
  activeThemeId,
  passNumber = 1,
}) => {
  const [followUpInput, setFollowUpInput] = useState('');
  const [isQrOpen, setIsQrOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpInput.trim() || isBuilding) return;
    onSendFollowUp(followUpInput);
    setFollowUpInput('');
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Clean Top Header Navigation Bar */}
      <header className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 shrink-0 backdrop-blur-xl z-20">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-purple-500/20 via-sky-500/20 to-emerald-500/20 border border-purple-500/30 shadow">
            <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
            <span className="font-black text-sm text-slate-100">
              {selections.concept?.title || 'Live Application'}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-extrabold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Live Pass {passNumber}
            </span>
          </div>
        </div>

        {/* Center Quick Spoken / Typed Evolve Input */}
        <form onSubmit={handleSubmit} className="hidden lg:flex items-center gap-2 max-w-sm flex-1 mx-4">
          <input
            type="text"
            value={followUpInput}
            onChange={(e) => setFollowUpInput(e.target.value)}
            placeholder="Speak or type next app idea to evolve..."
            disabled={isBuilding}
            className="w-full px-3.5 py-1.5 rounded-full bg-slate-950 border border-slate-800 text-slate-100 text-xs font-medium focus:outline-none focus:border-purple-500 transition disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!followUpInput.trim() || isBuilding}
            className="px-3 py-1.5 rounded-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1 transition shadow"
          >
            {isBuilding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </form>

        {/* Right Header Navigation Controls */}
        <div className="flex items-center gap-2">
          <ShareableLocalHostHUD serverUrl={serverUrl} />

          <button
            onClick={() => setIsQrOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-purple-300 transition shadow"
            title="Play on Mobile Phone"
          >
            <QrCode className="w-4 h-4 text-purple-400" />
            <span className="hidden sm:inline">Play on Phone</span>
          </button>

          <button
            onClick={onResetDiscovery}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-slate-300 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Start Fresh App</span>
          </button>
        </div>
      </header>

      {/* 100% Clean Full-Bleed Live App Canvas (No Complex Sidebars or Overlays) */}
      <main className="flex-1 overflow-hidden p-2 relative">
        <HeroAppCanvas
          serverUrl={serverUrl}
          onSelectTheme={onSelectTheme}
          activeThemeId={activeThemeId}
        />
      </main>

      <QrShareModal isOpen={isQrOpen} onClose={() => setIsQrOpen(false)} serverUrl={serverUrl} />
    </div>
  );
};
