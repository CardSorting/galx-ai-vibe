# ADR-018: Cloudflare R2 CAS Sandbox Engine & Agent Ergonomics Subsystem

- **Status**: Accepted
- **Date**: 2026-08-11
- **Authors**: Antigravity AI Engineering Team
- **Subsystem**: Agent Sandbox Infrastructure & Content-Addressable Storage (`src/lib/storage/r2_sandbox_manager.ts`, `src/app/api/sandbox/route.ts`)

---

## 1. Context & Motivation (The Why)

When autonomous AI coding agents (such as Lumi, Cursor Agent, Devin, or Claude Code) interact with user project workspaces across multi-turn prompts and sessions, traditional monolithic code generation models face critical bottlenecks:
1. **Full Workspace Recreation**: Ephemeral memory forces agents to recreate projects from scratch or re-generate full files, losing state and wasting tokens.
2. **Context Window Exhaustion**: Sending 50+ raw code files in every prompt consumes 80%+ of LLM context windows.
3. **Storage & Egress Inflation**: Uploading duplicate files across agent passes or project forks inflates object storage costs.
4. **Experimental Code Failures**: When an agent attempts a high-risk multi-file refactor that fails, reversing changes file-by-file is error-prone.

---

## 2. Architectural Decision (The What)

We have implemented an **Enterprise Content-Addressable Storage (CAS) Sandbox Engine** powered by Cloudflare R2 and Supabase:

### 2.1 Content-Addressable Storage (CAS) & SHA-256 Deduplication
- **Blob Store**: Files are hashed via SHA-256 and stored as deduplicated blobs at `sandboxes/_cas/blobs/{sha256}`.
- **Manifest Index (`manifest.json`)**: Maps logical file paths (`/src/App.tsx`) to `{ sha256, size, mimeType, updatedAt }` and maintains an overall project `casRootHash`.
- **Zero-Copy Instantiation**: Project forks, template instantiation, and pass snapshots take **0 extra bytes** of duplicate blob storage.

### 2.2 Virtual Layered OverlayFS
- **Base Layer**: System base templates stored at `templates/{templateId}/manifest.json`.
- **Overlay Layer**: User project manifest (`sandboxes/{username}/{appSlug}/manifest.json`) stores *only user-modified files*.
- **Hydration Engine**: `hydrateSandbox` merges the Base Layer with the Overlay Layer in memory on demand.

### 2.3 Bi-Directional Delta Ledger (`delta_ledger.json`)
- Append-only event stream tracking atomic file operations (`UPSERT`, `DELETE`, `PATCH`).
- Client IDEs and preview runtimes stream micro-updates incrementally without full file re-fetches.

### 2.4 Token-Efficient Agent Ergonomics & AST Symbol Graph
- **Agent Context Brief (`get_agent_brief`)**: Generates a lightweight <1KB JSON workspace map brief (tree, sizes, hashes, recent delta count, symbol count) so the agent can lazy-fetch code files on demand.
- **AST Symbol Graph Index (`get_agent_symbol_map`)**: Indexes exported functions, React components, classes, interfaces, and API route handlers for zero-hallucination function discovery.
- **Self-Healing Code Smell Repair**: Automatically detects and repairs trailing duplicate semicolons and unclosed HTML wrapper tags before committing blobs.

### 2.5 Virtual Speculative Branching Engine
- **Isolated Speculative Execution**: Agents create zero-copy branches (`branches/{branchName}.json`) to execute high-risk refactors in isolation.
- **Atomic Promotion / Discard**: `mergeBranch` promotes the branch to `latest` upon success; `abortBranch` discards the branch with 0 side-effects on main code.

---

## 3. Technical Implementation (The How)

### 3.1 Class & Module Structure (`src/lib/storage/r2_sandbox_manager.ts`)

```typescript
import { r2SandboxManager } from '@/lib/storage/r2_sandbox_manager';

// 1. Hydrate Sandbox VFS from R2
const { manifest, files } = await r2SandboxManager.hydrateSandbox('alex_dev', 'retro-canvas-game');

// 2. Incremental CAS Delta Sync
const syncResult = await r2SandboxManager.syncCasDelta({
  username: 'alex_dev',
  appSlug: 'retro-canvas-game',
  passNumber: 2,
  filesToUpsert: [{ path: '/app.js', content: '// updated code' }],
});

// 3. Create Speculative Branch
await r2SandboxManager.createSpeculativeBranch('alex_dev', 'retro-canvas-game', 'spec_tailwind_v4');

// 4. Merge Speculative Branch
await r2SandboxManager.mergeBranch('alex_dev', 'retro-canvas-game', 'spec_tailwind_v4');

// 5. Generate Agent Context Brief
const brief = await r2SandboxManager.generateAgentContextBrief('alex_dev', 'retro-canvas-game');
```

### 3.2 Database Schema Hardening (Supabase Migrations)

- `20260811000002_add_sandbox_r2_tracking.sql`: R2 sandbox tracking columns in `apps` and `agent_sessions`.
- `20260811000003_harden_r2_cas_sandbox.sql`: `cas_root_hash`, `sandbox_version`, and lease locking.
- `20260811000004_harden_overlay_sandbox.sql`: `parent_template_id` and integrity status tracking.
- `20260811000005_harden_sandbox_gc_ledger.sql`: `sync_ledger_version` and storage quota tracking (500MB limit).
- `20260811000006_harden_agent_ergonomics.sql`: `agent_checkpoints` and `active_swarm_locks`.
- `20260811000007_harden_agent_symbols_cache.sql`: `agent_symbol_map` and lint telemetry.
- `20260811000008_harden_agent_branching.sql`: `active_speculative_branches` and reference diagnostics.

---

## 4. REST API Endpoint Reference (`/api/sandbox`)

| Method | Action | Description |
| :--- | :--- | :--- |
| `GET` | `get_manifest` | Returns sandbox `R2SandboxManifest` metadata and file tree. |
| `GET` | `hydrate` | Returns full merged workspace file tree `WebappFileEntry[]`. |
| `GET` | `get_agent_brief` | Returns token-compact workspace context brief. |
| `GET` | `get_agent_symbol_map` | Returns AST symbol graph index (functions, components, routes). |
| `GET` | `audit_references` | Scans workspace for broken import references and missing exports. |
| `GET` | `get_presigned_url` | Returns direct Cloudflare R2 presigned PUT/GET URL. |
| `POST` | `sync_cas_delta` | Uploads dirty file blobs, updates manifest & symbol map. |
| `POST` | `batch_check_blobs` | Bulk checks missing SHA-256 blobs in R2 CAS. |
| `POST` | `create_branch` | Creates a zero-copy speculative branch. |
| `POST` | `merge_branch` | Atomically promotes speculative branch to latest. |
| `POST` | `abort_branch` | Discards speculative branch. |
| `POST` | `create_checkpoint` | Captures zero-copy checkpoint snapshot. |
| `POST` | `rollback_checkpoint` | Instantly reverts workspace VFS to clean checkpoint. |
| `POST` | `acquire_lease` | Acquires optimistic concurrency lock (TTL: 30s). |
| `POST` | `release_lease` | Releases concurrency lock. |

---

## 5. Verification & Audit Commands

```bash
# 1. Verify Database Schema, RLS, & TypeScript Definitions
npm run db:verify

# 2. Production Build Verification
npm run build

# 3. Test Sandbox Context Brief API Endpoint
curl -s "http://localhost:3000/api/sandbox?action=get_agent_brief&username=alex_dev&appSlug=retro-canvas-game"
```
