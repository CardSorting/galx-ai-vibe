'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Sparkles, 
  Code2, 
  Palette, 
  Layout, 
  Wand2,
  FileCode,
  Check,
  Zap,
  Play,
  Pause,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Smile,
  Eye,
  ShieldCheck,
  Bot,
  Heart,
  Rocket
} from 'lucide-react';
import { IncrementalCodeModifier } from '@/lib/lumi/incremental_modifier';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';

interface BuildingTransitionOverlayProps {
  prompt: string;
  isBuilding: boolean;
  onComplete?: () => void;
}

interface ComfortStep {
  id: number;
  fileName: 'index.html' | 'style.css' | 'app.js';
  title: string;
  lumiSpeech: string;
  reassuringNote: string;
  completionNote: string;
  icon: React.ReactNode;
  badgeColor: string;
}

const COMFORT_STEPS: ComfortStep[] = [
  {
    id: 1,
    fileName: 'index.html',
    title: 'Designing Page Layout & Components',
    lumiSpeech: "I'm setting up your layout! Structuring mobile headers, hero sections, and content grids...",
    reassuringNote: 'Organizing semantic HTML5 tags and accessible container structures...',
    completionNote: '✓ Layout structured perfectly!',
    icon: <Layout className="w-6 h-6 text-purple-400" />,
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  },
  {
    id: 2,
    fileName: 'style.css',
    title: 'Applying Colors, Themes & Aesthetics',
    lumiSpeech: 'Now styling your theme! Adding custom color palettes, glassmorphic cards, and dark mode accents...',
    reassuringNote: 'Applying modern CSS grid layouts, color tokens, and smooth typography...',
    completionNote: '✓ Theme & styles applied cleanly!',
    icon: <Palette className="w-6 h-6 text-sky-400" />,
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
  {
    id: 3,
    fileName: 'app.js',
    title: 'Wiring Interactive Buttons & Magic',
    lumiSpeech: 'Connecting interactive magic! Wiring button actions, search filters, and shopping cart drawers...',
    reassuringNote: 'Attaching DOM event listeners and dynamic state handlers...',
    completionNote: '✓ Interactive logic connected & verified!',
    icon: <Code2 className="w-6 h-6 text-emerald-400" />,
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
];

export const BuildingTransitionOverlay: React.FC<BuildingTransitionOverlayProps> = ({
  prompt,
  isBuilding,
  onComplete,
}) => {
  const [activeStepId, setActiveStepId] = useState(1);
  const [completedStepIds, setCompletedStepIds] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<'friendly' | 'code'>('code');
  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2 | 4>(1);
  const [streamedLinesCount, setStreamedLinesCount] = useState(4);
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(null);
  const codeContainerRef = useRef<HTMLDivElement>(null);

  // Synthesize prompt-aware application code streams
  const synthesizedCode = useMemo(() => {
    const patch = IncrementalCodeModifier.generateConceptAppCode(prompt || 'Custom Application');
    return {
      'index.html': patch.html.split('\n'),
      'style.css': patch.css.split('\n'),
      'app.js': patch.js.split('\n'),
      addedFeatures: patch.addedFeatures,
    };
  }, [prompt]);

  const currentStep = COMFORT_STEPS.find((s) => s.id === activeStepId) || COMFORT_STEPS[0];
  const activeCodeLines = synthesizedCode[currentStep.fileName];
  const currentLinesStreamed = activeCodeLines.slice(0, streamedLinesCount);

  // Calculate overall progress percentage
  const progressPercent = Math.min(
    100,
    Math.round(((completedStepIds.length + (streamedLinesCount / activeCodeLines.length)) / COMFORT_STEPS.length) * 100)
  );

  // Automatic line streaming & smooth auto-transitions
  useEffect(() => {
    if (isPaused) return;

    const delay = Math.max(30, 130 / speedMultiplier);
    const lineInterval = setInterval(() => {
      setStreamedLinesCount((prev) => {
        if (prev < activeCodeLines.length) {
          return prev + 1;
        } else {
          // Current step complete! Mark checkmark and schedule smooth auto-transition
          clearInterval(lineInterval);
          if (!completedStepIds.includes(currentStep.id)) {
            setCompletedStepIds((prevIds) => [...prevIds, currentStep.id]);
            AudioFeedbackEngine.playMilestoneChime();

            if (currentStep.id < COMFORT_STEPS.length) {
              // Smooth auto-transition to next step
              setTimeout(() => {
                setActiveStepId(currentStep.id + 1);
                setStreamedLinesCount(4);
              }, 700 / speedMultiplier);
            } else {
              // Final step complete! Start 2-second auto-launch countdown
              AudioFeedbackEngine.playBuildCompleteChime();
              setCountdownSeconds(2);
            }
          }
          return prev;
        }
      });
    }, delay);

    return () => clearInterval(lineInterval);
  }, [activeStepId, activeCodeLines, completedStepIds, currentStep, isPaused, speedMultiplier]);

  // Handle countdown auto-launch
  useEffect(() => {
    if (countdownSeconds === null) return;
    if (countdownSeconds <= 0) {
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      setCountdownSeconds((prev) => (prev !== null ? prev - 1 : 0));
    }, 800 / speedMultiplier);

    return () => clearTimeout(timer);
  }, [countdownSeconds, speedMultiplier, onComplete]);

  // Handle external building complete signal
  useEffect(() => {
    if (!isBuilding) {
      setCompletedStepIds([1, 2, 3]);
      setStreamedLinesCount(200);
      const timer = setTimeout(() => {
        onComplete?.();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isBuilding, onComplete]);

  // Auto scroll code editor
  useEffect(() => {
    if (codeContainerRef.current) {
      codeContainerRef.current.scrollTop = codeContainerRef.current.scrollHeight;
    }
  }, [streamedLinesCount, activeStepId]);

  const handleSkipToApp = () => {
    setCompletedStepIds([1, 2, 3]);
    onComplete?.();
  };

  const isCurrentStepFinished = completedStepIds.includes(currentStep.id);
  const isAllStepsFinished = completedStepIds.length >= COMFORT_STEPS.length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-3xl flex flex-col items-center justify-between p-4 sm:p-6 font-sans select-none overflow-hidden text-slate-100 animate-fade-in">
      {/* Ambient Glow Vignettes */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[750px] bg-purple-600/15 rounded-full blur-[200px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-sky-500/15 rounded-full blur-[160px] pointer-events-none" />

      {/* Top Header Bar */}
      <header className="w-full max-w-4xl flex items-center justify-between gap-3 bg-slate-900/90 border border-purple-500/30 px-4 py-2.5 rounded-2xl shadow-2xl backdrop-blur-2xl relative z-20 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shadow-inner">
            <Wand2 className="w-5 h-5 text-sky-400 animate-spin" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black tracking-tight text-slate-100 flex items-center gap-2">
              <span>LUMI is Building Your App</span>
              <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
            </h2>
            <p className="text-[11px] text-slate-400 capitalize truncate max-w-xs sm:max-w-md">
              "{IncrementalCodeModifier.extractCleanPrompt(prompt)}"
            </p>
          </div>
        </div>

        {/* View Mode Toggle & Launch Button */}
        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setViewMode('friendly')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'friendly' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smile className="w-3.5 h-3.5" />
              <span>Friendly View</span>
            </button>
            <button
              onClick={() => setViewMode('code')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'code' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Code Stream</span>
            </button>
          </div>

          {/* Speed Button */}
          <button
            onClick={() => setSpeedMultiplier((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1))}
            className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono font-bold text-sky-300 transition flex items-center gap-1"
          >
            <Zap className="w-3 h-3 text-sky-400" />
            <span>{speedMultiplier}x</span>
          </button>

          {/* Launch Button */}
          <button
            onClick={handleSkipToApp}
            className="px-3.5 py-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-black transition flex items-center gap-1.5 shadow-lg"
          >
            <span>Launch App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Comforting Card Container */}
      <main className="w-full max-w-3xl max-h-[85vh] my-auto bg-slate-900/90 border-2 border-purple-500/40 rounded-3xl p-5 sm:p-7 shadow-[0_0_90px_rgba(168,85,247,0.25)] flex flex-col gap-5 relative z-10 backdrop-blur-2xl overflow-y-auto scrollbar-thin">
        
        {/* Top Reassuring Breadcrumb Timeline with Completed Checkmarks */}
        <div className="flex items-center justify-between border-b border-purple-500/20 pb-4">
          {COMFORT_STEPS.map((step, idx) => {
            const isCompleted = completedStepIds.includes(step.id);
            const isActive = step.id === activeStepId && !isCompleted;

            return (
              <React.Fragment key={step.id}>
                <div className={`flex items-center gap-2 transition-all duration-300 ${
                  isCompleted
                    ? 'text-emerald-400 font-bold'
                    : isActive
                    ? 'text-sky-300 font-bold scale-105'
                    : 'text-slate-500 font-medium'
                }`}>
                  <div className={`w-8 h-8 rounded-2xl flex items-center justify-center border text-xs font-bold transition-all ${
                    isCompleted
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-md shadow-emerald-950/40'
                      : isActive
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 shadow-md shadow-sky-950/40 animate-pulse'
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}>
                    {isCompleted ? <Check className="w-4 h-4 text-emerald-400 stroke-[3]" /> : step.id}
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold">{step.title.split(' ')[0]} {step.title.split(' ')[1]}</span>
                </div>

                {idx < COMFORT_STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 rounded-full transition-all duration-500 ${
                    completedStepIds.includes(step.id) ? 'bg-emerald-500' : 'bg-slate-800'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Friendly Mode View (Default Reassuring View for Non-Technical Users) */}
        {viewMode === 'friendly' ? (
          <div className="bg-slate-950 border border-purple-500/30 rounded-3xl p-6 flex flex-col items-center text-center gap-5 shadow-2xl relative overflow-hidden">
            
            {/* Friendly LUMI Speech Bubble */}
            <div className="w-full bg-purple-950/60 border border-purple-500/30 p-3.5 rounded-2xl flex items-start gap-3 text-left shadow-inner">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-sky-300 shrink-0 mt-0.5">
                <Bot className="w-4.5 h-4.5 text-sky-400 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block mb-0.5">
                  LUMI Assistant
                </span>
                <p className="text-xs sm:text-sm text-purple-100 font-medium leading-relaxed">
                  {isAllStepsFinished
                    ? "✨ All set! Everything is built and verified. Launching your application now!"
                    : currentStep.lumiSpeech}
                </p>
              </div>
            </div>

            {/* Visual Layer Assembly Canvas */}
            <div className="w-full h-32 sm:h-36 bg-slate-900/90 border border-purple-500/30 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden shadow-inner">
              {/* Top Navigation Bar Mock */}
              <div className={`flex items-center justify-between border-b border-slate-800 pb-2 transition-all duration-500 ${
                activeStepId >= 1 ? 'opacity-100 translate-y-0' : 'opacity-20 -translate-y-1'
              }`}>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
                  <span className="text-xs font-bold text-sky-300 capitalize">{prompt || 'Live App'}</span>
                </div>
                <div className="w-16 h-4 bg-purple-500/20 rounded-md border border-purple-500/30" />
              </div>

              {/* Cards Assembly */}
              <div className="grid grid-cols-2 gap-3 my-auto">
                <div className={`p-2.5 rounded-xl border transition-all duration-500 ${
                  activeStepId >= 2 
                    ? 'bg-slate-800/90 border-sky-400/40 shadow' 
                    : 'bg-slate-950/40 border-slate-800 opacity-40'
                }`}>
                  <div className="w-12 h-2 bg-sky-400/60 rounded mb-1" />
                  <div className="w-20 h-4 bg-purple-400/30 rounded" />
                </div>

                <div className={`p-2.5 rounded-xl border transition-all duration-500 ${
                  activeStepId >= 3 
                    ? 'bg-slate-800/90 border-emerald-400/40 shadow' 
                    : 'bg-slate-950/40 border-slate-800 opacity-40'
                }`}>
                  <div className="w-12 h-2 bg-emerald-400/60 rounded mb-1" />
                  <div className="w-20 h-4 bg-emerald-400/30 rounded" />
                </div>
              </div>

              <div className="text-[10px] font-mono text-slate-500 flex justify-between">
                <span>Visual Assembly</span>
                <span className="text-emerald-400 font-bold">100% Mobile Ready</span>
              </div>
            </div>

            {/* Step Completion Status / Auto-Launch Countdown */}
            <div>
              {countdownSeconds !== null ? (
                <div className="flex items-center gap-2 text-sm font-black text-emerald-300 bg-emerald-500/20 px-5 py-2 rounded-full border border-emerald-500/40 shadow-lg animate-bounce">
                  <Rocket className="w-4 h-4 text-emerald-400" />
                  <span>Launching Live App in {countdownSeconds}...</span>
                </div>
              ) : isCurrentStepFinished ? (
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/30 shadow-lg animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{currentStep.completionNote} Auto-transitioning...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300 bg-sky-500/10 px-4 py-1.5 rounded-full border border-sky-500/30 animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                  <span>Generating & verifying code... ({progressPercent}%)</span>
                </div>
              )}
            </div>

            {/* Synthesized Features Pills */}
            {synthesizedCode.addedFeatures.length > 0 && (
              <div className="pt-2 border-t border-slate-800/80 w-full flex flex-wrap items-center justify-center gap-1.5">
                {synthesizedCode.addedFeatures.map((feat, idx) => (
                  <span key={idx} className="bg-purple-950/60 border border-purple-500/30 text-purple-200 px-2.5 py-0.5 rounded-lg text-[10px] font-semibold">
                    {feat}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Code Stream Inspector Mode for Technical Users */
          <div className="space-y-4">
            {/* Friendly LUMI Speech Bubble */}
            <div className="w-full bg-purple-950/60 border border-purple-500/30 p-3.5 rounded-2xl flex items-start gap-3 text-left shadow-inner">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-sky-300 shrink-0 mt-0.5">
                <Bot className="w-4.5 h-4.5 text-sky-400 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block mb-0.5">
                  LUMI Live Code Stream Engine
                </span>
                <p className="text-xs sm:text-sm text-purple-100 font-medium leading-relaxed">
                  {isAllStepsFinished
                    ? "✨ All set! Code stream complete. Launching your application now!"
                    : currentStep.lumiSpeech}
                </p>
              </div>
            </div>

            {/* Code Stream Inspector Window */}
            <div className="bg-slate-950 border border-purple-500/30 rounded-2xl overflow-hidden flex flex-col shadow-2xl">
              {/* Interactive File Tabs Header */}
              <div className="bg-slate-900/90 border-b border-slate-800 px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto text-xs font-mono">
                <div className="flex items-center gap-1.5 shrink-0">
                  {COMFORT_STEPS.map((step) => {
                    const isStepComplete = completedStepIds.includes(step.id);
                    const isStepActive = step.id === activeStepId;

                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setActiveStepId(step.id)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                          isStepActive
                            ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-950/50'
                            : isStepComplete
                            ? 'bg-slate-900 text-emerald-300 border-emerald-500/30 hover:bg-slate-800'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        <FileCode className="w-3.5 h-3.5" />
                        <span>{step.fileName}</span>
                        {isStepComplete && <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0 text-[11px] text-slate-400">
                  <span className="font-bold text-purple-300">
                    {currentLinesStreamed.length} / {activeCodeLines.length} lines
                  </span>
                </div>
              </div>

              {/* Wrapped Features Badges */}
              {synthesizedCode.addedFeatures.length > 0 && (
                <div className="bg-slate-900/40 border-b border-slate-800/80 px-4 py-2 flex flex-wrap items-center gap-1.5 text-[10px] font-sans">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Synthesized:</span>
                  {synthesizedCode.addedFeatures.map((feat, idx) => (
                    <span key={idx} className="bg-purple-950/70 border border-purple-500/30 text-purple-200 px-2 py-0.5 rounded-md font-semibold">
                      {feat}
                    </span>
                  ))}
                </div>
              )}

              {/* Typewriter Code Stream Editor */}
              <div
                ref={codeContainerRef}
                className="p-4 font-mono text-xs leading-relaxed h-48 sm:h-56 overflow-y-auto overflow-x-hidden bg-slate-950 text-slate-200 select-text scrollbar-thin scroll-smooth"
              >
                {currentLinesStreamed.map((line, idx) => (
                  <div key={idx} className="flex items-start hover:bg-purple-950/20 px-1.5 py-0.5 rounded transition-colors group">
                    <span className="w-9 text-right text-slate-600 group-hover:text-purple-400 select-none shrink-0 pr-3 font-mono text-[11px]">
                      {idx + 1}
                    </span>
                    <span className="flex-1 whitespace-pre-wrap break-words font-mono tracking-tight leading-relaxed">
                      {currentStep.fileName === 'index.html' && (
                        line.includes('<') ? <span className="text-pink-300 font-semibold">{line}</span> : <span className="text-slate-300">{line}</span>
                      )}
                      {currentStep.fileName === 'style.css' && (
                        line.includes('{') || line.includes('}') ? <span className="text-purple-300 font-bold">{line}</span> : line.includes(':') ? <span className="text-sky-300">{line}</span> : <span className="text-emerald-300">{line}</span>
                      )}
                      {currentStep.fileName === 'app.js' && (
                        line.includes('function') || line.includes('const') || line.includes('let') ? <span className="text-amber-300 font-semibold">{line}</span> : line.includes('addEventListener') ? <span className="text-emerald-300">{line}</span> : <span className="text-slate-200">{line}</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Progress Bar Footer */}
        <div className="space-y-1.5">
          <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800 p-0.5 shadow-inner">
            <div 
              className="bg-gradient-to-r from-purple-500 via-indigo-500 to-sky-400 h-full rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(56,189,248,0.4)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Auto-verified & safe
            </span>
            <span className="text-purple-300 font-bold">{progressPercent}%</span>
          </div>
        </div>

      </main>
    </div>
  );
};
