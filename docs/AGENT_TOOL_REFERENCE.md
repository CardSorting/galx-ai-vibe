# AI Agent Tool API Reference Guide — galx.ai

This document defines the formal Tool & REST API surface for autonomous AI agents (Gemma 4, Antigravity, Claude, Cursor, LangChain, AutoGen) interacting with **galx.ai** (`/Users/bozoegg/Desktop/GALX-AI`).

---

## 📌 Public User Apps REST API (`GET /api/u/[username]/apps`)

Query public user profile details, app catalogs, star counts, and fork metadata.

**Request**:
```http
GET /api/u/alex_dev/apps HTTP/1.1
Host: galx.ai
```

**Response**:
```json
{
  "status": "success",
  "user": {
    "id": "usr_alex",
    "username": "alex_dev",
    "displayName": "Alex Chen",
    "avatarUrl": "https://images.unsplash.com/...",
    "bio": "Creative technologist & generative canvas dev.",
    "stats": {
      "totalApps": 4,
      "totalStars": 342,
      "totalForks": 28,
      "totalViews": 12450
    },
    "badges": ["PRO VIBECODER", "CREATOR"]
  },
  "totalApps": 2,
  "apps": [
    {
      "appId": "app_retro_canvas",
      "appSlug": "retro-canvas-game",
      "title": "3D Retro Particle Stage",
      "ownerUsername": "alex_dev",
      "visibility": "public",
      "starsCount": 142,
      "forksCount": 18,
      "currentPassId": 4
    }
  ],
  "timestamp": 1786361600000
}
```

---

## 🖼️ Dynamic OpenGraph Social Image API (`GET /api/og`)

Renders dynamic SVG preview cards for social link sharing.

**Request**:
```http
GET /api/og?username=alex_dev&slug=retro-canvas-game HTTP/1.1
Host: galx.ai
```

**Response**: `Content-Type: image/svg+xml`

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

## 🌐 User Ownership Service API (`user-ownership.ts`)

```typescript
import { userOwnershipService } from '@/lib/lumi/user-ownership';

// Get profile
const profile = userOwnershipService.getUser('alex_dev');

// Get owner apps
const apps = userOwnershipService.getAppsByOwner('alex_dev');

// Fork app
const forked = userOwnershipService.forkApp('alex_dev', 'retro-canvas-game', 'sara_vibes');

// Transfer ownership
const result = userOwnershipService.transferOwnership('retro-canvas-game', 'alex_dev', 'sara_vibes');

// Get provenance tree
const lineage = userOwnershipService.getForkTree('alex_dev', 'retro-canvas-game');
```

---

## ⚡ Agent Dev Environment Sandbox API (`GET/POST /api/sandbox`)

High-performance Content-Addressable Storage (CAS) sandbox interface for autonomous AI coding agents.

### 1. Token-Compact Workspace Context Brief (`GET /api/sandbox?action=get_agent_brief`)
**Request**:
```http
GET /api/sandbox?action=get_agent_brief&username=alex_dev&appSlug=retro-canvas-game HTTP/1.1
Host: galx.ai
```

**Response**:
```json
{
  "success": true,
  "brief": {
    "username": "alex_dev",
    "appSlug": "retro-canvas-game",
    "version": 4,
    "casRootHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "fileCount": 3,
    "totalSizeBytes": 4512,
    "symbolCount": 8,
    "fileTree": [
      { "path": "index.html", "size": 912, "sha256": "a1b2c3...", "updatedAt": 1786361600000 },
      { "path": "app.js", "size": 2450, "sha256": "d4e5f6...", "updatedAt": 1786361600000 },
      { "path": "style.css", "size": 1150, "sha256": "g7h8i9...", "updatedAt": 1786361600000 }
    ]
  }
}
```

### 2. AST Symbol Graph Index Lookup (`GET /api/sandbox?action=get_agent_symbol_map`)
**Request**:
```http
GET /api/sandbox?action=get_agent_symbol_map&username=alex_dev&appSlug=retro-canvas-game HTTP/1.1
Host: galx.ai
```

**Response**:
```json
{
  "success": true,
  "symbolMap": {
    "username": "alex_dev",
    "appSlug": "retro-canvas-game",
    "updatedAt": 1786361600000,
    "symbols": [
      { "name": "createParticles", "kind": "function", "path": "/app.js", "signature": "function createParticles()" },
      { "name": "render", "kind": "function", "path": "/app.js", "signature": "function render()" }
    ]
  }
}
```

### 3. Speculative Branch Management (`POST /api/sandbox`)
- `action: "create_branch"`: Creates zero-copy branch `{ branchName: "spec_tailwind_v4" }`.
- `action: "merge_branch"`: Promotes speculative branch manifest to `latest`.
- `action: "abort_branch"`: Discards speculative branch.

---

## 🧩 Standalone Web Component (`galx-app.js`)

```html
<script type="module" src="https://galx.ai/widget/galx-app.js"></script>
<galx-app username="alex_dev" slug="retro-canvas-game" width="100%" height="600px"></galx-app>
```

