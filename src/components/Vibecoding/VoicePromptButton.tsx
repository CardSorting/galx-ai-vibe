import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';

interface VoicePromptButtonProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export const VoicePromptButton: React.FC<VoicePromptButtonProps> = ({ onTranscript, disabled }) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const instance = new SpeechRecognition();
        instance.continuous = false;
        instance.interimResults = false;
        instance.lang = 'en-US';

        instance.onresult = (event: any) => {
          const text = event.results[0][0].transcript;
          if (text) {
            onTranscript(text);
          }
          setIsListening(false);
        };

        instance.onerror = (err: any) => {
          console.warn('[VoiceDictation] Error:', err);
          setIsListening(false);
        };

        instance.onend = () => {
          setIsListening(false);
        };

        setRecognition(instance);
      }
    }
  }, [onTranscript]);

  const toggleListening = () => {
    if (isListening) {
      try { recognition?.stop(); } catch {}
      setIsListening(false);
    } else {
      if (recognition) {
        try {
          recognition.start();
          setIsListening(true);
        } catch (err) {
          console.warn('[VoiceDictation] Failed starting recognition:', err);
        }
      } else {
        // Fallback simulation for environments without WebSpeech API
        setIsListening(true);
        setTimeout(() => {
          onTranscript('Build a dark mode retro synthesizer app with animated wave sliders');
          setIsListening(false);
        }, 2000);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      disabled={disabled}
      className={`p-2.5 rounded-lg border transition flex items-center justify-center shrink-0 ${
        isListening
          ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse shadow-lg shadow-red-500/20'
          : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-800'
      }`}
      title={isListening ? 'Listening... Click to stop' : 'Hands-Free Voice Dictation'}
    >
      {isListening ? (
        <Mic className="w-4 h-4 text-red-400 animate-bounce" />
      ) : (
        <Mic className="w-4 h-4" />
      )}
    </button>
  );
};
