export interface BreadboardSpec {
  place: string;
  affordances: string[];
  wiring: string[];
}

export interface Milestone {
  id: number;
  title: string;
  userValue: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface DecisionOption {
  id: string;
  label: string;
  description: string;
  isDefault: boolean;
  payload: Record<string, any>;
}

export interface ActiveProbingCard {
  question: string;
  options: [DecisionOption, DecisionOption];
}

export interface GuidedSpecState {
  active: boolean;
  currentPhase: 'DISCOVERY' | 'SPEC_LOCK' | 'MILESTONE_EXEC' | 'HANDOFF';
  breadboard: BreadboardSpec;
  milestones: Milestone[];
  activeProbingCard: ActiveProbingCard;
}

export function parseGuidedSpecOutput(rawText: string): GuidedSpecState {
  const cleanPrompt = rawText.replace(/^(build|create|make|add)\s+/i, '').trim();

  // Extract core subject/topic dynamically from prompt
  const topic = cleanPrompt.length > 0
    ? cleanPrompt.charAt(0).toUpperCase() + cleanPrompt.slice(1)
    : 'Interactive Application';

  // Pure dynamic A/B question synthesis without hardcoded domain lists!
  const question = `How would you like your ${topic} to operate?`;

  const optionA: DecisionOption = {
    id: 'opt_a',
    label: `Option A: Interactive ${topic} Stage`,
    description: `Enhance ${cleanPrompt || 'app'} with dynamic animations, responsive controls, and Web Audio SFX.`,
    isDefault: true,
    payload: { choice: 'option_a', text: `Option A for ${topic}` },
  };

  const optionB: DecisionOption = {
    id: 'opt_b',
    label: `Option B: Minimalist ${topic} Dashboard`,
    description: `Format ${cleanPrompt || 'app'} with clean data cards, real-time search filters, and status meters.`,
    isDefault: false,
    payload: { choice: 'option_b', text: `Option B for ${topic}` },
  };

  const breadboard: BreadboardSpec = {
    place: `Main ${topic} Stage`,
    affordances: [
      `View interactive ${cleanPrompt} controls`,
      'Tap buttons to trigger stage actions',
    ],
    wiring: [
      'Button clicks update stage elements live',
      'Theme controls shift visual variables',
    ],
  };

  const milestones: Milestone[] = [
    { id: 1, title: `Spec Lock for ${topic}`, userValue: 'Visual spec lock', status: 'completed' },
    { id: 2, title: `Core ${topic} Interactivity`, userValue: 'Interactivity build', status: 'in_progress' },
    { id: 3, title: 'Asset Styling & Edge Case Armor', userValue: 'Visual hardening', status: 'pending' },
  ];

  return {
    active: true,
    currentPhase: 'MILESTONE_EXEC',
    breadboard,
    milestones,
    activeProbingCard: {
      question,
      options: [optionA, optionB],
    },
  };
}
