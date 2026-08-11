'use client';

import React, { useState, useEffect } from 'react';
import { VoiceOrbCanvas } from './VoiceOrbCanvas';
import { VoiceConversationAgent } from './VoiceConversationAgent';
import { PlayableAppStage } from './PlayableAppStage';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { DynamicBuildSpec, useAgentSession } from '@/lib/buildspec';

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
  const [serverUrl] = useState<string>('/api/lumi?file=/index.html');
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
    setCurrentPrompt(finalDeliberatedPrompt);
    setIsBuilding(true);

    try {
      recordPassCompilation(finalDeliberatedPrompt);
      await fetch('/api/lumi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'build', prompt: finalDeliberatedPrompt }),
      });
      AudioFeedbackEngine.playBuildCompleteChime();
    } catch (err) {
      console.error('Build error:', err);
    } finally {
      setIsBuilding(false);
      setPhase('app_stage');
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
      await fetch('/api/lumi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'build', prompt }),
      });
      AudioFeedbackEngine.playBuildCompleteChime();
      incrementPass();
    } catch (err) {
      console.error('Follow-up error:', err);
    } finally {
      setIsBuilding(false);
    }
  };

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
