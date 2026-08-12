'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Send, 
  Loader2, 
  Sparkles, 
  X, 
  MessageSquare, 
  Bot, 
  User, 
  Zap, 
  ThumbsUp, 
  ThumbsDown, 
  Volume2, 
  VolumeX, 
  Trophy, 
  Code2,
  Sliders,
  ChevronDown,
  ChevronUp,
  AlertCircle
} from 'lucide-react';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { AgencyVoiceAssistant } from './AgencyVoiceAssistant';
import { AstCodeDiffInspectorModal } from './AstCodeDiffInspectorModal';
import { sanitizeDisplayMessage } from './VoiceConversationAgent';
import { 
  DynamicBuildSpec, 
  DynamicBuildSpecInferrer, 
  BuildSpecPromptCompiler 
} from '@/lib/buildspec';

interface EvolutionAttachment {
  passNumber: number;
  xpReward: number;
  summary: string;
  promptSummary: string;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  reaction?: 'up' | 'down';
  evolution?: EvolutionAttachment;
}

interface FloatingAgentBubbleWidgetProps {
  buildSpec?: DynamicBuildSpec;
  sessionMessages?: any[];
  onBuildSpecChange?: (spec: DynamicBuildSpec) => void;
  onMessagesChange?: (messages: any[]) => void;
  onSendFollowUp: (prompt: string, updatedSpec?: DynamicBuildSpec, updatedMessages?: any[]) => Promise<void>;
  isBuilding: boolean;
  passNumber: number;
}

