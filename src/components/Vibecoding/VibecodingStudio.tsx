'use client';

import React, { useState } from 'react';
import { VoiceOrbCanvas } from './VoiceOrbCanvas';
import { VoiceAbDecisionOverlay } from './VoiceAbDecisionOverlay';
import { PlayableAppStage } from './PlayableAppStage';
import { DecisionOption } from '@/lib/lumi/auto-agency-engine';
import { AudioFeedbackEngine } from './AudioFeedbackEngine';
import { ThemePreset } from './ThemePresetBar';

export interface ChatTurn {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface PendingAbQuestion {
  question: string;
  optionA: DecisionOption;
  optionB: DecisionOption;
}

export const VibecodingStudio: React.FC = () => {
  const [phase, setPhase] = useState<'voice' | 'ab_overlay' | 'app_stage'>('voice');
  const [isBuilding, setIsBuilding] = useState(false);
  const [serverUrl, setServerUrl] = useState<string>('/api/lumi?file=/index.html');
  const [activeThemeId, setActiveThemeId] = useState<string>('cyberpunk');
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [abQuestion, setAbQuestion] = useState<PendingAbQuestion | null>(null);
  const [passNumber, setPassNumber] = useState<number>(1);

  const handleVoiceTranscript = async (spokenText: string) => {
    if (!spokenText.trim()) return;
    setIsBuilding(true);
    setCurrentPrompt(spokenText);

    try {
      const res = await fetch('/api/lumi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'build', prompt: spokenText }),
      });
      const data = await res.json();
      AudioFeedbackEngine.playBuildCompleteChime();

      if (data.guidedSpec && data.guidedSpec.activeProbingCard) {
        const probingCard = data.guidedSpec.activeProbingCard;
        const [optA, optB] = probingCard.options;
        setAbQuestion({
          question: probingCard.question,
          optionA: optA,
          optionB: optB,
        });
      } else {
        const fallbackTopic = spokenText.charAt(0).toUpperCase() + spokenText.slice(1);
        setAbQuestion({
          question: `How would you like to format your ${fallbackTopic}?`,
          optionA: {
            id: 'opt_a',
            label: `Option A: Interactive ${fallbackTopic} Stage`,
            description: `Enhance ${spokenText} with dynamic animations and sound effects.`,
            isDefault: true,
            payload: {},
          },
          optionB: {
            id: 'opt_b',
            label: `Option B: Minimalist ${fallbackTopic} Dashboard`,
            description: `Format ${spokenText} with clean data cards and search filters.`,
            isDefault: false,
            payload: {},
          },
        });
      }

      setPhase('ab_overlay');
    } catch (err) {
      console.error('Voice build error:', err);
      setPhase('app_stage');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleSelectAbOption = async (option: DecisionOption) => {
    AudioFeedbackEngine.playMilestoneChime();
    setIsBuilding(true);
    setAbQuestion(null);

    const followUpPrompt = `${currentPrompt}. Choice selected: ${option.label} - ${option.description}`;

    try {
      await fetch('/api/lumi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'build', prompt: followUpPrompt }),
      });
      AudioFeedbackEngine.playBuildCompleteChime();
    } catch (err) {
      console.error('A/B decision build error:', err);
    } finally {
      setIsBuilding(false);
      setPhase('app_stage');
      setPassNumber(1);
    }
  };

  const handleResetToVoice = () => {
    setPhase('voice');
    setCurrentPrompt('');
    setAbQuestion(null);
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

  if (phase === 'ab_overlay' && abQuestion) {
    return (
      <VoiceAbDecisionOverlay
        question={abQuestion.question}
        optionA={abQuestion.optionA}
        optionB={abQuestion.optionB}
        onSelectOption={handleSelectAbOption}
        userPrompt={currentPrompt}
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
      onSelectTheme={handleSelectTheme}
      activeThemeId={activeThemeId}
      passNumber={passNumber}
    />
  );
};
