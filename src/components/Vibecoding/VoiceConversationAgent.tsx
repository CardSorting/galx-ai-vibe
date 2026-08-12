'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  User, 
  Mic, 
  Send, 
  Sparkles, 
  Volume2, 
  VolumeX,
  CheckCircle2,
  Wand2,
} from 'lucide-react';
import { AgencyVoiceAssistant } from './AgencyVoiceAssistant';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { AudioWaveformVisualizer } from './AudioWaveformVisualizer';
import { VoiceKaraokeStream } from './VoiceKaraokeStream';
import { 
  DynamicBuildSpec, 
  DynamicBuildSpecInferrer, 
  BuildSpecPromptCompiler 
} from '@/lib/buildspec';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'ai';
  text: string;
  timestamp: string;
}

export function sanitizeDisplayMessage(text: string): string {
  if (!text) return '';
  let cleaned = text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '')
    .replace(/<scratchpad>[\s\S]*?<\/scratchpad>/gi, '')
    .replace(/<thought>[\s\S]*?<\/thought>/gi, '')
    .replace(/<system>[\s\S]*?<\/system>/gi, '');

  if (
    cleaned.includes('LIVING AGENCY BUILD BRIEF') ||
    cleaned.includes('BUILD MANDATE') ||
    cleaned.includes('PROJECT SIGNAL') ||
    cleaned.includes('SCOPED REQUIREMENTS') ||
    cleaned.includes('Decision coverage') ||
    cleaned.includes('===================================================')
  ) {
    cleaned = cleaned
      .replace(/={3,}[\s\S]*?={3,}/g, '')
      .replace(/LIVING AGENCY BUILD BRIEF:[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/BUILD MANDATE[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/PROJECT SIGNAL[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/SCOPED REQUIREMENTS[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/OPEN DECISIONS & REVERSIBLE AGENCY ASSUMPTIONS[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/ACCEPTANCE & QUALITY CRITERIA[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/TEST SCENARIOS & CRITICAL RISKS[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/DISCOVERY DELIBERATION HISTORY[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/- Preserve confirmed requirements[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/- Build a coherent, usable first version now[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .trim();
  }

  // Strip code blocks or remaining raw markdown fences
  cleaned = cleaned.replace(/```[\s\S]*?```/gi, '').trim();

  // If cleaning stripped everything (because prompt compiler was passed verbatim), return a warm reassuring message
  return cleaned || "Brief aligned! Synthesizing code and launching your web application.";
}

interface VoiceConversationAgentProps {
  initialPrompt: string;
  onBuildApp: (finalDeliberatedPrompt: string, spec?: DynamicBuildSpec, messages?: ChatMessage[]) => void;
  isBuilding?: boolean;
  initialBuildSpec?: DynamicBuildSpec;
  initialMessages?: any[];
}

export const VoiceConversationAgent: React.FC<VoiceConversationAgentProps> = ({
  initialPrompt,
  onBuildApp,
  isBuilding = false,
  initialBuildSpec,
  initialMessages,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return initialMessages && initialMessages.length > 0 ? initialMessages : [];
  });
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSpecDrawer, setShowSpecDrawer] = useState(false);

  // Dynamic BuildSpec Context State — managed via src/lib/buildspec package
  const [buildSpec, setBuildSpec] = useState<DynamicBuildSpec>(() => {
    return initialBuildSpec || DynamicBuildSpecInferrer.createInitialSpec(initialPrompt);
  });

  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const buildSpecRef = useRef(buildSpec);
  const messagesRef = useRef<ChatMessage[]>([]);

  const formatTime = () => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  // Ask about the highest-value open decision instead of walking every project
  // through the same discovery phases.
  const generateAgentReply = (
    userText: string,
    history: ChatMessage[],
    spec: DynamicBuildSpec,
  ): string => {
    const text = userText.trim();
    if (!text) return `I'm listening! Tell me what you'd like to build.`;

    if (DynamicBuildSpecInferrer.isBuildRequest(text)) {
      return `Awesome! I have everything I need. Synthesizing your web application now...`;
    }

    const userTurns = history.filter((m) => m.sender === 'user');

    if (userTurns.length <= 1) {
      return `Sounds like a fantastic project! I'm ready to craft this for you. What visual look or color theme do you prefer—for instance, dark and modern, bright and clean, or something else? (Or whenever you're ready, just say "build it"!)`;
    }

    const warmIntros = [
      "Got it! That will give your app a great feel.",
      "Love that idea!",
      "Perfect, I've noted that preference.",
      "Great choice! That fits nicely with the vision.",
    ];
    const introIndex = (userTurns.length - 2) % warmIntros.length;
    const warmIntro = warmIntros[introIndex];

    const nextGap = spec.readiness.nextBestGapId
      ? spec.gapRegistry[spec.readiness.nextBestGapId]
      : undefined;

    if (userTurns.length < 3 && nextGap && nextGap.question) {
      return `${warmIntro} ${nextGap.question} Or whenever you're ready, say "build it" or click "Build App Now" below!`;
    }

    return `${warmIntro} We have a complete vision ready. Click "Build App Now" or say "build it" whenever you'd like to generate your app!`;
  };

  // Subscribe to AI speaking state updates
  useEffect(() => {
    const unsubscribe = AgencyVoiceAssistant.subscribeSpeaking((speaking) => {
      setIsAiSpeaking(speaking);
    });
    return () => unsubscribe();
  }, []);

  // Unlock Web Audio Context on any user gesture for 100% unblocked TTS autoplay
  useEffect(() => {
    const unlockOnGesture = () => {
      AgencyVoiceAssistant.unlockAudio();
    };
    window.addEventListener('click', unlockOnGesture, { once: true });
    window.addEventListener('keydown', unlockOnGesture, { once: true });
    window.addEventListener('touchstart', unlockOnGesture, { once: true });
    return () => {
      window.removeEventListener('click', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      window.removeEventListener('touchstart', unlockOnGesture);
    };
  }, []);

  // Keyboard Shortcuts for Accessibility & Speed
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd + M / Ctrl + M : Toggle Mute / Unmute
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleAudioMute();
        return;
      }

      // Cmd + Enter / Ctrl + Enter : Build App Now
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleBuildApp();
        return;
      }

      // Escape : Stop active voice listening
      if (e.key === 'Escape' && isListening) {
        toggleListening();
        return;
      }

      // Spacebar : Toggle voice mic or interrupt AI speech (when not typing in text field)
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggleListening();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isListening, buildSpec, isMuted]);

  // Initialize first turn on mount
  useEffect(() => {
    AgencyVoiceAssistant.setEnabled(true);
    const initialBuildSpec = DynamicBuildSpecInferrer.createInitialSpec(initialPrompt);

    const initialUserMsg: ChatMessage = {
      id: `msg_u_0`,
      sender: 'user',
      text: initialPrompt,
      timestamp: formatTime(),
    };

    const initialAgentText = generateAgentReply(initialPrompt, [], initialBuildSpec);
    const initialAgentMsg: ChatMessage = {
      id: `msg_a_0`,
      sender: 'assistant',
      text: initialAgentText,
      timestamp: formatTime(),
    };

    const initialMessages = [initialUserMsg, initialAgentMsg];
    messagesRef.current = initialMessages;
    buildSpecRef.current = initialBuildSpec;
    setBuildSpec(initialBuildSpec);
    setMessages(initialMessages);
    AgencyVoiceAssistant.stop();
    if (!isMuted) {
      AgencyVoiceAssistant.speak(initialAgentText);
    }

    // Setup speech recognition for natural voice conversation
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const reco = new SpeechRecognition();
        reco.continuous = true;
        reco.interimResults = true;
        reco.lang = 'en-US';

        reco.onresult = (event: any) => {
          let current = '';
          for (let i = 0; i < event.results.length; i++) {
            current += event.results[i][0].transcript;
          }
          setTranscript(current);

          clearSilenceTimer();
          if (current.trim()) {
            silenceTimerRef.current = setTimeout(() => {
              handleSendUserTurn(current);
            }, 2500);
          }
        };

        reco.onerror = () => setIsListening(false);
        reco.onend = () => setIsListening(false);
        recognitionRef.current = reco;
      }
    }

    return () => clearSilenceTimer();
  }, [initialPrompt]);

  // Scroll chat log to bottom whenever messages update
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, transcript]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      clearSilenceTimer();
      recognitionRef.current.stop();
      setIsListening(false);
      if (transcript.trim()) {
        handleSendUserTurn(transcript);
      }
    } else {
      AudioFeedbackEngine.playMilestoneChime();
      AgencyVoiceAssistant.stop();
      setTranscript('');
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  const handleSendUserTurn = (spokenOrTypedText: string) => {
    clearSilenceTimer();
    const text = spokenOrTypedText.trim();
    if (!text) return;

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
    setIsListening(false);
    setTranscript('');
    setInputText('');

    // Infer synchronously so the reply and a voice-triggered build both use the
    // exact spec produced by this turn, not React's previous state snapshot.
    const nextBuildSpec = DynamicBuildSpecInferrer.inferFromUserTurn(buildSpecRef.current, text);
    buildSpecRef.current = nextBuildSpec;
    setBuildSpec(nextBuildSpec);

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: formatTime(),
    };

    const agentReplyText = generateAgentReply(text, [...messagesRef.current, userMsg], nextBuildSpec);
    const agentMsg: ChatMessage = {
      id: `msg_a_${Date.now()}`,
      sender: 'assistant',
      text: agentReplyText,
      timestamp: formatTime(),
    };

    // Stop any active speech before starting the new turn's speech
    AgencyVoiceAssistant.stop();

    const nextMessages = [...messagesRef.current, userMsg, agentMsg];
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    AudioFeedbackEngine.playBuildCompleteChime();

    // Autoplay ONLY the single latest assistant turn reply
    if (!isMuted) {
      AgencyVoiceAssistant.speak(agentReplyText);
    }

    // Voice-to-Build Triggering: If user spoke or typed build command / affirmation
    if (DynamicBuildSpecInferrer.isBuildRequest(text)) {
      setTimeout(() => {
        handleBuildApp(nextBuildSpec);
      }, 1000);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      handleSendUserTurn(inputText);
    }
  };

  const toggleAudioMute = () => {
    const nextState = !isMuted;
    setIsMuted(nextState);
    if (nextState) {
      AgencyVoiceAssistant.stop();
    } else {
      AudioFeedbackEngine.playMilestoneChime();
    }
  };

  const handleBuildApp = (specToBuild: DynamicBuildSpec = buildSpec) => {
    AudioFeedbackEngine.playBuildCompleteChime();
    const assumptionCount = specToBuild.readiness.openGapCount;
    AgencyVoiceAssistant.speak(
      assumptionCount > 0
        ? `Building now with ${assumptionCount} documented agency assumption${assumptionCount === 1 ? '' : 's'}.`
        : `Brief aligned! Synthesizing code and launching your web application.`,
    );
    const finalCompiledPrompt = BuildSpecPromptCompiler.compileToPrompt(specToBuild);
    onBuildApp(finalCompiledPrompt, specToBuild, messagesRef.current.length > 0 ? messagesRef.current : messages);
  };

  const activeScopeItems = Object.values(buildSpec.scopeLedger).filter(
    (item) => item.status !== 'superseded',
  );
  const openGaps = Object.values(buildSpec.gapRegistry).filter((gap) => gap.status === 'open');
  const activeExtensions = Object.values(buildSpec.extensions).filter(
    (extension) => extension.status === 'active',
  );
  const activeRisks = Object.values(buildSpec.riskRegister).filter(
    (risk) => risk.status !== 'inactive',
  );
  const activeAcceptanceCriteria = Object.values(buildSpec.acceptanceCriteria).filter(
    (criterion) => criterion.active,
  );
  const activeTestScenarios = Object.values(buildSpec.testScenarios).filter(
    (scenario) => scenario.active,
  );
  const isBuildableWithoutAssumptions = buildSpec.readiness.status === 'buildable';

  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent || navigator.platform);
  const modKey = isMac ? '⌘' : 'Ctrl ';

  return (
    <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-between p-3 sm:p-5 font-sans select-none overflow-hidden relative">
      {/* Dynamic Background Lighting Vignettes */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none transition-all duration-700 blur-[180px] ${
        isListening
          ? 'w-[750px] h-[750px] bg-sky-500/25'
          : isAiSpeaking
          ? 'w-[750px] h-[750px] bg-purple-500/30 animate-pulse'
          : 'w-[600px] h-[600px] bg-indigo-600/20'
      }`} />

      {/* Main Full-Width Responsive Conversational Stage */}
      <div className="w-full max-w-7xl flex-1 my-2 sm:my-3 bg-slate-900/80 border-2 border-purple-500/30 rounded-3xl p-4 sm:p-8 shadow-[0_0_50px_rgba(168,85,247,0.15)] backdrop-blur-2xl flex flex-col justify-between relative z-10 overflow-hidden min-h-0">
        
        {/* AI App Design Summary Pill */}
        <button
          type="button"
          onClick={() => setShowSpecDrawer((prev) => !prev)}
          className="w-full flex items-center justify-between bg-purple-950/40 hover:bg-purple-950/70 border border-purple-500/30 px-4 py-2.5 rounded-2xl mb-2 text-xs font-sans text-purple-200 transition-all cursor-pointer group shrink-0 shadow-lg"
          title="Click to view App Plan"
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <Sparkles className="w-4 h-4 text-sky-400 animate-pulse shrink-0" />
            <span className="font-semibold text-slate-300 uppercase tracking-wider shrink-0 text-[11px]">App Concept:</span>
            <span className="text-purple-200 font-bold capitalize truncate">{buildSpec.inferredContext.primaryConcept}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-slate-300 font-semibold bg-slate-950/90 px-3 py-0.5 rounded-full border border-purple-500/30">
              {buildSpec.readiness.coveragePercent}% Ready · {activeScopeItems.length} Features Mapped
            </span>
            <span className="text-purple-400 font-bold text-[11px] group-hover:translate-y-0.5 transition ml-1">
              {showSpecDrawer ? '▲ Hide Details' : '▼ View App Plan'}
            </span>
          </div>
        </button>

        {/* AI Web Agency Discovery Brief Obsidian Glass Drawer */}
        {showSpecDrawer && (
          <div className="w-full bg-slate-950/95 border border-purple-500/40 rounded-2xl p-4 sm:p-5 mb-3 text-slate-200 text-xs font-sans shadow-2xl backdrop-blur-2xl animate-fade-slide-down shrink-0 max-h-80 overflow-y-auto space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-sky-400" />
                <span className="font-bold text-sky-300 tracking-wide uppercase text-[11px]">App Plan & Features</span>
              </div>
              <span className="text-slate-400 text-[11px] font-mono capitalize">
                Status: Ready to build
              </span>
            </div>

            {/* Decision coverage */}
            <div>
              <div className="flex items-center justify-between mb-1.5 text-xs font-medium">
                <span className="text-slate-300">Features & Style Mapped</span>
                <span className="text-sky-300 font-bold">{buildSpec.readiness.coveragePercent}% Mapped</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800 p-0.5">
                <div 
                  className="bg-gradient-to-r from-purple-500 via-indigo-500 to-sky-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${buildSpec.readiness.coveragePercent}%` }} 
                />
              </div>
            </div>

            {/* Living scope ledger */}
            <div>
              <div className="font-semibold text-slate-300 mb-2 text-[11px] uppercase tracking-wider">Scope Decisions & Agency Inferences:</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeScopeItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-2 bg-slate-900/90 border border-purple-500/20 px-3 py-2 rounded-xl text-slate-200 text-[11px]">
                    <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${item.status === 'confirmed' ? 'text-emerald-400' : 'text-sky-400'}`} />
                    <div>
                      <span className="font-semibold text-slate-100">{item.label}</span>
                      <span className="ml-1.5 text-[9px] uppercase text-purple-300 font-mono">{item.status}</span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">{item.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {activeExtensions.length > 0 && (
              <div className="border-t border-sky-500/20 pt-3">
                <div className="font-semibold text-sky-300 mb-2 text-[11px] uppercase tracking-wider">Active Capability Extensions:</div>
                <div className="flex flex-wrap gap-2">
                  {activeExtensions.map((extension) => (
                    <div key={extension.id} className="bg-sky-950/30 border border-sky-500/25 px-3 py-2 rounded-xl max-w-sm">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span className="font-semibold text-slate-100 text-[11px]">{extension.label}</span>
                      </div>
                      <span className="block mt-1 text-[9px] uppercase tracking-wide text-slate-500 font-mono">
                        {extension.category.replaceAll('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-emerald-500/20 pt-3">
              <div className="font-semibold text-emerald-300 mb-2 text-[11px] uppercase tracking-wider">Agency Delivery Contract:</div>
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-slate-900/80 border border-rose-500/20 rounded-xl px-3 py-2">
                  <span className="block text-lg font-black text-rose-300">{activeRisks.length}</span>
                  <span className="text-[9px] uppercase text-slate-500 font-mono">Mapped risks</span>
                </div>
                <div className="bg-slate-900/80 border border-emerald-500/20 rounded-xl px-3 py-2">
                  <span className="block text-lg font-black text-emerald-300">{activeAcceptanceCriteria.length}</span>
                  <span className="text-[9px] uppercase text-slate-500 font-mono">Acceptance checks</span>
                </div>
                <div className="bg-slate-900/80 border border-sky-500/20 rounded-xl px-3 py-2">
                  <span className="block text-lg font-black text-sky-300">{activeTestScenarios.length}</span>
                  <span className="text-[9px] uppercase text-slate-500 font-mono">Test scenarios</span>
                </div>
              </div>
              {activeRisks.some((risk) => ['critical', 'high'].includes(risk.severity)) && (
                <div className="mt-2 space-y-1">
                  {activeRisks
                    .filter((risk) => ['critical', 'high'].includes(risk.severity))
                    .slice(0, 3)
                    .map((risk) => (
                      <div key={risk.id} className="flex items-start justify-between gap-3 text-[10px] bg-rose-950/20 border border-rose-500/15 rounded-lg px-2.5 py-1.5">
                        <span className="text-slate-300">{risk.title}</span>
                        <span className="uppercase text-rose-300 font-mono shrink-0">{risk.severity}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Contextual holes with reversible agency fallbacks */}
            {openGaps.length > 0 && (
              <div className="border-t border-amber-500/20 pt-3">
                <div className="font-semibold text-amber-300 mb-2 text-[11px] uppercase tracking-wider">Open Decisions — Safe To Build With Defaults:</div>
                <div className="space-y-2">
                  {openGaps.map((gap) => (
                    <div key={gap.id} className="bg-amber-950/20 border border-amber-500/20 px-3 py-2 rounded-xl text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-100">{gap.label}</span>
                        <span className="text-[9px] uppercase text-amber-300 font-mono">
                          {gap.extensionId ? `${gap.extensionId.replaceAll('_', ' ')} · ` : ''}{gap.severity}
                        </span>
                      </div>
                      <span className="block text-slate-300 mt-1">{gap.question}</span>
                      <span className="block text-[10px] text-slate-500 mt-1">Default: {gap.suggestedDefault}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Project Scope Timeline Notes */}
            {buildSpec.mutationHistory.length > 0 && (
              <div className="border-t border-purple-500/20 pt-3">
                <div className="font-semibold text-slate-400 mb-1.5 text-[11px] uppercase tracking-wider">Discovery Deliberation Timeline:</div>
                <div className="space-y-1 font-mono text-[10px] text-slate-400">
                  {buildSpec.mutationHistory.slice(0, 3).map((mut) => (
                    <div key={mut.id} className="flex items-center justify-between bg-slate-900/50 px-2.5 py-1 rounded-lg border border-slate-800">
                      <span>• Turn {mut.turnIndex}: Added scope "{mut.triggerPhrase}"</span>
                      <span className={`font-bold ${mut.coverageDelta >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {mut.coverageDelta >= 0 ? '+' : ''}{mut.coverageDelta}% coverage
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scrollable Chat Bubbles Stream (Full-Width Responsive Inline Dialogue) */}
        <div className="flex-1 overflow-y-auto py-2 space-y-6 pr-2 font-sans">
          {messages.map((msg) => {
            const isAssistant = msg.sender === 'assistant';

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 sm:gap-5 animate-fade-slide-up ${
                  isAssistant ? 'justify-start' : 'justify-end'
                }`}
              >
                {/* Assistant Avatar */}
                {isAssistant && (
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-sky-500 p-0.5 shadow-lg shrink-0 mt-1">
                    <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                      <Bot className={`w-5.5 h-5.5 text-purple-300 ${isAiSpeaking ? 'animate-pulse text-sky-400' : ''}`} />
                    </div>
                  </div>
                )}

                {/* Inline Chat Bubble Container with Web Audio Google TTS Voice Playback */}
                <div
                  onClick={() => isAssistant && AgencyVoiceAssistant.speak(sanitizeDisplayMessage(msg.text))}
                  className={`max-w-2xl sm:max-w-4xl lg:max-w-5xl px-5 sm:px-6 py-4 rounded-3xl shadow-2xl border transition-all ${
                    isAssistant
                      ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950/80 border-purple-500/40 text-slate-100 rounded-tl-sm cursor-pointer hover:border-purple-400/80 group/bubble'
                      : 'bg-gradient-to-br from-purple-900/95 via-indigo-950 to-slate-900 border-purple-400/60 text-slate-100 rounded-tr-sm'
                  }`}
                  title={isAssistant ? "Click to hear voice audio" : undefined}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-base sm:text-lg font-medium leading-relaxed whitespace-pre-wrap flex-1">
                      {sanitizeDisplayMessage(msg.text)}
                    </p>
                    {isAssistant && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          AgencyVoiceAssistant.speak(sanitizeDisplayMessage(msg.text));
                        }}
                        className="p-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 transition shrink-0 mt-0.5 shadow-sm"
                        title="Play voice audio (Google TTS Web Audio API)"
                      >
                        <Volume2 className={`w-4.5 h-4.5 ${isAiSpeaking ? 'animate-bounce text-sky-400' : 'group-hover/bubble:scale-110'}`} />
                      </button>
                    )}
                  </div>
                </div>

                {/* User Avatar */}
                {!isAssistant && (
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center shrink-0 mt-1 shadow-lg">
                    <User className="w-5.5 h-5.5 text-emerald-300" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Real-time streaming karaoke bubble when user is speaking */}
          {transcript && (
            <div className="flex items-start gap-3 sm:gap-5 justify-end animate-fade-slide-up">
              <div className="max-w-2xl sm:max-w-4xl lg:max-w-5xl px-6 py-5 rounded-3xl bg-purple-950/90 border-2 border-purple-400 text-slate-100 space-y-2 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-sky-300 uppercase tracking-wider block flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Listening to your voice...
                  </span>
                  <span className="text-[10px] font-mono text-purple-300 font-bold bg-purple-900/80 px-2 py-0.5 rounded border border-purple-400/30">Spacebar to stop</span>
                </div>
                <VoiceKaraokeStream text={transcript} />
              </div>
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-sky-600/30 border border-sky-500/40 flex items-center justify-center shrink-0 mt-1">
                <Mic className="w-5.5 h-5.5 text-sky-300 animate-pulse" />
              </div>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>
      </div>

      {/* Full-Width Responsive Bottom Controls Bar with Intuitive Button Shortcuts */}
      <div className="w-full max-w-7xl relative z-10 shrink-0">
        <AudioWaveformVisualizer isListening={isListening} />

        <form onSubmit={handleTextSubmit} className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-2.5 rounded-2xl shadow-2xl backdrop-blur-xl">
          {/* Voice Mic Orb Button + Clear Spacebar Shortcut Badge */}
          <button
            type="button"
            onClick={toggleListening}
            className={`px-3.5 py-3 rounded-xl border transition-all duration-300 flex items-center gap-2 ${
              isListening
                ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-lg shadow-sky-500/50 animate-pulse'
                : 'bg-slate-950 hover:bg-purple-950/60 text-purple-300 border-slate-800 hover:border-purple-500/50'
            }`}
            title="Speak hands-free (Press Spacebar)"
          >
            <Mic className={`w-5 h-5 ${isListening ? 'animate-bounce' : ''}`} />
            <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/[0.08] text-purple-200 border border-white/10">
              Space
            </span>
          </button>

          {/* Audio Mute Toggle Button + Clear Shortcut Badge */}
          <button
            type="button"
            onClick={toggleAudioMute}
            className={`px-3 py-3 rounded-xl border transition flex items-center gap-1.5 ${
              isMuted
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
            }`}
            title={`Toggle Audio Mute (${modKey}M)`}
          >
            {isMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5 text-sky-400" />}
            <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/[0.08] text-slate-300 border border-white/10">
              {modKey}M
            </span>
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? 'Listening to your voice... (Space to stop)' : 'Speak out loud or type a message...'}
            className="flex-1 bg-transparent px-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none font-medium"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-3 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-bold transition shadow-lg flex items-center gap-1"
            title="Send message (Press Enter)"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline-block text-[10px] font-mono opacity-80">↵</span>
          </button>

          {/* Readiness is advisory. Open decisions compile into explicit defaults. */}
          <button
            type="button"
            onClick={() => handleBuildApp()}
            disabled={isBuilding}
            className="px-4.5 py-3 rounded-xl text-xs font-black transition flex items-center gap-2 shrink-0 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-lg shadow-emerald-950/50 hover:scale-[1.02]"
            title={`Build & launch app (${modKey} + Enter)`}
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{isBuilding ? 'Building App...' : 'Build App Now'}</span>
            <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded border bg-emerald-950/80 text-emerald-200 border-emerald-400/40">
              {modKey}↵
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
