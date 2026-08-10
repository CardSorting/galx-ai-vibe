# Package & Component Mapping Matrix — DreamBees AI

This matrix maps legacy micro-packages from legacy monolithic codebases to the unified **Next.js 16 Pure Voice Studio Subsystem Architecture** in **DreamBees AI**.

---

## 📊 Subsystem & Component Mapping Matrix

| Subsystem Domain | Legacy Monorepo Path (`pi-main`) | DreamBees AI Unified File | Responsibility |
|---|---|---|---|
| **Voice Orb Stage** | `packages/coding-agent/src/core/prompt.ts` | [VoiceOrbCanvas.tsx](file:///Users/bozoegg/Desktop/DreamBeesAI/src/components/Vibecoding/VoiceOrbCanvas.tsx) | Zen 3D glowing voice orb interface with automatic speech recognition |
| **Karaoke Speech Stream** | N/A | [VoiceKaraokeStream.tsx](file:///Users/bozoegg/Desktop/DreamBeesAI/src/components/Vibecoding/VoiceKaraokeStream.tsx) | Real-time word-by-word luminous text highlighting |
| **Audio Frequency Waveform** | N/A | [AudioWaveformVisualizer.tsx](file:///Users/bozoegg/Desktop/DreamBeesAI/src/components/Vibecoding/AudioWaveformVisualizer.tsx) | Dynamic 3D audio frequency canvas visualizer |
| **Speech Assistant** | N/A | [AgencyVoiceAssistant.ts](file:///Users/bozoegg/Desktop/DreamBeesAI/src/components/Vibecoding/AgencyVoiceAssistant.ts) | macOS SpeechSynthesis & Web Speech API TTS wrapper |
| **Audio Feedback Chimes** | N/A | [AudioFeedbackEngine.ts](file:///Users/bozoegg/Desktop/DreamBeesAI/src/components/Vibecoding/AudioFeedbackEngine.ts) | Web Audio API start bing & milestone chime synthesizer |
| **Dynamic A/B Overlay** | `packages/coding-agent/src/core/agent-session.ts` | [VoiceAbDecisionOverlay.tsx](file:///Users/bozoegg/Desktop/DreamBeesAI/src/components/Vibecoding/VoiceAbDecisionOverlay.tsx) | Agent-synthesized 2-card A/B choice overlay |
| **Dynamic Intent Engine** | `packages/coding-agent/src/core/monolith.ts` | [auto-agency-engine.ts](file:///Users/bozoegg/Desktop/DreamBeesAI/src/lib/lumi/auto-agency-engine.ts) | Intent parsing & A/B question synthesizer |
| **Pass Progression Engine** | N/A | [pass-progression-engine.ts](file:///Users/bozoegg/Desktop/DreamBeesAI/src/lib/lumi/pass-progression-engine.ts) | Pass counter, builder level & XP calculator |
| **Playable App Stage** | N/A | [PlayableAppStage.tsx](file:///Users/bozoegg/Desktop/DreamBeesAI/src/components/Vibecoding/PlayableAppStage.tsx) | Full-screen live app stage reveal |
| **Monolithic VFS API** | `packages/coding-agent/src/core/session-runtime.ts` | [route.ts](file:///Users/bozoegg/Desktop/DreamBeesAI/src/app/api/lumi/route.ts) | Monolithic VFS build endpoint |
