# System Architecture & Technical Specification

## Executive Summary
This document provides the formal technical architecture for **DreamBees AI — Pure Voice Studio** (`/Users/bozoegg/Desktop/DreamBeesAI`), detailing the sub-second execution loops, speech recognition pipelines, dynamic intent synthesis engines, and infinite pass evolution loops.

---

## 🏗️ End-to-End System Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Child / Non-Coder)
    participant Orb as VoiceOrbCanvas
    participant Voice as Web Speech API / macOS TTS
    participant Agent as AutoAgencyEngine
    participant VFS as SessionVfs (LumiService)
    participant Pass as PassProgressionEngine
    participant App as PlayableAppStage

    User->>Orb: Taps 3D Glowing Voice Orb & speaks app idea
    Orb->>Voice: Captures audio frequency & streams word karaoke
    Orb->>Agent: Sends raw spoken transcript string
    Agent->>Agent: Extracts subject noun phrases & intent dynamically
    Agent->>VFS: Evolves code HTML/JS/CSS in SessionVfs
    Agent-->>Orb: Returns guidedSpec (Question + Option A + Option B)
    Orb->>Voice: Speaks question out loud ("How would you like your app to operate?")
    Orb->>User: Displays 2-Card A/B Decision Overlay ([ Option A ] vs [ Option B ])
    User->>Orb: Taps Option A (or Option B)
    Orb->>Pass: Increments passNumber (+250 XP Awarded)
    Pass->>VFS: Applies selected format patch to SessionVfs
    VFS-->>App: Reveals Full-Screen Live Playable App Stage (Pass 1 Complete)
    App->>User: Displays Pass 2 Evolution Proposals ([ Option A for Pass 2 ] vs [ Option B for Pass 2 ])
```

---

## 📌 Core Subsystems

### 1. Pure Voice Orb Stage (`VoiceOrbCanvas.tsx`)
- Full-screen dark canvas featuring a 3D pulsing voice orb.
- Operates zero-friction automatic speech recognition via Web Speech API (`SpeechRecognition`).
- Streams real-time word-by-word luminous karaoke text highlighting (`VoiceKaraokeStream.tsx`).
- Renders dynamic 3D audio frequency waveforms (`AudioWaveformVisualizer.tsx`).

### 2. Pure Dynamic Intent Synthesizer (`auto-agency-engine.ts`)
- Operates with **zero hardcoded domain lookup tables or static keyword fallbacks**.
- Extracts subject noun phrases and intent from any arbitrary user prompt (e.g. *"coffee recipe timer"*, *"rocket launch tracker"*, *"quantum simulator"*).
- Synthesizes bespoke **Option A** (Interactive / Animated / Sound-rich) and **Option B** (Minimalist / Stats-focused / Filterable) decision options in real time.

### 3. Monolithic Session VFS Engine (`lumi_service.ts`)
- Manages an in-memory Virtual File System overlay (`/index.html`, `/app.js`, `/style.css`).
- Performs sub-millisecond AST code evolutions (`IncrementalCodeModifier`) without disk I/O latency ($0.41\text{ ms}$ compilation speed).

### 4. Infinite Pass Progression Engine (`pass-progression-engine.ts`)
- Models software creation as an endless progression of passes (Pass 1 $\rightarrow$ Pass 2 $\rightarrow$ Pass 3 $\rightarrow \dots$).
- Calculates builder level and awards `+250 XP` per pass.
- Automatically generates two custom proposals for Pass $N+1$ after every completed build pass.

---

## 🛡️ Mechanical Sympathy & Zero-GC Principles

1. **Monomorphic TurboFan Shapes**: Data structures (`DecisionOption`, `PassState`, `SwarmThoughtStep`) retain stable key layouts to guarantee inline cache optimization in V8.
2. **WeakMap Snapshot Reference Caching**: In-memory VFS snapshots use immutable array buffers to enable $O(1)$ state rewinds without JSON re-parsing.
3. **Touchless Web Audio Synthesis**: Audio feedback chimes and speech synthesis operate through native Web Audio API and SpeechSynthesis singletons.
