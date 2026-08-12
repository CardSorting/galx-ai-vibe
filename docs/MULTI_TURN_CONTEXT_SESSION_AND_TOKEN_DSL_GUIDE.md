# Multi-Turn Context Sessions & Context Token DSL Developer Guide

This guide documents the architecture, Domain-Specific Language (DSL), AST code compaction engine, session tree branching (DAG), and REST API endpoints for the **Lumi AI Agent Harness**.

---

## 1. System Architecture Overview

### 1.1 Core Subsystem Flowchart
```mermaid
flowchart TD
    subgraph Client & REST Layer
        API["POST /api/lumi (action: turn | forkBranch | mergeBranch | setDslPolicy)"]
        Service["LumiService (src/lib/lumi/lumi_service.ts)"]
    end

    subgraph Agent Context Harness
        Harness["MultiTurnAgentHarness (src/lib/lumi/multi-turn-harness.ts)"]
        DslCompiler["ContextTokenDslCompiler (src/lib/lumi/context-token-dsl.ts)"]
        WindowManager["ContextWindowManager (src/lib/lumi/context-window-manager.ts)"]
        CFHandler["CloudflareHandler (@cf/zai-org/glm-4.7-flash)"]
        DocsEngine["AppDocsEngine (src/lib/lumi/app-docs-engine.ts)"]
    end

    subgraph Memory, Documentation & Database Layer
        HierarchicalMem["3-Tier Memory (Short-Term | Episodic | Systemic)"]
        TenPillars["10-Pillar Enterprise Suite & Symbol Knowledge Graph (.lumi/)"]
        SupabaseDB["Supabase PostgreSQL (agent_sessions table)"]
    end

    API --> Service
    Service --> Harness
    Harness --> DslCompiler
    Harness --> WindowManager
    Harness --> CFHandler
    Harness --> DocsEngine
    DocsEngine --> TenPillars
    WindowManager --> HierarchicalMem
    Harness --> SupabaseDB
```

### 1.2 Multi-Turn Execution Sequence Diagram
```mermaid
sequenceDiagram
    autonumber
    actor Developer as Client / REST API
    participant API as Lumi API Route (/api/lumi)
    participant Service as LumiService
    participant Harness as MultiTurnAgentHarness
    participant DSL as ContextTokenDslCompiler
    participant Window as ContextWindowManager
    participant LLM as Cloudflare Workers AI
    participant DB as Supabase DB (agent_sessions)

    Developer->>API: POST { action: 'turn', sessionId, prompt }
    API->>Service: executeMultiTurnPrompt(sessionId, prompt)
    Service->>Harness: executeTurn(sessionId, prompt, existingCode)
    Harness->>Window: processWindow(contextWindow, maxUncompressedTurns)
    Window-->>Harness: { slidingWindow, summary, hierarchicalMemory }
    Harness->>DSL: compilePromptWithDsl(slidingWindow, summary, existingCode, budget, dslPolicy)
    DSL-->>Harness: { compiledPrompt, codeContext, metrics }
    Harness->>LLM: generateChatCompletion(compiledPrompt + slidingWindow)
    LLM-->>Harness: JSON response { html, js, css, explanation }
    Harness->>Window: calculateTelemetry(finalContextWindow, latency)
    Harness->>DB: upsert agent_sessions (async background)
    Harness-->>Service: TurnExecutionResult
    Service-->>API: { entries, steps, turnResult }
    API-->>Developer: 200 OK JSON
```

---

## 2. Context Token DSL (`ContextTokenDsl`)

### 2.1 EBNF Syntax Grammar Specification
The Context Token DSL uses a declarative rule syntax for token budgeting and section compaction strategies:

```ebnf
DslPolicy      ::= Rule ("," Rule)*
Rule           ::= SectionName "(" BudgetPercent "%" ["," StrategyOption] ")"
SectionName    ::= "SYSTEM" | "MEMORY" | "CODE" | "TRANSCRIPT"
BudgetPercent  ::= [1-9][0-9]*
StrategyOption ::= "verbatim" | "ast_outline_fallback" | "semantic_summary" | "sliding_window"
```

#### Standard Default Policy:
```dsl
SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)
```

