# AI Agent Tool API Reference Guide

This document defines the formal Tool API surface for autonomous AI agents (Gemma 4, Antigravity, Claude, Cursor, LangChain, AutoGen) interacting with **DreamBees AI — Pure Voice Studio** (`/Users/bozoegg/Desktop/DreamBeesAI`).

---

## 📌 Monolithic VFS Endpoint (`POST /api/lumi`)

### Action: `build`
Synthesizes monolithic HTML5/JS application code in the in-memory `SessionVfs` and returns dynamic guided spec A/B cards.

**Request Payload**:
```json
{
  "action": "build",
  "prompt": "Build a 3D particle arcade game with speed boost"
}
```

**Response Payload**:
```json
{
  "entries": [
    { "path": "/index.html", "content": "...", "updatedAt": 1786361600000 },
    { "path": "/app.js", "content": "...", "updatedAt": 1786361600000 },
    { "path": "/style.css", "content": "...", "updatedAt": 1786361600000 }
  ],
  "steps": [
    { "id": "step_1", "role": "Architect", "title": "Architecting Project Structure", "detail": "Analyzing prompt...", "timestamp": 1786361600000, "status": "completed" }
  ],
  "guidedSpec": {
    "active": true,
    "currentPhase": "MILESTONE_EXEC",
    "breadboard": {
      "place": "Main 3D Particle Arcade Game Stage",
      "affordances": ["View interactive controls", "Tap buttons"],
      "wiring": ["Button clicks update stage live"]
    },
    "activeProbingCard": {
      "question": "How would you like your 3D Particle Arcade Game to operate?",
      "options": [
        {
          "id": "opt_a",
          "label": "Option A: Interactive Stage",
          "description": "Enhance with particle animations and sound effects.",
          "isDefault": true,
          "payload": { "choice": "option_a" }
        },
        {
          "id": "opt_b",
          "label": "Option B: Minimalist Dashboard",
          "description": "Format with clean data cards and search filters.",
          "isDefault": false,
          "payload": { "choice": "option_b" }
        }
      ]
    }
  }
}
```

---

### Action: `getFile`
Retrieves single file content from in-memory SessionVfs.

**Request Payload**:
```json
{
  "action": "getFile",
  "path": "/index.html"
}
```

---

## 🔮 Voice Synthesis Hook (`AgencyVoiceAssistant.ts`)

```typescript
import { AgencyVoiceAssistant } from '@/components/Vibecoding/AgencyVoiceAssistant';

// Enable speech output
AgencyVoiceAssistant.setEnabled(true);

// Speak message out loud via macOS SpeechSynthesis / Web Speech API
AgencyVoiceAssistant.speak('Welcome to DreamBees AI!');
```

---

## ⚡ Pass Progression Engine (`pass-progression-engine.ts`)

```typescript
import { PassProgressionEngine } from '@/lib/lumi/pass-progression-engine';

// Calculate builder level and XP for pass N
const state = PassProgressionEngine.calculatePassState(1);
// -> { passNumber: 1, level: 1, xp: 250, xpToNextLevel: 500 }

// Generate proposals for pass N+1
const proposals = PassProgressionEngine.generateNextPassProposals(1, 'Particle Game');
```
