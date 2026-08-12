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
  options: [DecisionOption, DecisionOption, DecisionOption, DecisionOption];
}

export interface RecursiveBuildBrief {
  tokenCount: number;
  completenessPercent: number;
  collectedSpecs: DecisionOption[];
  livingMarkdown: string;
  spokenSummary: string;
}

export interface GuidedSpecState {
  active: boolean;
  currentPhase: 'DISCOVERY' | 'SPEC_LOCK' | 'MILESTONE_EXEC' | 'HANDOFF';
  breadboard: BreadboardSpec;
  milestones: Milestone[];
  activeProbingCard: ActiveProbingCard;
  recursiveBrief: RecursiveBuildBrief;
}

export function synthesizeRecursiveBuildBrief(
  prompt: string,
  history: DecisionOption[] = []
): GuidedSpecState {
  const cleanPrompt = prompt.replace(/^(build|create|make|add)\s+/i, '').trim();
  const topic = cleanPrompt
    ? cleanPrompt.charAt(0).toUpperCase() + cleanPrompt.slice(1)
    : 'Interactive Application';

  const turnCount = history.length + 1;
  const tokenCount = Math.min(2400, 180 + history.length * 320);
  const completenessPercent = Math.min(98, Math.round(15 + history.length * 20));

  // Build living markdown specification from accumulated history
  let livingMarkdown = `# Living Build Brief — ${topic}\n\n`;
  livingMarkdown += `**Initial Concept**: "${prompt}"\n`;
  livingMarkdown += `**Context Tokens**: ${tokenCount} | **Completeness**: ${completenessPercent}%\n`;
  livingMarkdown += `**Documentation Suite**: \`/ROADMAP.md\` (Auto-Rolling) | \`/WIKI.md\` (Living Wiki) | \`/ADR.md\` (Architectural Decision Records) | \`.lumi/decision_tree.json\` (Shadow Logs)\n\n`;

  if (history.length > 0) {
    livingMarkdown += `### 📐 Accumulated Specifications (${history.length} Passes):\n`;
    history.forEach((opt, idx) => {
      livingMarkdown += `${idx + 1}. **${opt.label}**: ${opt.description}\n`;
    });
  } else {
    livingMarkdown += `*Awaiting first discovery pass choices...*\n`;
  }

  // Dynamic Spoken Guidance out loud
  const lastChoiceLabel = history.length > 0 ? history[history.length - 1].label : topic;
  const spokenSummary = history.length === 0
    ? `I've initialized your build brief for "${topic}". Let's choose your visual universe!`
    : `Updated your build brief with ${lastChoiceLabel}! Spec is now ${completenessPercent}% complete. Let's decide your next feature!`;

  // Dynamically synthesize probing question and 4 choice cards based on turnCount
  let question = `Pass ${turnCount} Discovery: How should your ${topic} operate?`;

  let optA: DecisionOption = {
    id: `pass_${turnCount}_opt_a`,
    label: `Option A: 80s Cyberpunk Neon ${topic}`,
    description: `Infuse ${cleanPrompt} with glowing violet aesthetics, 60FPS particle physics, and Web Audio SFX.`,
    isDefault: true,
    payload: { turn: turnCount, choice: 'a' },
  };

  let optB: DecisionOption = {
    id: `pass_${turnCount}_opt_b`,
    label: `Option B: Cozy Minimalist ${topic}`,
    description: `Format ${cleanPrompt} with clean dark glass cards, status meters, and real-time search filters.`,
    isDefault: false,
    payload: { turn: turnCount, choice: 'b' },
  };

  let optC: DecisionOption = {
    id: `pass_${turnCount}_opt_c`,
    label: `Option C: Retro 8-Bit Arcade ${topic}`,
    description: `Add chimes sound synthesizer, pixel-art styling, and leaderboard score counter.`,
    isDefault: false,
    payload: { turn: turnCount, choice: 'c' },
  };

  let optD: DecisionOption = {
    id: `pass_${turnCount}_opt_d`,
    label: `Option D: Deep Ocean Telemetry ${topic}`,
    description: `Format with indigo wave animations, live FPS performance gauges, and multi-device matrix sharing.`,
    isDefault: false,
    payload: { turn: turnCount, choice: 'd' },
  };

  if (turnCount === 2) {
    question = `Pass 2 Discovery: Who is the target hero or mascot in your ${topic}?`;
    optA = { id: 'p2_a', label: 'Option A: Cybernetic Pet Companion', description: 'Interactive animated pet helper that cheers on button clicks.', isDefault: true, payload: {} };
    optB = { id: 'p2_b', label: 'Option B: Solo Speed Runner', description: 'Fast-paced player avatar with 60FPS dash controls.', isDefault: false, payload: {} };
    optC = { id: 'p2_c', label: 'Option C: Data Telemetry Analyst', description: 'Analytical dashboard hero with live status charts.', isDefault: false, payload: {} };
    optD = { id: 'p2_d', label: 'Option D: Sound Synthesizer Creator', description: 'Audio creator avatar with pitch controls and sound FX.', isDefault: false, payload: {} };
  } else if (turnCount >= 3) {
    question = `Pass ${turnCount} Discovery: What special superpower should we unlock for your ${topic}?`;
    optA = { id: `p${turnCount}_a`, label: 'Option A: Particle Physics Supercharge', description: 'Add 60FPS particle acceleration and burst effects.', isDefault: true, payload: {} };
    optB = { id: `p${turnCount}_b`, label: 'Option B: Local Wi-Fi Device Share HUD', description: 'Add local network sharing HUD for iPad and mobile.', isDefault: false, payload: {} };
    optC = { id: `p${turnCount}_c`, label: 'Option C: Sound Effect Chime Synthesizer', description: 'Add Web Audio API synthesizer for tactile clicks.', isDefault: false, payload: {} };
    optD = { id: `p${turnCount}_d`, label: 'Option D: Builder Level XP Progress Bar', description: 'Add app level progression banner with XP rewards.', isDefault: false, payload: {} };
  }

  const breadboard: BreadboardSpec = {
    place: `Main ${topic} Stage`,
    affordances: [`View interactive ${cleanPrompt} controls`, 'Tap buttons for live stage action'],
    wiring: ['Button clicks trigger live code mutations', 'Theme variables update stage live'],
  };

  const milestones: Milestone[] = [
    { id: 1, title: `Pass ${turnCount} Brief Evolution`, userValue: 'Living brief expansion', status: 'in_progress' },
    { id: 2, title: 'SessionVfs Monolithic Build', userValue: 'AST code synthesis', status: 'pending' },
  ];

  return {
    active: true,
    currentPhase: 'DISCOVERY',
    breadboard,
    milestones,
    activeProbingCard: {
      question,
      options: [optA, optB, optC, optD],
    },
    recursiveBrief: {
      tokenCount,
      completenessPercent,
      collectedSpecs: history,
      livingMarkdown,
      spokenSummary,
    },
  };
}

export async function syncGuidedSpecToSupabase(
  sessionId: string,
  specState: GuidedSpecState,
  userId?: string
): Promise<boolean> {
  try {
    const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
    if (!isSupabaseConfigured()) return false;

    const supabase = createClient();
    const { error } = await (supabase as any).from('guided_spec_history').insert({
      session_id: sessionId,
      user_id: userId || null,
      completeness_percent: specState.recursiveBrief.completenessPercent,
      collected_specs: specState.recursiveBrief.collectedSpecs,
      living_markdown: specState.recursiveBrief.livingMarkdown,
      breadboard_spec: specState.breadboard,
    });

    return !error;
  } catch {
    return false;
  }
}
