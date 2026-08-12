'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Lock, Sparkles, UserPlus, LogIn, ArrowRight } from 'lucide-react';
import { VoiceOrbCanvas } from './VoiceOrbCanvas';
import { VoiceConversationAgent } from './VoiceConversationAgent';
import { PlayableAppStage } from './PlayableAppStage';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { DynamicBuildSpec, useAgentSession } from '@/lib/buildspec';
import { useAuth } from '@/components/auth/AuthProvider';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export interface ChatTurn {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface VibecodingStudioProps {
  sessionId?: string;
  initialPrompt?: string;
  initialTemplate?: string;
}

export const VibecodingStudio: React.FC<VibecodingStudioProps> = ({
  sessionId,
  initialPrompt,
  initialTemplate,
}) => {
  const { user, isLoading } = useAuth();
  const fallbackPrompt = initialPrompt || initialTemplate || 'App';
  const {
    session,
    buildSpec,
    messages: sessionMessages,
    phase,
    passNumber,
    addTurn,
    setPhase,
    recordPassCompilation,
    incrementPass,
    resetSession,
  } = useAgentSession(sessionId, fallbackPrompt);

  const [isBuilding, setIsBuilding] = useState(false);
  const [serverUrl, setServerUrl] = useState<string>('/api/lumi?file=/index.html');
  const [currentPrompt, setCurrentPrompt] = useState<string>(fallbackPrompt);

  useEffect(() => {
    const activeText = initialPrompt || initialTemplate;
    if (activeText && activeText.trim() && phase === 'voice') {
      handleVoiceTranscript(activeText);
    }
  }, [initialPrompt, initialTemplate]);

  // Sync session state to Supabase in background
  useEffect(() => {
    if (session) {
      import('@/lib/buildspec/session-store').then(({ agentSessionStore }) => {
        agentSessionStore.syncSessionToSupabase(session);
      });
    }
  }, [session]);

  const handleVoiceTranscript = (spokenText: string) => {
    if (!spokenText.trim()) return;
    setCurrentPrompt(spokenText);
    addTurn(spokenText, 'user');
    setPhase('conversation');
  };

  const handleBuildAppFromConversation = async (
    finalDeliberatedPrompt: string,
    spec?: DynamicBuildSpec
  ) => {
    const userFacingTitle = spec?.inferredContext?.primaryConcept
      || (finalDeliberatedPrompt.includes('LIVING AGENCY BUILD BRIEF:')
          ? finalDeliberatedPrompt.match(/LIVING AGENCY BUILD BRIEF:\s*([^\n]+)/i)?.[1]?.trim()
          : finalDeliberatedPrompt)
      || fallbackPrompt
      || 'Custom Application';

    setCurrentPrompt(userFacingTitle);
    setIsBuilding(true);
    // Switch to app_stage immediately so user sees the BuildingTransitionOverlay
    setPhase('app_stage');

    try {
      recordPassCompilation(finalDeliberatedPrompt);
      const res = await fetch('/api/lumi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'build', prompt: finalDeliberatedPrompt }),
      });

      if (!res.ok) {
        console.warn(`Build POST returned status ${res.status}`);
      }

      // Force iframe refresh with cache buster
      setServerUrl(`/api/lumi?file=/index.html&t=${Date.now()}`);
      AudioFeedbackEngine.playBuildCompleteChime();
    } catch (err) {
      console.error('Build error:', err);
    } finally {
      setIsBuilding(false);
    }
  };

  const handleResetToVoice = () => {
    resetSession();
    setCurrentPrompt('');
  };

  const handleSendFollowUp = async (
    prompt: string
  ) => {
    setIsBuilding(true);
    try {
      recordPassCompilation(prompt);
      const res = await fetch('/api/lumi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'build', prompt }),
      });

      if (!res.ok) {
        console.warn(`Follow-up POST returned status ${res.status}`);
      }

      // Force iframe refresh with cache buster
      setServerUrl(`/api/lumi?file=/index.html&t=${Date.now()}`);
      AudioFeedbackEngine.playBuildCompleteChime();
      incrementPass();
    } catch (err) {
      console.error('Follow-up error:', err);
    } finally {
      setIsBuilding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-65px)] bg-[#08090C] flex items-center justify-center p-8 text-slate-400 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
          <span>Verifying authentication state...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    const redirectUrl = LumiUrlSchema.getStudioSessionUrl(sessionId || '', { prompt: initialPrompt || initialTemplate });
    return (
      <div className="min-h-[calc(100vh-65px)] bg-[#08090C] flex items-center justify-center p-4 sm:p-8 relative overflow-hidden text-slate-100">
        <div className="absolute -top-32 -left-32 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md bg-[#0d1017]/90 border border-slate-800/90 rounded-3xl p-8 shadow-2xl backdrop-blur-xl text-center space-y-6 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black tracking-tight text-slate-100 flex items-center justify-center gap-2">
              <span>Authentication Required</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Please sign in or create an account to enter the studio and build applications.
            </p>
          </div>

          {fallbackPrompt && fallbackPrompt !== 'App' && (
            <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl text-left">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block mb-1">Your Selected Prompt</span>
              <p className="text-xs text-slate-200 line-clamp-2 italic">"{fallbackPrompt}"</p>
            </div>
          )}

          <div className="space-y-3 pt-2">
            <Link
              href={LumiUrlSchema.getSignupUrl(redirectUrl)}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold rounded-2xl text-xs tracking-wide shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2 group"
            >
              <UserPlus className="w-4 h-4" />
              <span>Sign Up to Build Apps</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href={LumiUrlSchema.getLoginUrl(redirectUrl)}
              className="w-full py-3 px-4 bg-slate-900/90 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-slate-100 font-bold rounded-2xl text-xs transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Already have an account? Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'voice') {
    return (
      <VoiceOrbCanvas
        onTranscript={handleVoiceTranscript}
        isProcessing={isBuilding}
      />
    );
  }

  if (phase === 'conversation') {
    return (
      <VoiceConversationAgent
        initialPrompt={currentPrompt}
        initialBuildSpec={buildSpec || undefined}
        initialMessages={sessionMessages}
        onBuildApp={handleBuildAppFromConversation}
        isBuilding={isBuilding}
      />
    );
  }

  return (
    <PlayableAppStage
      serverUrl={serverUrl}
      selections={{
        concept: { id: 'voice_app', title: currentPrompt, desc: currentPrompt, iconName: 'game', promptFragment: currentPrompt },
      }}
      buildSpec={buildSpec || undefined}
      sessionMessages={sessionMessages}
      onResetDiscovery={handleResetToVoice}
      onSendFollowUp={handleSendFollowUp}
      isBuilding={isBuilding}
      passNumber={passNumber}
    />
  );
};