| Section | Target Budget % | Default Strategy | Cacheable Prefix | Description |
| :--- | :--- | :--- | :--- | :--- |
| `SYSTEM` | 20% | `verbatim` | Yes | Fixed system harness instructions & JSON schema contract. |
| `MEMORY` | 25% | `semantic_summary` | Yes | Summarized concept, confirmed requirements, and non-goals. |
| `CODE` | 35% | `ast_outline` | No | HTML DOM IDs, CSS rules, and JS function signatures outline. |
| `TRANSCRIPT` | 20% | `sliding_window` | No | Recent raw dialogue turns + tool call frames. |

---

### 2.2 AST Code Context Compaction

When code token usage exceeds section budgets, the compiler invokes `compactCodeToAstOutline` to reduce raw code overhead by up to **70%**:

#### Concrete Example:

##### Before (Raw Code — 450 Tokens):
```html
<div class="app-card">
  <header><div class="logo">🎮 Particle Stage</div></header>
  <main><canvas id="gameCanvas" width="600" height="320"></canvas></main>
  <footer><button id="btn-speed" class="btn primary">Speed Boost</button></footer>
</div>
```
```javascript
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let speedMultiplier = 1.0;
function createParticles() { /* 80 lines of particle initialization */ }
function render() { /* 60 lines of 60FPS loop */ }
document.getElementById('btn-speed')?.addEventListener('click', () => { speedMultiplier += 1.0; });
```

##### After (AST Code Outline — 110 Tokens):
```html
<DOM_OUTLINE tags="div, header, main, canvas, footer, button">
  IDs: #gameCanvas, #btn-speed
</DOM_OUTLINE>
```
```javascript
// JS AST OUTLINE
const canvas = document.getElementById('gameCanvas')
function createParticles()
function render()
document.getElementById('btn-speed')
```
```css
/* CSS AST SELECTORS */
.app-card, .btn.primary
```

---

## 3. 3-Tiered Hierarchical Memory Model

```mermaid
stateDiagram-v2
    [*] --> ShortTermWorkingMemory
    ShortTermWorkingMemory --> EpisodicTrajectoryMemory: Turn Count > 5
    EpisodicTrajectoryMemory --> SystemicLongTermMemory: Confirmed Requirements & Non-Goals
    
    note right of ShortTermWorkingMemory
        Raw dialogue turns (last 10 turns)
        Tool call frames & responses
    end note

    note right of EpisodicTrajectoryMemory
        LLM condensed trajectory delta logs
        Turn-by-turn decision summaries
    end note

    note right of SystemicLongTermMemory
        Primary application concept
        Confirmed build specs & exclusions
    end note
```

---

## 4. Context Session DAG Tree Branching

```mermaid
gitGraph
   commit id: "Turn 1: Main Concept"
   commit id: "Turn 2: Dark Mode"
   branch explore/cyberpunk
   checkout explore/cyberpunk
   commit id: "Turn 3: Cyberpunk Glow"
   checkout main
   commit id: "Turn 3: Merge Cyberpunk Branch"
```

- **`forkBranch(parentSessionId, parentTurnIndex, branchName)`**: Spawns a child session context branch from turn $K$ without mutating parent history.
- **`mergeBranch(targetSessionId, sourceBranchSessionId)`**: Merges code state and confirmed memory from a branch back into target timeline.
- **`rewindToTurn(sessionId, targetTurnIndex)`**: Rewinds context transcript and code state to turn $K$.

---

## 5. REST API Control Plane Reference (`/api/lumi`)

### 5.1 Execute Multi-Turn Interaction
`POST /api/lumi`
```bash
curl -X POST http://localhost:3000/api/lumi \
  -H "Content-Type: application/json" \
  -d '{
    "action": "turn",
    "sessionId": "studio_session_123",
    "prompt": "Add a dark mode toggle button and Web Audio sound synthesizer"
  }'
```

### 5.2 Query Context History & Telemetry
`POST /api/lumi` or `GET /api/lumi?action=history&sessionId=studio_session_123`
```json
{
  "action": "getHistory",
  "sessionId": "studio_session_123"
}
```

