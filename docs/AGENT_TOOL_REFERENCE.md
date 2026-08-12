# AI Agent Tool API Reference Guide — galx.ai

This document defines the formal Tool & REST API surface for autonomous AI agents (Gemma 4, Antigravity, Claude, Cursor, LangChain, AutoGen) interacting with **galx.ai** (`/Users/bozoegg/Desktop/GALX-AI`).

---

## 🚢 Programmatic Admin Shipping API (`POST /api/admin/ship`)

Autonomous agents can ship HTML/JS code bundles, single files, or directory trees to galx.ai sandboxes programmatically.

### Zero-Config Manifest Shipping (`galx.config.json`):
Autonomous agents can place a `galx.config.json` file in their working directory and run `npx tsx scripts/ship-app.ts` without flags:
```json
{
  "name": "ai-generated-synth",
  "title": "AI Autonomous WebGL Synth",
  "category": "Interactive Art",
  "dir": "./dist",
  "apiKey": "galx_dev_YOUR_DEVELOPER_KEY"
}
```

### CLI Agent Invocation:
```bash
# Auto-detects galx.config.json in current directory
npx tsx scripts/ship-app.ts

# Explicit flags with Developer API Key
npx tsx scripts/ship-app.ts --title "AI Agent App" --dir "./dist" --api-key "galx_dev_..."

# Revert app to previous revision pass
npx tsx scripts/ship-app.ts --slug "ai-generated-synth" --rollback 1
```

### TypeScript SDK Invocation:
```typescript
import { AdminShipClient } from '@/lib/admin/ship-client';

const client = new AdminShipClient({ apiKey: process.env.GALX_DEV_API_KEY });
const result = await client.shipVfsBundle('Autonomous Agent Experiment', {
  'index.html': '<html><body><h1>Agent App</h1></body></html>'
});
```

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

## 🔮 Multi-Turn Context Session & Token DSL Engine (`POST /api/lumi`)

Autonomous AI agents (Gemma 4, Antigravity, Claude, Cursor) can manage multi-turn session histories, token DSL policies, and context tree branches programmatically.

### 1. Execute Multi-Turn Turn (`action: turn`)
**Request**:
```json
{
  "action": "turn",
  "sessionId": "agent_session_456",
  "prompt": "Add Web Audio API synth and dark mode toggle"
}
```

**Response**:
```json
{
  "turnResult": {
    "sessionId": "agent_session_456",
    "branchId": "main",
    "turnIndex": 2,
    "explanation": "Added AudioContext synthesizer and theme toggle listener.",
    "tokenBudget": { "maxContextTokens": 131072, "usedPromptTokens": 1450, "percentBudgetUsed": 1 },
    "telemetry": { "compressionRatio": 1.4, "cacheablePrefixTokens": 280, "estimatedCacheHitRatio": 0.85, "turnLatencyMs": 140 },
    "dslMetrics": { "policyString": "SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)", "tokensSavedByDsl": 320, "appliedCodeStrategy": "verbatim" }
  }
}
```

### 2. Fork Context Tree Branch (`action: forkBranch`)
Spawns a child session context branch from turn $K$ without mutating parent timeline.
**Request**:
```json
{
  "action": "forkBranch",
  "sessionId": "agent_session_456",
  "turnIndex": 1,
  "branchName": "explore/cyberpunk"
}
```

### 3. Merge Context Tree Branch (`action: mergeBranch`)
Merges code state & confirmed memory back into target timeline.
**Request**:
```json
{
  "action": "mergeBranch",
  "sessionId": "agent_session_456",
  "sourceBranchSessionId": "agent_session_456_branch_cyberpunk"
}
```

### 4. Configure Context Token DSL Policy (`action: setDslPolicy`)
**Request**:
```json
{
  "action": "setDslPolicy",
  "sessionId": "agent_session_456",
  "dslPolicy": "SYSTEM(15%), MEMORY(25%), CODE(40%, ast_outline_fallback), TRANSCRIPT(20%)"
}
```

### 5. Export / Import Session State (`action: exportSession` / `importSession`)
**Export Request**:
```json
{ "action": "exportSession", "sessionId": "agent_session_456" }
```
**Import Request**:
```json
{ "action": "importSession", "sessionId": "agent_session_456", "sessionJson": "{...}" }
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

## 📚 LUMI Agent 10-Pillar Enterprise Documentation & Knowledge Graph API (`GET /api/lumi`)

Autonomous AI agents can query the complete 10-pillar enterprise documentation suite, real-time health telemetry report, and AST symbol knowledge graph:

### 1. Fetch 10-Pillar Documentation Suite (`GET /api/lumi?action=docs`)
Returns `/ROADMAP.md`, `/WIKI.md`, `/ARCHITECTURE.md`, `/REQUIREMENTS.md`, `/ADR.md`, `/SECURITY.md`, `/CHANGELOG.md`, `/API.md`, `/TESTING.md`, and `/DEPLOYMENT.md`.

### 2. Fetch Automated Health Telemetry Report (`GET /api/lumi?action=health`)
Returns `.lumi/health_report.json` detailing Maintainability Index, 60 FPS compliance, CSS token coverage, and security audit status.

### 3. Fetch AST Symbol Cross-Reference Knowledge Graph (`GET /api/lumi?action=knowledge_graph`)
Returns `.lumi/knowledge_graph.json` indexing DOM element selectors in `index.html` <-> JS event handlers in `app.js` <-> HSL CSS tokens in `style.css` <-> ADR references in `symbolBindings`.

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

## 🛠️ Automated Infrastructure & Deployment CLI Commands

Agents executing shell tools can run these automated workspace lifecycle commands:

```bash
# 1. Cloudflare DNS Automated Setup (@, www, *, pub-r2, cname)
CLOUDFLARE_API_TOKEN="your_cf_api_token" npm run dns:setup

# 2. Supabase PostgreSQL Schema Migration Push
npm run db:deploy

# 3. Vercel Production Deployment
npx vercel --prod
```

---

## 🧩 Standalone Web Component (`galx-app.js`)

```html
<script type="module" src="https://galx.ai/widget/galx-app.js"></script>
<galx-app username="alex_dev" slug="retro-canvas-game" width="100%" height="600px"></galx-app>
```

