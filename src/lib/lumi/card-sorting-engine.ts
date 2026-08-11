export interface DiscoveryOption {
  id: string;
  title: string;
  desc: string;
  iconName: 'game' | 'audio' | 'chart' | 'notes' | 'neon' | 'sunset' | 'glass' | 'pastel' | 'speed' | 'search' | 'star' | 'color' | 'pet' | 'balloons' | 'sound' | 'stats';
  promptFragment: string;
}

export interface DiscoveryCard {
  id: number;
  stepTitle: string;
  question: string;
  subtitle: string;
  options: DiscoveryOption[];
}

export interface CardSelectionState {
  currentStep: number; // 0: Concept, 1: Theme, 2: Action, 3: Superpower, 4: Revealed App
  selections: {
    concept?: DiscoveryOption;
    theme?: DiscoveryOption;
    action?: DiscoveryOption;
    superpower?: DiscoveryOption;
  };
}

export const DISCOVERY_CARDS: DiscoveryCard[] = [
  {
    id: 1,
    stepTitle: 'Step 1 of 4',
    question: 'What world are we creating today?',
    subtitle: 'Pick the kind of app you want your AI agency to build for you:',
    options: [
      { id: 'arcade', title: '🎮 Retro Arcade Game', desc: '60FPS particle visualizer stage with speed controls', iconName: 'game', promptFragment: 'Build a retro 3D particle visualizer arcade game' },
      { id: 'audio', title: '🎵 Audio Synth Studio', desc: 'Neon sound visualizer with pitch sliders and Web Audio SFX', iconName: 'audio', promptFragment: 'Build a neon dark mode audio synth visualizer studio' },
      { id: 'dashboard', title: '📊 Smart Stats Dashboard', desc: 'Interactive telemetry cards with performance meters', iconName: 'chart', promptFragment: 'Create a dark mode interactive data stats dashboard' },
      { id: 'notes', title: '📝 Magic Notebook', desc: 'Notes app with real-time stats and star ratings', iconName: 'notes', promptFragment: 'Create a dark mode notes app with search bar and star ratings' },
    ],
  },
  {
    id: 2,
    stepTitle: 'Step 2 of 4',
    question: 'How should your app look & feel?',
    subtitle: 'Choose a visual aesthetic theme for your cards and buttons:',
    options: [
      { id: 'neon', title: '✨ Neon Cyberpunk Glow', desc: 'Luminous cyan & magenta neon accents with glassmorphism', iconName: 'neon', promptFragment: 'Apply a luminous cyan & magenta neon cyberpunk theme' },
      { id: 'sunset', title: '🎨 Vaporwave Sunset', desc: 'Warm retro purple & orange sunset gradients', iconName: 'sunset', promptFragment: 'Apply a retro vaporwave sunset gradient theme' },
      { id: 'glass', title: '🌙 Dark Glass Matrix', desc: 'Minimalist dark obsidian cards with glowing borders', iconName: 'glass', promptFragment: 'Apply a dark glassmorphism obsidian theme' },
      { id: 'pastel', title: '🎈 Playful Vibrant Glow', desc: 'Bright playful colors with bouncy interactive buttons', iconName: 'pastel', promptFragment: 'Apply a bright playful colorful theme' },
    ],
  },
  {
    id: 3,
    stepTitle: 'Step 3 of 4',
    question: 'What is the main thing users will do?',
    subtitle: 'Select the primary interactive superpower feature:',
    options: [
      { id: 'speed', title: '⚡ Tap for Speed & FX', desc: 'Click buttons to boost particle velocity and trigger FX', iconName: 'speed', promptFragment: 'Add speed boost and particle velocity controls' },
      { id: 'search', title: '🔍 Real-Time Search & Filter', desc: 'Type in a search bar to instantly filter cards on stage', iconName: 'search', promptFragment: 'Add a real-time search bar to filter elements' },
      { id: 'star', title: '⭐ Earn Star Points', desc: 'Tap elements to earn shiny gold stars and track high scores', iconName: 'star', promptFragment: 'Add a star counter that rewards points on clicks' },
      { id: 'color', title: '🎨 Shift Colors & Waves', desc: 'Cycle background hue themes and wave animations', iconName: 'color', promptFragment: 'Add color shift and wave animation controls' },
    ],
  },
  {
    id: 4,
    stepTitle: 'Step 4 of 4',
    question: 'Pick a magic superpower feature!',
    subtitle: 'Choose the final special surprise element for your app:',
    options: [
      { id: 'pet', title: '🐶 Cute Pet Helper', desc: 'An animated buddy that cheers whenever you tap buttons', iconName: 'pet', promptFragment: 'Add a cute animated pet buddy that cheers on button clicks' },
      { id: 'balloons', title: '🎈 Floating Party Balloons', desc: 'Pop interactive balloons floating across the canvas', iconName: 'balloons', promptFragment: 'Add floating colorful party balloons with pop animations' },
      { id: 'sound', title: '🔊 Happy Sound Effects', desc: 'Synthesize Web Audio happy chimes on every interaction', iconName: 'sound', promptFragment: 'Add Web Audio synthesizer happy chime sound effects' },
      { id: 'stats', title: '📊 Live Telemetry Grid', desc: 'Display a 60FPS frame rate and latency performance bar', iconName: 'stats', promptFragment: 'Add a telemetry stats grid displaying FPS and status' },
    ],
  },
];

export function compileFinalPrompt(selections: CardSelectionState['selections']): string {
  const parts: string[] = [];
  if (selections.concept) parts.push(selections.concept.promptFragment);
  if (selections.theme) parts.push(selections.theme.promptFragment);
  if (selections.action) parts.push(selections.action.promptFragment);
  if (selections.superpower) parts.push(selections.superpower.promptFragment);

  return parts.length > 0
    ? parts.join('. ')
    : 'Build a sleek retro canvas game with 60FPS particle effects and neon dark theme';
}

export async function syncDiscoverySelectionsToSupabase(
  sessionId: string,
  selections: CardSelectionState['selections'],
  userId?: string
): Promise<boolean> {
  try {
    const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
    if (!isSupabaseConfigured()) return false;

    const compiledPrompt = compileFinalPrompt(selections);
    const supabase = createClient();
    const { error } = await (supabase as any).from('user_discovery_selections').insert({
      session_id: sessionId,
      user_id: userId || null,
      concept_option: selections.concept || null,
      theme_option: selections.theme || null,
      action_option: selections.action || null,
      superpower_option: selections.superpower || null,
      compiled_prompt: compiledPrompt,
    });

    return !error;
  } catch {
    return false;
  }
}