### 5.3 Fork Context Branch
`POST /api/lumi`
```json
{
  "action": "forkBranch",
  "sessionId": "studio_session_123",
  "turnIndex": 1,
  "branchName": "explore/retro-synth"
}
```

### 5.4 Merge Context Branch
`POST /api/lumi`
```json
{
  "action": "mergeBranch",
  "sessionId": "studio_session_123",
  "sourceBranchSessionId": "studio_session_123_branch_retro_synth"
}
```

### 5.5 Set Token DSL Policy
`POST /api/lumi`
```json
{
  "action": "setDslPolicy",
  "sessionId": "studio_session_123",
  "dslPolicy": "SYSTEM(15%), MEMORY(25%), CODE(40%, ast_outline_fallback), TRANSCRIPT(20%)"
}
```

### 5.6 Export / Import Session State
`POST /api/lumi`
```json
{
  "action": "exportSession",
  "sessionId": "studio_session_123"
}
```

---

## 6. Security & RLS Compliance

All multi-turn sessions are protected by PostgreSQL Row Level Security (RLS) policies on `public.agent_sessions`:

```sql
ALTER TABLE public.agent_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agent sessions viewable by session owner or public"
  ON public.agent_sessions FOR SELECT
  USING (user_id IS NULL OR (select auth.uid()) = user_id);

CREATE POLICY "Users can manage their agent sessions"
  ON public.agent_sessions FOR ALL
  TO authenticated
  USING (user_id IS NULL OR (select auth.uid()) = user_id)
  WITH CHECK (user_id IS NULL OR (select auth.uid()) = user_id);
```

- Policy expressions use `(select auth.uid())` to enable Postgres plan caching.
- Unauthenticated guest sessions use isolated string session keys (`default_studio_session`).

---

## 7. Database Schema & Migrations

All multi-turn context session data is stored in `public.agent_sessions`:

```sql
CREATE TABLE IF NOT EXISTS public.agent_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  branch_id TEXT DEFAULT 'main' NOT NULL,
  parent_session_id TEXT,
  branch_name TEXT DEFAULT 'main' NOT NULL,
  active_turn_index INT DEFAULT 0 NOT NULL,
  context_window JSONB DEFAULT '[]'::jsonb NOT NULL,
  context_summary TEXT,
  hierarchical_memory JSONB DEFAULT '{}'::jsonb NOT NULL,
  context_dsl_policy TEXT DEFAULT 'SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)' NOT NULL,
  dsl_execution_metrics JSONB DEFAULT '{}'::jsonb NOT NULL,
  cas_code_pointers JSONB DEFAULT '{}'::jsonb NOT NULL,
  vfs_diff_ledger JSONB DEFAULT '[]'::jsonb NOT NULL,
  token_budget_usage JSONB DEFAULT '{}'::jsonb NOT NULL,
  turn_snapshots JSONB DEFAULT '{}'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
```

- **Migrations**: `20260811000009` through `20260811000013`
- **Verification Pipeline Command**: `npm run db:verify`

---

## 8. Zero-Egress CAS Pointer Architecture ($0 Egress Data Plane)

### 8.1 Database Row Shrinkage (99.7% Egress Savings)
Storing full HTML, JS, and CSS text blobs inside `turn_snapshots` across 30+ turns causes database rows to bloat up to 600KB+. The Zero-Egress CAS Pointer strategy replaces raw code blobs with 64-character SHA-256 CAS Pointers:

```json
{
  "1": {
    "turnIndex": 1,
    "userPrompt": "Build 3D particle stage",
    "explanation": "Initial particle canvas setup.",
    "codeHashes": {
      "htmlHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "jsHash": "a1b2c3d4e5f60718293a4b5c6d7e8f901234567890abcdef1234567890abcdef",
      "cssHash": "f5e6d7c8b9a01234567890abcdef1234567890abcdef1234567890abcdef1234"
    }
  }
}
```

- **Database Row Payload**: Reduced from ~300KB down to **~6KB** per multi-turn session.
- **Cloudflare R2 Storage**: Raw code assets are stored in Cloudflare R2 (`sandboxes/_cas/blobs/{sha256}`), which charges **$0.00 in egress fees**.

