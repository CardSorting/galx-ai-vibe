'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Loader2, Sparkles, X, MessageSquare, Wand2 } from 'lucide-react';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { AgencyVoiceAssistant } from './AgencyVoiceAssistant';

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
  const recognitionRef = useRef<any>(null);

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
            onSendFollowUp(current);
            setInput('');
            setTranscript('');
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
        onSendFollowUp(idea);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isBuilding) return;
    onSendFollowUp(input);
    setInput('');
    setTranscript('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans select-none">
      {/* Expanded Floating Chat Panel */}
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-slate-900/95 border-2 border-purple-500/40 rounded-3xl p-4 shadow-2xl backdrop-blur-2xl animate-fade-slide-up space-y-3">
          {/* Panel Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-purple-500/20 border border-purple-500/30">
                <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-100">LUMI AI Assistant</h4>
                <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Evolve Pass {passNumber}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Voice Orb Button & Transcript Status */}
          <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-center">
            <button
              type="button"
              onClick={toggleListening}
              disabled={isBuilding}
              className={`p-4 rounded-full border-2 transition-all duration-300 ${
                isListening
                  ? 'bg-sky-600 border-sky-400 animate-pulse scale-110 shadow-lg shadow-sky-500/50'
                  : isBuilding
                  ? 'bg-purple-600 border-purple-400 animate-spin scale-105'
                  : 'bg-slate-900 border-purple-500/40 hover:border-purple-300 hover:scale-105 shadow'
              }`}
            >
              {isBuilding ? (
                <Wand2 className="w-6 h-6 text-purple-200 animate-bounce" />
              ) : (
                <Mic className={`w-6 h-6 ${isListening ? 'text-white' : 'text-purple-300'}`} />
              )}
            </button>

            <p className="text-[11px] text-slate-300 font-medium italic">
              {isListening
                ? 'Listening to your voice...'
                : isBuilding
                ? 'Synthesizing App Pass...'
                : transcript
                ? `"${transcript}"`
                : 'Tap mic or speak next app idea'}
            </p>
          </div>

          {/* Evolve Input Form */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Speak or type next app idea..."
              disabled={isBuilding}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs font-medium focus:outline-none focus:border-purple-500 transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isBuilding}
              className="p-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition shadow"
            >
              {isBuilding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        </div>
      )}

      {/* Floating Avatar Bubble Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-600 border-2 border-purple-300 text-white font-extrabold text-xs shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 group"
      >
        <div className="p-1 rounded-full bg-white/20">
          <MessageSquare className="w-4 h-4 text-white group-hover:rotate-12 transition-transform" />
        </div>
        <span>LUMI AI PM</span>
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
      </button>
    </div>
  );
};
