import { DecisionOption } from './auto-agency-engine';

export interface PassState {
  passNumber: number;
  level: number;
  xp: number;
  xpToNextLevel: number;
}

export interface NextPassProposals {
  passNumber: number;
  question: string;
  optionA: DecisionOption;
  optionB: DecisionOption;
}

export class PassProgressionEngine {
  public static calculatePassState(passNumber: number): PassState {
    const xp = passNumber * 250;
    const level = Math.floor(xp / 500) + 1;
    const xpToNextLevel = 500;
    return {
      passNumber,
      level,
      xp: xp % 500,
      xpToNextLevel,
    };
  }

  public static generateNextPassProposals(passNumber: number, topic: string): NextPassProposals {
    const nextPass = passNumber + 1;
    const cleanTopic = topic || 'Interactive App';

    const question = `Pass ${nextPass} Evolution: What superpower should we add to your ${cleanTopic} next?`;

    const optionA: DecisionOption = {
      id: `pass_${nextPass}_opt_a`,
      label: `Option A (Pass ${nextPass}): Boost Physics & Web Audio SFX`,
      description: `Inject 60FPS particle acceleration, sound effects synthesizer, and glowing card animations into ${cleanTopic}.`,
      isDefault: true,
      payload: { pass: nextPass, choice: 'a' },
    };

    const optionB: DecisionOption = {
      id: `pass_${nextPass}_opt_b`,
      label: `Option B (Pass ${nextPass}): Real-Time Search & Telemetry Grid`,
      description: `Add real-time search filtering bar, dark glass theme overrides, and FPS latency performance grid.`,
      isDefault: false,
      payload: { pass: nextPass, choice: 'b' },
    };

    return {
      passNumber: nextPass,
      question,
      optionA,
      optionB,
    };
  }
}
