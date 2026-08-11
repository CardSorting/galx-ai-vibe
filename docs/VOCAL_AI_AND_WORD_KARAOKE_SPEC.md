# galx.ai — Vocal AI, Word Karaoke & Audio Waveform Engine Specification

This specification details the real-time speech recognition, luminous word karaoke streaming, Web Audio API frequency visualizer, and tactile audio feedback engines powering **galx.ai**.

---

## 📌 Subsystem Overview

```mermaid
flowchart TD
    UserVoice["User Spoken Speech"] --> WebSpeech["Web Speech API (SpeechRecognition)"]
    WebSpeech --> Karaoke["VoiceKaraokeStream.tsx (Word-by-Word Luminous Highlight)"]
    WebSpeech --> Waveform["AudioWaveformVisualizer.tsx (Real-Time 3D Audio Frequency)"]
    WebSpeech --> Agent["AutoAgencyEngine (Dynamic Intent & A/B Card Synthesizer)"]
    Agent --> SpeechAssistant["AgencyVoiceAssistant (SpeechSynthesis / macOS TTS)"]
    Agent --> TactileAudio["AudioFeedbackEngine (Web Audio API Synthesizer Chimes)"]
```

---

## 🎤 Subsystems & Technical Details

### 1. Zero-Friction Speech Recognition (`VoiceOrbCanvas.tsx`)
- Utilizes native `webkitSpeechRecognition` / `SpeechRecognition` with continuous listening and interim results.
- Streams live transcripts to `VoiceKaraokeStream.tsx` for word-by-word luminous karaoke highlighting.

### 2. Real-Time 3D Audio Waveform Visualizer (`AudioWaveformVisualizer.tsx`)
- Binds to `AudioContext` and `AnalyserNode` to sample 64-band frequency spectra.
- Renders glowing neon frequency bars with dynamic height scaling.

### 3. Tactile Audio Feedback Synthesizer (`AudioFeedbackEngine.ts`)
- Synthesizes procedural Web Audio API audio chimes for button taps, option card selections, and pass progression completion.

### 4. Voice Co-Pilot Assistant (`AgencyVoiceAssistant.ts`)
- Operates native `SpeechSynthesis` to speak guided question prompts ("How would you like your app to operate?") out loud.

---

## 🔮 Spoken Dialogue & Multi-Turn Context Harness Integration

1. **Voice-to-Turn Ingestion**: Spoken user transcripts captured by `webkitSpeechRecognition` stream directly into `MultiTurnAgentHarness.executeTurn`, maintaining multi-turn context continuity without requiring keyboard input.
2. **Spoken Requirement Extraction**: The automated low-temperature LLM transcript compaction loop (`summarizeTranscript`) extracts key spoken user directives (e.g., "make the background dark blue with glowing particles") into Systemic Memory (`systemic.confirmedRequirements`), ensuring spoken preferences are preserved across infinite build passes.