export const FloatingAgentBubbleWidget: React.FC<FloatingAgentBubbleWidgetProps> = ({
  buildSpec,
  sessionMessages,
  onBuildSpecChange,
  onMessagesChange,
  onSendFollowUp,
  isBuilding,
  passNumber,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpecDrawerOpen, setIsSpecDrawerOpen] = useState(false);

  // Active DynamicBuildSpec State — Carried over from initial agent session
  const [currentBuildSpec, setCurrentBuildSpec] = useState<DynamicBuildSpec>(() => {
    return buildSpec || DynamicBuildSpecInferrer.createInitialSpec('Live Application');
  });
  const buildSpecRef = useRef<DynamicBuildSpec>(currentBuildSpec);

  useEffect(() => {
    if (buildSpec) {
      setCurrentBuildSpec(buildSpec);
      buildSpecRef.current = buildSpec;
    }
  }, [buildSpec]);

  const [activeDiffModal, setActiveDiffModal] = useState<{
    isOpen: boolean;
    passNumber: number;
    promptSummary: string;
  }>({
    isOpen: false,
    passNumber: 1,
    promptSummary: '',
  });

  // Carried-over Conversational Session Messages
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (sessionMessages && sessionMessages.length > 0) {
      return sessionMessages.map((m: any, idx: number) => ({
        id: m.id || `session_msg_${idx}`,
        sender: (m.sender === 'assistant' || m.sender === 'ai') ? 'ai' : 'user',
        text: m.text || '',
        timestamp: typeof m.timestamp === 'number'
          ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : (m.timestamp || 'Just now'),
      }));
    }
    return [
      {
        id: 'msg_1',
        sender: 'ai',
        text: `Hi there! I'm LUMI, your AI PM agent. Your app is live on Pass ${passNumber}! How can I help evolve your app next?`,
        timestamp: 'Just now',
      },
    ];
  });

  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Restore & Save Draft Memory via LocalStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDraft = localStorage.getItem('lumi_chat_draft');
      if (savedDraft) setInput(savedDraft);
    }
  }, []);

  const handleInputChange = (val: string) => {
    setInput(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem('lumi_chat_draft', val);
    }
  };

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isBuilding, isOpen]);

  // Cmd+K & Esc Hotkey Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleOpen();
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const reco = new SpeechRecognition();
        reco.continuous = false;
        reco.interimResults = true;
        reco.lang = 'en-US';

        reco.onresult = (event: any) => {
          let current = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            current += event.results[i][0].transcript;
          }
          setTranscript(current);
          handleInputChange(current);
          if (event.results[0].isFinal && current.trim()) {
            setIsListening(false);
            AudioFeedbackEngine.playBuildCompleteChime();
            handleSend(current);
          }
        };

        reco.onerror = () => setIsListening(false);
        reco.onend = () => setIsListening(false);
        recognitionRef.current = reco;
      }
    }
  }, [onSendFollowUp]);

  const toggleOpen = () => {
    if (!isOpen) {
      AudioFeedbackEngine.playMilestoneChime();
    }
    setIsOpen(!isOpen);
  };

  const toggleListening = () => {
    if (isBuilding) return;

    if (!recognitionRef.current) {
      const idea = prompt('Speak or type your app idea:');
      if (idea && idea.trim()) {
        handleSend(idea);
      }
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      AudioFeedbackEngine.playMilestoneChime();
      setTranscript('');
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isBuilding) return;
    AudioFeedbackEngine.playBuildCompleteChime();

    const timestampStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: timestampStr,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    onMessagesChange?.(nextMessages);
    handleInputChange('');
    setTranscript('');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('lumi_chat_draft');
    }

    // Dynamic BuildSpec turn-by-turn inference
    const nextSpec = DynamicBuildSpecInferrer.inferFromUserTurn(buildSpecRef.current, textToSend);
    buildSpecRef.current = nextSpec;
    setCurrentBuildSpec(nextSpec);
    onBuildSpecChange?.(nextSpec);

    const compiledPrompt = BuildSpecPromptCompiler.compileToPrompt(nextSpec);

    try {
      await onSendFollowUp(compiledPrompt, nextSpec, nextMessages);
      const nextPass = passNumber + 1;
      const coveragePct = nextSpec.readiness.coveragePercent;
      const openGapsCount = nextSpec.readiness.openGapCount;
      const concept = nextSpec.inferredContext.primaryConcept || 'app';

      const responseText = `Evolved your ${concept} app to Pass ${nextPass} (${coveragePct}% brief coverage, ${openGapsCount} open assumption${openGapsCount === 1 ? '' : 's'}).`;

      if (!isVoiceMuted) {
        AgencyVoiceAssistant.speak(responseText);
      }

      const aiMsg: ChatMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        evolution: {
          passNumber: nextPass,
          xpReward: 250,
          summary: `AST Code Evolution: Synthesized "${textToSend}" with BuildSpec coverage ${coveragePct}%.`,
          promptSummary: textToSend,
        },
      };

      const finalMessages = [...nextMessages, aiMsg];
      setMessages(finalMessages);
      onMessagesChange?.(finalMessages);
    } catch (err) {
      console.error('Follow-up error:', err);
    }
  };

  const handleReaction = (msgId: string, type: 'up' | 'down') => {
    AudioFeedbackEngine.playMilestoneChime();
    setMessages((prev) =>
      prev.map((msg) => (msg.id === msgId ? { ...msg, reaction: type } : msg))
    );
  };

  const handleSpeakMessage = (text: string) => {
    if (!isVoiceMuted) {
      AgencyVoiceAssistant.speak(text);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  const quickActionChips = [
    { label: '✨ Add Dark Mode', prompt: 'Add dark mode toggle and sleek glass cards' },
    { label: '🔊 Synthesize SFX', prompt: 'Add Web Audio API synthesizer for tactile sound FX' },
    { label: '📊 Add Leaderboard', prompt: 'Add real-time score leaderboard and stats drawer' },
    { label: '🎨 Neon Vibe', prompt: 'Infuse app with glowing 80s cyberpunk neon palette' },
  ];

  return (
    <>
      {/* Pinnacle Intercom Fin AI Messenger Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-5 w-80 sm:w-96 h-[530px] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-2xl z-50 animate-fade-slide-up">
          {/* Intercom Signature #5C24FF -> #0057FF Gradient Header */}
          <div className="p-4 bg-gradient-to-r from-[#5C24FF] via-[#3B28F6] to-[#0057FF] text-white border-b border-white/10 flex items-center justify-between shrink-0 shadow-md">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white/20 p-0.5 shadow-md flex items-center justify-center backdrop-blur-md">
                  <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-sky-300 animate-pulse" />
                  </div>
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-indigo-900" />
              </div>

              <div>
                <h4 className="text-xs font-black tracking-wide flex items-center gap-1.5 text-white">
                  LUMI AI Agent
                  <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">AI</span>
                </h4>
                <p className="text-[10px] font-semibold text-white/80">
                  Active now • Session carried on
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsVoiceMuted(!isVoiceMuted)}
                className="p-1.5 rounded-full hover:bg-white/20 text-white/90 transition"
                title={isVoiceMuted ? 'Unmute voice' : 'Mute voice'}
              >
                {isVoiceMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-sky-300" />}
              </button>

              <span className="text-[9px] font-mono font-bold text-white/70 bg-white/10 px-2 py-0.5 rounded">
                ⌘K
              </span>

              <button
                onClick={toggleOpen}
                className="p-1.5 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Carried-over BuildSpec Live Status Drawer Bar */}
          <div className="bg-slate-950 border-b border-slate-800 px-3.5 py-2 flex items-center justify-between text-[11px] shrink-0">
            <div className="flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-purple-400" />
              <span className="font-bold text-slate-300">
                BuildSpec: <span className="text-sky-300 font-extrabold">{currentBuildSpec.readiness.coveragePercent}% Mapped</span>
              </span>
              <span className="text-[10px] text-slate-400 hidden sm:inline">
                • {Object.keys(currentBuildSpec.scopeLedger).length} Items
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsSpecDrawerOpen(!isSpecDrawerOpen)}
              className="text-[10px] font-bold text-purple-300 hover:text-purple-200 flex items-center gap-1 bg-purple-500/10 hover:bg-purple-500/20 px-2 py-0.5 rounded border border-purple-500/20 transition"
            >
              <span>{isSpecDrawerOpen ? 'Hide Spec' : 'Inspect Spec'}</span>
              {isSpecDrawerOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {/* Expandable BuildSpec Detail Panel */}
          {isSpecDrawerOpen && (
            <div className="bg-slate-900/95 border-b border-slate-800 p-3 text-[11px] space-y-2 max-h-48 overflow-y-auto font-sans animate-fade-in shrink-0">
              <div className="flex items-center justify-between font-bold text-slate-200 text-[10px] uppercase tracking-wider">
                <span>Living Brief Context</span>
                <span className="text-emerald-400 capitalize">{currentBuildSpec.readiness.status.replaceAll('_', ' ')}</span>
              </div>
              
              <p className="text-[10px] text-slate-400 italic leading-tight">
                {currentBuildSpec.readiness.summary}
              </p>

              {/* Scope Ledger Highlights */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-300">Confirmed Facets:</span>
                <div className="flex flex-wrap gap-1">
                  {Object.values(currentBuildSpec.scopeLedger).slice(0, 6).map((item) => (
                    <span key={item.id} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 font-medium truncate max-w-[140px]">
                      {item.facet}: {item.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Open Brief Gaps */}
              {Object.values(currentBuildSpec.gapRegistry).filter((g) => g.status === 'open').length > 0 && (
                <div className="space-y-1 pt-1 border-t border-slate-800/80">
                  <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Open Agency Assumptions:
                  </span>
                  {Object.values(currentBuildSpec.gapRegistry).filter((g) => g.status === 'open').slice(0, 2).map((gap) => (
                    <div key={gap.id} className="text-[9px] bg-amber-500/10 text-amber-200 p-1.5 rounded border border-amber-500/20 leading-tight">
                      <strong>{gap.label}:</strong> {gap.suggestedDefault}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Intercom Conversational Chat Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-950 text-xs scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                )}

                <div className="space-y-1.5 max-w-[85%]">
                  <div
                    className={`p-3 leading-relaxed shadow ${
                      msg.sender === 'user'
                        ? 'bg-[#0057FF] text-white rounded-2xl rounded-tr-sm font-semibold'
                        : 'bg-slate-800/90 border border-slate-700/80 text-slate-100 rounded-2xl rounded-tl-sm font-medium'
                    }`}
                  >
                    <p className="break-words whitespace-pre-wrap overflow-hidden">{sanitizeDisplayMessage(msg.text)}</p>

                    {/* Fin Pass Evolution Card Attachment */}
                    {msg.evolution && (
                      <div className="mt-2.5 p-2.5 rounded-xl bg-slate-950/90 border border-purple-500/30 space-y-2 text-[11px] font-sans">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-purple-200 flex items-center gap-1">
                            <Trophy className="w-3.5 h-3.5 text-yellow-400" /> Pass {msg.evolution.passNumber} Compiled
                          </span>
                          <span className="text-[9px] font-black text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                            +{msg.evolution.xpReward} XP
                          </span>
                        </div>

                        <p className="text-[10px] text-slate-400 font-mono leading-tight">
                          {msg.evolution.summary}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setActiveDiffModal({
                              isOpen: true,
                              passNumber: msg.evolution!.passNumber,
                              promptSummary: msg.evolution!.promptSummary,
                            })
                          }
                          className="w-full py-1 px-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-[10px] font-bold text-purple-200 flex items-center justify-center gap-1 transition"
                        >
                          <Code2 className="w-3 h-3 text-sky-400" />
                          <span>View Code Changes</span>
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-1 text-[9px] opacity-60 font-mono">
                      {msg.sender === 'ai' && (
                        <button
                          onClick={() => handleSpeakMessage(msg.text)}
                          className="hover:opacity-100 flex items-center gap-0.5 transition"
                          title="Read out loud"
                        >
                          <Volume2 className="w-3 h-3 text-sky-300" />
                          <span>Speak</span>
                        </button>
                      )}
                      <span className="ml-auto">{msg.timestamp}</span>
                    </div>
                  </div>

                  {/* Reaction Buttons for AI Responses */}
                  {msg.sender === 'ai' && (
                    <div className="flex items-center gap-1.5 pl-1">
                      <button
                        onClick={() => handleReaction(msg.id, 'up')}
                        className={`p-1 rounded-md transition ${
                          msg.reaction === 'up'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                        title="Helpful"
                      >
                        <ThumbsUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleReaction(msg.id, 'down')}
                        className={`p-1 rounded-md transition ${
                          msg.reaction === 'down'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                        title="Needs Tweak"
                      >
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isBuilding && (
              <div className="flex gap-2 justify-start items-center text-slate-400 italic text-xs animate-pulse p-2">
                <Bot className="w-4 h-4 text-sky-400 animate-spin" />
                <span>LUMI is synthesizing AST code modifications...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Quick Idea Chips */}
          <div className="px-3 py-2 bg-slate-900 border-t border-slate-800 flex gap-1.5 overflow-x-auto shrink-0 scrollbar-none">
            {quickActionChips.map((chip, idx) => (
              <button
                key={idx}
                disabled={isBuilding}
                onClick={() => handleSend(chip.prompt)}
                className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-medium text-slate-300 whitespace-nowrap transition shrink-0 disabled:opacity-50"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Message Input Box */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={toggleListening}
              disabled={isBuilding}
              className={`p-2 rounded-xl transition ${
                isListening
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700'
              }`}
              title={isListening ? 'Stop listening' : 'Voice prompt'}
            >
              <Mic className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={isListening ? 'Listening...' : 'Ask LUMI to tweak UI, add sound FX, dark mode...'}
              disabled={isBuilding}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />

            <button
              type="submit"
              disabled={!input.trim() || isBuilding}
              className="p-2 rounded-xl bg-[#0057FF] hover:bg-blue-600 disabled:opacity-40 text-white font-semibold transition shadow-md flex items-center justify-center"
            >
              {isBuilding ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        </div>
      )}

      {/* Floating Trigger Button in Bottom-Right Corner */}
      <button
        onClick={toggleOpen}
        className={`fixed bottom-6 right-6 p-3.5 rounded-full shadow-2xl transition-all duration-300 z-50 flex items-center justify-center border ${
          isOpen
            ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 scale-95'
            : 'bg-gradient-to-r from-[#5C24FF] to-[#0057FF] border-white/20 text-white hover:scale-105 shadow-indigo-500/20'
        }`}
        title="Chat with LUMI AI PM"
      >
        <div className="relative">
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Sparkles className="w-6 h-6 animate-pulse" />
          )}

          {!isOpen && (
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-indigo-900" />
          )}
        </div>
      </button>

      {/* Code Changes Modal */}
      <AstCodeDiffInspectorModal
        isOpen={activeDiffModal.isOpen}
        onClose={() => setActiveDiffModal((prev) => ({ ...prev, isOpen: false }))}
        passNumber={activeDiffModal.passNumber}
        promptSummary={activeDiffModal.promptSummary}
      />
    </>
  );
};
