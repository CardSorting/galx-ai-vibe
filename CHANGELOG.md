# Changelog — DreamBees AI

All notable changes to **DreamBees AI — Pure Voice Studio** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.4.0] - 2026-08-10

### Added
- **Intercom Fin AI Floating Messenger**: Added floating AI agent widget mirroring Intercom Fin 2026 styling (`#5C24FF` to `#0057FF` signature gradient, Royal Blue user bubbles, and `Fin is typing...` animation wave).
- **AST Code Diff Inspector Modal**: Added interactive AST code diff viewer displaying live SessionVfs additions (`+`) on Pass Evolution cards.
- **Global Keyboard Hotkey (`[Cmd + K]`)**: Added `[Cmd + K]` global hotkey toggling and `[Esc]` modal closing.
- **1-Tap Quick Action Suggestion Chips**: Added 1-tap quick action chips (`✨ Add Dark Mode`, `🔊 Synthesize SFX`, `📊 Add Leaderboard`) above the input capsule.
- **Voice Sound Toggle & Draft Memory**: Added header mute button (`🔊 / 🔇`) and `localStorage` draft memory restoration.

## [1.0.0] - 2026-08-10

### Added
- **Pure Voice Orb Stage (`VoiceOrbCanvas.tsx`)**: Zen 3D glowing voice orb interface with automatic speech recognition (`SpeechRecognition`) and Web Audio API waveforms.
- **Word-by-Word Karaoke Highlight Stream (`VoiceKaraokeStream.tsx`)**: Luminous real-time speech text highlighting.
- **Dynamic A/B Choice Cards Synthesizer (`auto-agency-engine.ts`)**: Real-time intent parsing that synthesizes bespoke Option A and Option B decision cards for any arbitrary prompt with ZERO hardcoded fallbacks.
- **Infinite Pass Progression Engine (`pass-progression-engine.ts`)**: Pass counter, builder level XP calculator (`+250 XP` per pass), and automatic Pass $N+1$ proposal deck.
- **Monolithic VFS API Route (`src/app/api/lumi/route.ts`)**: Sub-millisecond SessionVfs code compilation and AST mutation.
- **Enterprise Documentation Suite**: Full architecture spec, comparison matrix, CONTRIBUTING guide, SECURITY policy, CODE_OF_CONDUCT, and AGENT_TOOL_REFERENCE.

---

## [0.1.0] - 2026-08-09

### Initial Release
- Initial Next.js 16 bootstrap and basic Vibecoding studio components.
