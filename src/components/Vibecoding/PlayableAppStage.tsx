import React, { useState } from 'react';
import { HeroAppCanvas } from './HeroAppCanvas';
import { QrShareModal } from './QrShareModal';
import { PreviewSnapshotExporter } from './PreviewSnapshotExporter';
import { CardSelectionState } from '@/lib/lumi/card-sorting-engine';
import { Sparkles, QrCode, RefreshCw, Send, Loader2, Camera } from 'lucide-react';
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

  const appTitle = selections.concept?.title || 'Live Application';

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Ultra-Sleek Single Top Header Bar */}
      <header className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 shrink-0 backdrop-blur-xl z-20">
        {/* Left App Badge */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-200 text-xs font-black shadow">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
            <span>{appTitle}</span>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Pass {passNumber}
          </span>
        </div>

        {/* Center Evolve Input Pill */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-md flex-1 mx-3">
          <input
            type="text"
            value={followUpInput}
            onChange={(e) => setFollowUpInput(e.target.value)}
            placeholder="Speak or type next app idea..."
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

        {/* Right Action Icons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => PreviewSnapshotExporter.capturePreviewFrame()}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-purple-300 transition"
            title="Take Photo of App"
          >
            <Camera className="w-4 h-4 text-purple-400" />
          </button>

          <button
            onClick={() => setIsQrOpen(true)}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-purple-300 transition"
            title="Play on Mobile Phone"
          >
            <QrCode className="w-4 h-4 text-sky-400" />
          </button>

          <button
            onClick={onResetDiscovery}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 transition"
            title="Start Fresh App"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 100% Full-Bleed Live App Main Stage */}
      <main className="flex-1 overflow-hidden p-2 relative">
        <HeroAppCanvas serverUrl={serverUrl} />
      </main>

      <QrShareModal isOpen={isQrOpen} onClose={() => setIsQrOpen(false)} serverUrl={serverUrl} />
    </div>
  );
};
