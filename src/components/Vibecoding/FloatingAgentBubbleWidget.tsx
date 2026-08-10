'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Loader2, Sparkles, X, MessageSquare, Bot, User } from 'lucide-react';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { AgencyVoiceAssistant } from './AgencyVoiceAssistant';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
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
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_1',
      sender: 'ai',
      text: `Hi! I'm LUMI, your AI PM. Your app is live on Pass ${passNumber}! What feature or vibe should we add next?`,
      timestamp: 'Just now',
    },
  ]);

  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isBuilding]);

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
          setInput(current);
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

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTranscript('');

    try {
      await onSendFollowUp(textToSend);
      const aiMsg: ChatMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: `Awesome! Evolved your app to Pass ${passNumber + 1} with "${textToSend}".`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Follow-up error:', err);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans select-none">
      {/* Intercom Fin AI Messenger Panel */}
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 h-[460px] bg-slate-900 border-2 border-indigo-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-2xl animate-fade-slide-up">
          {/* Intercom Fin AI Gradient Header */}
          <div className="p-4 bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 border-b border-indigo-500/30 flex items-center justify-between shrink-0 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-sky-400 p-0.5 shadow-md flex items-center justify-center">
                  <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
                    <Bot className="w-5 h-5 text-sky-300" />
                  </div>
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-900" />
              </div>

              <div>
                <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                  LUMI AI Agent
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                </h4>
                <p className="text-[10px] font-semibold text-slate-300">
                  Active now • Built by DreamBees
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Intercom Conversational Chat Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/90 text-xs">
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

                <div
                  className={`max-w-[80%] p-3 rounded-2xl leading-relaxed shadow ${
                    msg.sender === 'user'
                      ? 'bg-purple-600 text-white rounded-br-none'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                  }`}
                >
                  <p className="font-medium">{msg.text}</p>
                  <span className="text-[9px] opacity-60 block text-right mt-1 font-mono">{msg.timestamp}</span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-6 h-6 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5 text-purple-300" />
                  </div>
                )}
              </div>
            ))}

            {isBuilding && (
              <div className="flex items-center gap-2 text-purple-300 text-xs font-semibold italic p-2 rounded-xl bg-purple-950/40 border border-purple-500/20">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                <span>LUMI AI is synthesizing code evolution...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Intercom Sleek Input Capsule */}
          <form onSubmit={handleSubmit} className="p-3 bg-slate-900 border-t border-slate-800 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950 border border-slate-800 focus-within:border-purple-500 transition shadow-inner">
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

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isListening ? 'Listening...' : 'Write a reply...'}
                disabled={isBuilding}
                className="flex-1 bg-transparent text-slate-100 text-xs font-medium focus:outline-none placeholder-slate-500 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || isBuilding}
                className="p-1.5 rounded-full bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white transition shadow"
              >
                {isBuilding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 56px Intercom Circular Floating Launcher */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-sky-500 p-0.5 shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 relative group flex items-center justify-center"
        title="Chat with LUMI AI Agent"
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
  );
};
