'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Loader2, Sparkles, X, MessageSquare, Bot, User, Zap, ThumbsUp, ThumbsDown, Volume2, VolumeX, Trophy, Code2 } from 'lucide-react';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { AgencyVoiceAssistant } from './AgencyVoiceAssistant';
import { AstCodeDiffInspectorModal } from './AstCodeDiffInspectorModal';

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
  onSendFollowUp: (prompt: string) => Promise<void>;
  isBuilding: boolean;
  passNumber: number;
}

export const FloatingAgentBubbleWidget: React.FC<FloatingAgentBubbleWidgetProps> = ({
  onSendFollowUp,
  isBuilding,
  passNumber,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  const [activeDiffModal, setActiveDiffModal] = useState<{
    isOpen: boolean;
    passNumber: number;
    promptSummary: string;
  }>({
    isOpen: false,
    passNumber: 1,
    promptSummary: '',
  });

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_1',
      sender: 'ai',
      text: `Hi there! I'm LUMI, your AI PM agent. Your app is live on Pass ${passNumber}! How can I help evolve your app next?`,
      timestamp: 'Just now',
    },
  ]);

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

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    handleInputChange('');
    setTranscript('');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('lumi_chat_draft');
    }

    try {
      await onSendFollowUp(textToSend);
      const nextPass = passNumber + 1;
      const responseText = `Evolved your app to Pass ${nextPass} with "${textToSend}".`;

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
          summary: `AST Code Evolution: Synthesized "${textToSend}" in SessionVfs.`,
          promptSummary: textToSend,
        },
      };
      setMessages((prev) => [...prev, aiMsg]);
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
                  Active now • Answers in seconds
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

          {/* Intercom Conversational Chat Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-950 text-xs">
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
                    <p>{msg.text}</p>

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

                {msg.sender === 'user' && (
                  <div className="w-6 h-6 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5 text-purple-300" />
                  </div>
                )}
              </div>
            ))}

            {/* Intercom Animated Typing Wave */}
            {isBuilding && (
              <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold italic p-3 rounded-2xl bg-slate-900 border border-slate-800 w-fit animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                <span>LUMI is evolving your app code...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* 1-Tap Quick Action Chips Bar */}
          <div className="px-3 py-1.5 bg-slate-950 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
            {quickActionChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip.prompt)}
                disabled={isBuilding}
                className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-500/50 text-[10px] font-extrabold text-purple-200 whitespace-nowrap transition shrink-0 disabled:opacity-50"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Intercom Input Capsule & Mini Voice Frequency Wave */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 shrink-0 space-y-1.5">
            <form onSubmit={handleSubmit} className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-950 border border-slate-800 focus-within:border-[#0057FF] transition shadow-inner relative">
              <button
                type="button"
                onClick={toggleListening}
                disabled={isBuilding}
                className={`p-1.5 rounded-full transition ${
                  isListening
                    ? 'bg-sky-500 text-white animate-pulse'
                    : 'text-purple-400 hover:text-purple-200 hover:bg-purple-950/60'
                }`}
                title="Speak voice input"
              >
                <Mic className="w-4 h-4" />
              </button>

              {/* Mini Audio Wave Animation during voice recording */}
              {isListening && (
                <div className="flex items-center gap-1 px-1">
                  <span className="w-1 h-3 bg-sky-400 rounded-full animate-bounce" />
                  <span className="w-1 h-4 bg-purple-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              )}

              <input
                type="text"
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder={isListening ? 'Listening to voice...' : 'Write a message...'}
                disabled={isBuilding}
                className="flex-1 bg-transparent text-slate-100 text-xs font-medium focus:outline-none placeholder-slate-500 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || isBuilding}
                className="p-1.5 rounded-full bg-[#0057FF] hover:bg-blue-600 disabled:opacity-40 text-white transition shadow"
              >
                {isBuilding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </form>

            {/* Intercom Footer Badge */}
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium pt-0.5 px-1">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-sky-400" /> LUMI AI Agent
              </span>
              <span className="font-mono text-[9px] text-slate-500">Press ⌘K anytime</span>
            </div>
          </div>
        </div>
      )}

      {/* 60px Intercom Circular Floating Launcher */}
      <div className="fixed bottom-5 right-5 z-50">
        <span className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#5C24FF] to-[#0057FF] opacity-75 blur-md animate-pulse" />
        <button
          type="button"
          onClick={toggleOpen}
          className="relative w-[60px] h-[60px] rounded-full bg-gradient-to-tr from-[#5C24FF] to-[#0057FF] p-0.5 shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center focus:outline-none"
          title="Chat with LUMI AI Agent (⌘K)"
        >
          <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center group-hover:bg-slate-900 transition">
            {isOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <MessageSquare className="w-6 h-6 text-sky-300 group-hover:scale-110 transition-transform" />
            )}
          </div>

          {!isOpen && (
            <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-emerald-400 border-2 border-slate-900 flex items-center justify-center text-[9px] font-extrabold text-slate-950 shadow">
              1
            </span>
          )}
        </button>
      </div>

      {/* AST Code Diff Inspector Modal */}
      <AstCodeDiffInspectorModal
        isOpen={activeDiffModal.isOpen}
        onClose={() => setActiveDiffModal((prev) => ({ ...prev, isOpen: false }))}
        passNumber={activeDiffModal.passNumber}
        promptSummary={activeDiffModal.promptSummary}
      />
    </>
  );
};
