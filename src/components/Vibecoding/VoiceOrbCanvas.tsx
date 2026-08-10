'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Mic, Wand2, CheckCircle2, RotateCcw, Edit2, Volume2, Sparkles, Home } from 'lucide-react';
import { AgencyVoiceAssistant } from './AgencyVoiceAssistant';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { AudioWaveformVisualizer } from './AudioWaveformVisualizer';
import { VoiceKaraokeStream } from './VoiceKaraokeStream';

interface VoiceOrbCanvasProps {
  onTranscript: (spokenText: string) => void;
  isProcessing: boolean;
}

export const VoiceOrbCanvas: React.FC<VoiceOrbCanvasProps> = ({
  onTranscript,
  isProcessing,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [confirmedSpeech, setConfirmedSpeech] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editableText, setEditableText] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    AgencyVoiceAssistant.setEnabled(true);
    AgencyVoiceAssistant.speak('Welcome to GALX AI. What app do you want to create today?');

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
          setEditableText(current);
          if (event.results[0].isFinal && current.trim()) {
            setIsListening(false);
            AudioFeedbackEngine.playBuildCompleteChime();
            onTranscript(current);
          }
        };

        reco.onerror = () => setIsListening(false);
        reco.onend = () => setIsListening(false);
        recognitionRef.current = reco;
      }
    }
  }, [onTranscript]);

  // Spacebar Keyboard Listener for hands-free voice orb triggers!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggleListening();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isListening, isProcessing]);

  const toggleListening = () => {
    if (isProcessing) return;

    if (!recognitionRef.current) {
      const idea = prompt('Speak or type your app idea:');
      if (idea && idea.trim()) {
        onTranscript(idea);
      }
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      AudioFeedbackEngine.playMilestoneChime();
      setTranscript('');
      setConfirmedSpeech('');
      setEditableText('');
      setIsEditing(false);
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  const handleConfirm = () => {
    const textToSubmit = editableText || confirmedSpeech || transcript;
    if (textToSubmit) {
      onTranscript(textToSubmit);
    }
  };

  const handleRetry = () => {
    setTranscript('');
    setConfirmedSpeech('');
    setEditableText('');
    setIsEditing(false);
    toggleListening();
  };

  const handleReadBack = () => {
    const text = editableText || confirmedSpeech || transcript;
    if (text) {
      AgencyVoiceAssistant.speak(`You said: "${text}"`);
    }
  };

  const displayText = editableText || confirmedSpeech || transcript;

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 px-4 font-sans select-none overflow-hidden relative">

      {/* Dynamic Pulsing Glow Orbs */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700 pointer-events-none blur-[140px] ${
        isListening
          ? 'w-[600px] h-[600px] bg-sky-500/30'
          : isProcessing
          ? 'w-[600px] h-[600px] bg-purple-500/30'
          : 'w-[450px] h-[450px] bg-indigo-500/20'
      }`} />

      {/* Center Voice Stage */}
      <div className="relative z-10 flex flex-col items-center space-y-6 max-w-xl text-center my-auto w-full animate-fade-slide-up">
        {/* Reassuring Welcoming Greeting */}
        {!transcript && (
          <div className="space-y-1 py-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
              What app do you want to create today?
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-medium max-w-md mx-auto">
              Just speak out loud. Your AI agency will handle the rest.
            </p>
          </div>
        )}

        {/* 3D Glowing Voice Orb Button */}
        <button
          type="button"
          onClick={toggleListening}
          disabled={isProcessing}
          className={`relative group p-12 rounded-full border-4 transition-all duration-500 shadow-2xl focus:outline-none ${
            isListening
              ? 'bg-gradient-to-tr from-sky-600 via-indigo-600 to-purple-600 border-sky-400 scale-110 shadow-sky-500/50 animate-pulse'
              : isProcessing
              ? 'bg-gradient-to-tr from-purple-600 via-pink-600 to-amber-600 border-purple-400 scale-105 shadow-purple-500/50 animate-spin'
              : 'bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 border-slate-700 hover:border-purple-400 hover:scale-105 shadow-purple-500/20 animate-pulse-glow'
          }`}
        >
          {/* Inner Glowing Core */}
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-slate-950/80 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-inner group-hover:bg-slate-950/60 transition">
            {isProcessing ? (
              <Wand2 className="w-12 h-12 text-purple-300 animate-bounce" />
            ) : isListening ? (
              <Mic className="w-12 h-12 text-sky-300 animate-pulse" />
            ) : (
              <Mic className="w-12 h-12 text-purple-300 group-hover:scale-110 transition-transform" />
            )}
          </div>

          <span className={`absolute inset-0 rounded-full border-2 transition-opacity ${
            isListening ? 'border-sky-400 animate-ping opacity-75' : 'border-purple-500/30 opacity-0 group-hover:opacity-100'
          }`} />
        </button>

        {/* Real-Time Audio Frequency Waveform */}
        <AudioWaveformVisualizer isListening={isListening} />

        {/* Clean Subtitle with Spacebar Shortcut Hint */}
        {!transcript && (
          <div className="flex flex-col items-center space-y-1.5">
            <span className="px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-purple-300 text-xs font-bold shadow">
              {isListening ? 'Listening...' : isProcessing ? 'Building...' : 'Tap Orb to Speak'}
            </span>
            <span className="text-[10px] text-slate-500 font-mono font-medium">
              or press [Spacebar] on keyboard
            </span>
          </div>
        )}

        {/* Real-Time Streaming Speech Karaoke Feedback Box */}
        {transcript && (
          <div className="w-full p-5 rounded-3xl bg-gradient-to-r from-purple-950/90 via-slate-900 to-sky-950/90 border-2 border-purple-500/50 text-left space-y-2 shadow-2xl backdrop-blur-2xl animate-fade-slide-up">
            <span className="text-xs font-black text-sky-300 uppercase tracking-wider block">
              Hearing Your Voice...
            </span>
            <VoiceKaraokeStream text={transcript} />
          </div>
        )}
      </div>
    </div>
  );
};
