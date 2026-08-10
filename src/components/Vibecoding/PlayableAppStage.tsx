import React, { useState } from 'react';
import { HeroAppCanvas } from './HeroAppCanvas';
import { ShareableLocalHostHUD } from './ShareableLocalHostHUD';
import { QrShareModal } from './QrShareModal';
import { CardSelectionState } from '@/lib/lumi/card-sorting-engine';
import { PassProgressionBanner } from './PassProgressionBanner';
import { PassProgressionEngine, PassState } from '@/lib/lumi/pass-progression-engine';
import { DecisionOption } from '@/lib/lumi/auto-agency-engine';
import { Sparkles, Send, Loader2, QrCode, RefreshCw, ArrowRight, Zap, Trophy } from 'lucide-react';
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

  const passState: PassState = PassProgressionEngine.calculatePassState(passNumber);
  const topic = selections.concept?.title || 'Interactive App';
  const proposals = PassProgressionEngine.generateNextPassProposals(passNumber, topic);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpInput.trim() || isBuilding) return;
    onSendFollowUp(followUpInput);
    setFollowUpInput('');
  };

  const handleSelectProposal = (option: DecisionOption) => {
    onSendFollowUp(`Pass ${proposals.passNumber} Evolution: ${option.label} - ${option.description}`);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Pass Progression Banner */}
      <PassProgressionBanner passState={passState} />

      {/* Main Playable App Header */}
      <header className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-purple-500/20 to-sky-500/20 border border-purple-500/30 shadow">
            <Sparkles className="w-5 h-5 text-sky-400 animate-bounce" />
            <span className="font-extrabold text-sm text-slate-100">Pass {passNumber} Live App</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5">
            {selections.concept && (
              <span className="px-2.5 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-[11px] font-semibold text-slate-300">
                {selections.concept.title}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ShareableLocalHostHUD serverUrl={serverUrl} />

          <button
            onClick={() => setIsQrOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-purple-300 transition shadow"
            title="Play on iPhone / iPad"
          >
            <QrCode className="w-4 h-4 text-purple-400" />
            <span>Play on Phone</span>
          </button>

          <button
            onClick={onResetDiscovery}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-slate-300 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Start Fresh App</span>
          </button>
        </div>
      </header>

      {/* Main Full-Bleed Live App Canvas & Agent Next-Pass Proposals */}
      <div className="flex-1 overflow-hidden p-3 grid grid-cols-12 gap-3 relative">
        <div className="col-span-12 lg:col-span-8 h-full">
          <HeroAppCanvas
            serverUrl={serverUrl}
            onSelectTheme={onSelectTheme}
            activeThemeId={activeThemeId}
          />
        </div>

        {/* Agent Next-Pass Evolution Proposal Deck */}
        <div className="col-span-12 lg:col-span-4 h-full bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-2xl backdrop-blur-xl">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-black uppercase tracking-wider flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-yellow-400" /> Pass {proposals.passNumber} Next Evolution
              </span>
              <span className="text-[10px] text-sky-400 font-bold bg-sky-500/10 px-2 py-0.5 rounded-full border border-sky-500/20">
                +250 XP Reward
              </span>
            </div>

            <h3 className="text-sm font-extrabold text-slate-100 leading-snug">
              {proposals.question}
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Pick a proposal below to evolve your app into Pass {proposals.passNumber}:
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => handleSelectProposal(proposals.optionA)}
              disabled={isBuilding}
              className="w-full text-left p-3.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/40 hover:border-purple-300 transition group space-y-1 shadow disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-purple-100 text-xs flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-yellow-400" />
                  {proposals.optionA.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-purple-300 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-purple-200/90 leading-relaxed font-medium">
                {proposals.optionA.description}
              </p>
            </button>

            <button
              onClick={() => handleSelectProposal(proposals.optionB)}
              disabled={isBuilding}
              className="w-full text-left p-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 transition group space-y-1 shadow disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-100 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  {proposals.optionB.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                {proposals.optionB.description}
              </p>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-2 border-t border-slate-800">
            <input
              type="text"
              value={followUpInput}
              onChange={(e) => setFollowUpInput(e.target.value)}
              placeholder={`Or speak/type custom Pass ${proposals.passNumber} idea...`}
              disabled={isBuilding}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs font-medium focus:outline-none focus:border-purple-500 transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!followUpInput.trim() || isBuilding}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1 transition shadow"
            >
              {isBuilding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            </button>
          </form>
        </div>
      </div>

      <QrShareModal isOpen={isQrOpen} onClose={() => setIsQrOpen(false)} serverUrl={serverUrl} />
    </div>
  );
};
