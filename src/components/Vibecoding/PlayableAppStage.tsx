import React, { useState } from 'react';
import { HeroAppCanvas } from './HeroAppCanvas';
import { QrShareModal } from './QrShareModal';
import { FloatingAgentBubbleWidget } from './FloatingAgentBubbleWidget';
import { BuildingTransitionOverlay } from './BuildingTransitionOverlay';
import { CardSelectionState } from '@/lib/lumi/card-sorting-engine';
import { DynamicBuildSpec } from '@/lib/buildspec';
import Link from 'next/link';
import { Sparkles, QrCode, RefreshCw, Home } from 'lucide-react';

interface PlayableAppStageProps {
  serverUrl: string;
  selections: CardSelectionState['selections'];
  buildSpec?: DynamicBuildSpec;
  sessionMessages?: any[];
  onBuildSpecChange?: (spec: DynamicBuildSpec) => void;
  onMessagesChange?: (messages: any[]) => void;
  onResetDiscovery: () => void;
  onSendFollowUp: (prompt: string, updatedSpec?: DynamicBuildSpec, updatedMessages?: any[]) => Promise<void>;
  isBuilding: boolean;
  passNumber: number;
}

export const PlayableAppStage: React.FC<PlayableAppStageProps> = ({
  serverUrl,
  selections,
  buildSpec,
  sessionMessages,
  onBuildSpecChange,
  onMessagesChange,
  onResetDiscovery,
  onSendFollowUp,
  isBuilding,
  passNumber = 1,
}) => {
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [showOverlay, setShowOverlay] = useState(isBuilding);

  React.useEffect(() => {
    if (isBuilding) {
      setShowOverlay(true);
    }
  }, [isBuilding]);

  const appTitle = selections.concept?.title || buildSpec?.inferredContext.primaryConcept || 'Live Application';

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans relative">
      {/* High-Tech Building Transition Screen */}
      {showOverlay && (
        <BuildingTransitionOverlay
          prompt={selections.concept?.title || buildSpec?.inferredContext.primaryConcept || 'Custom Application'}
          isBuilding={isBuilding || showOverlay}
          onComplete={() => setShowOverlay(false)}
        />
      )}

      {/* Sleek Minimalist Top Header Navigation */}
      <header className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 shrink-0 backdrop-blur-xl z-20">
        {/* Left App Identity */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-200 text-xs font-black shadow">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
            <span className="capitalize">{appTitle}</span>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Live Pass {passNumber}
          </span>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsQrOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-sky-300 transition shadow"
            title="Play on Mobile Phone"
          >
            <QrCode className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline">Play on Phone</span>
          </button>

          <button
            onClick={onResetDiscovery}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-slate-300 transition"
            title="Start Fresh App"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Start Fresh</span>
          </button>
        </div>
      </header>

      {/* 100% Full-Bleed Live App Main Stage */}
      <main className="flex-1 overflow-hidden p-2 relative">
        <HeroAppCanvas serverUrl={serverUrl} />
      </main>

      {/* Bottom-Right Floating AI Agent Bubble Chat Widget */}
      <FloatingAgentBubbleWidget
        buildSpec={buildSpec}
        sessionMessages={sessionMessages}
        onBuildSpecChange={onBuildSpecChange}
        onMessagesChange={onMessagesChange}
        onSendFollowUp={onSendFollowUp}
        isBuilding={isBuilding}
        passNumber={passNumber}
      />

      <QrShareModal isOpen={isQrOpen} onClose={() => setIsQrOpen(false)} serverUrl={serverUrl} />
    </div>
  );
};
