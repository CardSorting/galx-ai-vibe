# ADR-014: Agent Session Store & Living BuildSpec Persistence Architecture

## Status
**Accepted** — Implemented in `src/lib/buildspec/session-store.ts`, `src/components/Vibecoding/VibecodingStudio.tsx`, and `src/components/Vibecoding/FloatingAgentBubbleWidget.tsx`.

---

## Context
Prior to this decision, agent interaction sessions during pre-build discovery (`VoiceConversationAgent`) and post-build live stage (`PlayableAppStage` / `FloatingAgentBubbleWidget`) operated as disjointed components. When an application was built and transitioned to the app stage, the conversation component unmounted, causing the floating agent bubble widget to start with a fresh, unhydrated state and an empty prompt context. Furthermore, reloading the browser (`/studio/[sessionId]`) or navigating back to a session lost the active `DynamicBuildSpec` and turn history.

To align `galx.ai` with world-class AI web canvas standards (e.g. Vercel v0, Bolt.new, Cursor session runtimes), the platform required a reactive, persistent session layer to maintain:
1. Living **`DynamicBuildSpec`** (scope ledger, brief gaps, active capability extensions, risks, readiness %, mutation history).
2. Chronological dialogue messages (`AgentSessionMessage[]`).
3. Immutable **Pass Snapshots** (`PassSnapshot`) for AST code diff auditing and version rollbacks.
4. Local storage auto-save and page-refresh state recovery.

---

## Decision

### 1. Centralized Reactive Agent Session Store (`AgentSessionStoreService`)
We created `AgentSessionStoreService` (`src/lib/buildspec/session-store.ts`), a singleton PubSub session manager that maintains:
- `sessionId: string`
- `phase: 'voice' | 'conversation' | 'app_stage'`
- `passNumber: number`
- `buildSpec: DynamicBuildSpec`
- `messages: AgentSessionMessage[]`
- `passSnapshots: Record<number, PassSnapshot>`

#### Local Storage Auto-Save & Hydration Key
Sessions automatically persist to `localStorage` under `galx_session_v2_${sessionId}`. Upon mounting or navigating to `/studio/[sessionId]`, the store hydrates existing session records or initializes a fresh `DynamicBuildSpec`.

### 2. Declarative React Binding (`useAgentSession`)
A custom React hook `useAgentSession(sessionId, fallbackPrompt)` connects components reactively to the session store. Any state modification (adding dialogue turns, inferring buildspecs, recording compilation passes, changing phases, or restoring snapshots) automatically updates all subscribed UI components without prop drilling.

### 3. Turn-by-Turn BuildSpec Inference
Whenever a user sends a spoken or typed turn (in either `VoiceConversationAgent` or `FloatingAgentBubbleWidget`), the turn is processed via `DynamicBuildSpecInferrer.inferFromUserTurn(prevSpec, userText)`. The updated `buildSpec` is re-compiled using `BuildSpecPromptCompiler.compileToPrompt(nextSpec)` and passed to the build engine.

### 4. Pass Snapshots & Diffs
Every compilation pass records a `PassSnapshot` containing:
- `passNumber`
- `timestamp`
- `prompt`
- `buildSpec`
- `messages`

Users can inspect historical pass checkpoints in `VersionHistoryDrawer` and `AstCodeDiffInspectorModal`, or restore any pass with 1-click execution.

---

## Consequences

### Positive
- **Session Continuity**: Dialogue history and living `DynamicBuildSpec` carry on continuously when switching from voice conversation to the live app stage.
- **Page-Refresh Immunity**: Reloading `/studio/[sessionId]` recovers 100% of session messages, buildspec readiness, open brief gaps, and pass state.
- **Unified Event Bus**: Components remain decoupled while sharing real-time session state.
- **Spec Portability**: Built-in JSON export and import for `DynamicBuildSpec`.

### Negative
- Local storage capacity limits (~5MB per origin) require periodic garbage collection for stale sessions (handled gracefully via fallback fallback prompts).
