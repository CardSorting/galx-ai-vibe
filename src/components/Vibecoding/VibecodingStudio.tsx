'use client';

import React, { useState, useEffect } from 'react';
import { VoiceOrbCanvas } from './VoiceOrbCanvas';
import { VoiceAbDecisionOverlay } from './VoiceAbDecisionOverlay';
import { PlayableAppStage } from './PlayableAppStage';
import { DecisionOption, synthesizeRecursiveBuildBrief, GuidedSpecState } from '@/lib/lumi/auto-agency-engine';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { ThemePreset } from './ThemePresetBar';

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
  const [phase, setPhase] = useState<'voice' | 'ab_overlay' | 'app_stage'>('voice');
  const [isBuilding, setIsBuilding] = useState(false);
  const [serverUrl, setServerUrl] = useState<string>('/api/lumi?file=/index.html');
  const [activeThemeId, setActiveThemeId] = useState<string>('cyberpunk');
  const [currentPrompt, setCurrentPrompt] = useState<string>(initialPrompt || initialTemplate || '');
  const [collectedSpecs, setCollectedSpecs] = useState<DecisionOption[]>([]);
  const [guidedState, setGuidedState] = useState<GuidedSpecState | null>(null);
  const [passNumber, setPassNumber] = useState<number>(1);

  useEffect(() => {
    const activeText = initialPrompt || initialTemplate;
    if (activeText && activeText.trim()) {
      handleVoiceTranscript(activeText);
    }
  }, [initialPrompt, initialTemplate]);

  const handleVoiceTranscript = async (spokenText: string) => {
    if (!spokenText.trim()) return;
    setIsBuilding(true);
    setCurrentPrompt(spokenText);
    setCollectedSpecs([]);

    try {
      const state = synthesizeRecursiveBuildBrief(spokenText, []);
      setGuidedState(state);
      setPhase('ab_overlay');
    } catch (err) {
      console.error('Voice transcript error:', err);
      setPhase('app_stage');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleSelectAbOption = (option: DecisionOption) => {
    AudioFeedbackEngine.playMilestoneChime();
    const nextHistory = [...collectedSpecs, option];
    setCollectedSpecs(nextHistory);

    // If turn history reaches 4 passes, launch live app! Otherwise synthesize next pass brief!
    if (nextHistory.length >= 4) {
      executeFinalBuild(nextHistory);
    } else {
      const updatedState = synthesizeRecursiveBuildBrief(currentPrompt, nextHistory);
      setGuidedState(updatedState);
    }
  };

  const executeFinalBuild = async (history: DecisionOption[]) => {
    setIsBuilding(true);
    const compiledBrief = `${currentPrompt}. Specs: ${history.map((h) => h.label).join(' | ')}`;

    try {
      await fetch('/api/lumi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'build', prompt: compiledBrief }),
      });
      AudioFeedbackEngine.playBuildCompleteChime();
    } catch (err) {
      console.error('Build error:', err);
    } finally {
      setIsBuilding(false);
      setPhase('app_stage');
      setPassNumber(1);
    }
  };

  const handleResetToVoice = () => {
    setPhase('voice');
    setCurrentPrompt('');
    setCollectedSpecs([]);
    setGuidedState(null);
    setPassNumber(1);
  };

  const handleSendFollowUp = async (prompt: string) => {
    setIsBuilding(true);
    try {
      await fetch('/api/lumi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'build', prompt }),
      });
      AudioFeedbackEngine.playBuildCompleteChime();
      setPassNumber((prev) => prev + 1);
    } catch (err) {
      console.error('Follow-up error:', err);
    } finally {
      setIsBuilding(false);
    }
  };

  const handleSelectTheme = (theme: ThemePreset) => {
    setActiveThemeId(theme.id);
  };

  if (phase === 'voice') {
    return (
      <VoiceOrbCanvas
        onTranscript={handleVoiceTranscript}
        isProcessing={isBuilding}
      />
    );
  }

  if (phase === 'ab_overlay' && guidedState) {
    return (
      <VoiceAbDecisionOverlay
        question={guidedState.activeProbingCard.question}
        options={guidedState.activeProbingCard.options}
        onSelectOption={handleSelectAbOption}
        onLaunchNow={() => executeFinalBuild(collectedSpecs)}
        userPrompt={currentPrompt}
        recursiveBrief={guidedState.recursiveBrief}
        turnNumber={collectedSpecs.length + 1}
      />
    );
  }

  return (
    <PlayableAppStage
      serverUrl={serverUrl}
      selections={{
        concept: { id: 'voice_app', title: currentPrompt, desc: currentPrompt, iconName: 'game', promptFragment: currentPrompt },
      }}
      onResetDiscovery={handleResetToVoice}
      onSendFollowUp={handleSendFollowUp}
      isBuilding={isBuilding}
      passNumber={passNumber}
    />
  );
};
