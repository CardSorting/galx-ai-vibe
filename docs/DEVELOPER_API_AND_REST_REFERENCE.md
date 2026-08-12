# galx.ai — Developer REST API & SDK Reference

This document provides the complete API specification for developers, autonomous AI agents, and third-party applications integrating programmatically with **galx.ai** and **Supabase Backend Services**.

---

## 📌 Authentication & Supabase Client Setup

Standard requests to the public `galx.ai` REST endpoints use standard JSON headers:

```http
Content-Type: application/json
Accept: application/json
```

### Supabase SDK Imports

#### Browser Client (`@/lib/supabase/client`):
```typescript
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

if (isSupabaseConfigured()) {
  const supabase = createClient();
  const { data: profile } = await supabase.from('profiles').select('*').eq('username', 'alex_dev').single();
}
```

#### Server Client (`@/lib/supabase/server`):
```typescript
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function GET() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data: apps } = await supabase.from('apps').select('*').eq('visibility', 'public');
    return Response.json(apps);
  }
}
```

---

## 🚀 REST Endpoints

### 0. Programmatic Admin Shipping Engine (`/api/admin/ship/*`)

Enterprise REST API for programmatically shipping, batch deploying, health checking, and rolling back sandbox experiments.

> 📖 **Full Integration Guide:** See **[docs/PROGRAMMATIC_ADMIN_SHIPPING_GUIDE.md](PROGRAMMATIC_ADMIN_SHIPPING_GUIDE.md)** for complete cURL examples, TypeScript SDK usage (`AdminShipClient`), CLI commands, and HMAC-SHA256 signed webhooks.

* **`POST /api/admin/ship`**: Ship a single experiment or multi-file VFS bundle (accepts `x-admin-api-key` or `x-developer-api-key`).
* **`POST /api/admin/ship/batch`**: Atomic bulk deployment of multiple sandboxes.
* **`POST /api/admin/ship/rollback`**: Revert live app to any previous pass snapshot.
* **`GET /api/admin/ship/status`**: Inspect VFS bundle byte size, pass trajectory, and health latency audit.
* **`GET /api/admin/ship/schema`**: Returns self-documenting OpenAPI 3.0 specification.
* **`GET / POST / DELETE /api/account/developer-keys`**: Generate, list, or revoke Developer API Keys (`galx_dev_...`).
* **`GET / POST / DELETE /api/account/developer-webhooks`**: Register, query, or delete developer webhook endpoint subscriptions.
* **`GET /api/account/developer-webhooks/deliveries`**: Query HTTP delivery inspector logs, status codes (`200 OK`, `500 ERR`), and latency in ms.
* **`POST /api/account/developer-webhooks/redeliver`**: Manually trigger test ping or redeliver event payload.

---

### 1. Fetch User Catalog & Profile (`GET /api/u/[username]/apps`)

Returns public user profile statistics and published application catalogs directly from Supabase PostgreSQL tables when connected.

#### Request Example:
```http
GET /api/u/alex_dev/apps HTTP/1.1
Host: galx.ai
```

#### Response Example (`200 OK`):
```json
{
  "status": "success",
  "user": {
    "id": "usr_alex",
    "username": "alex_dev",
    "displayName": "Alex Chen",
    "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
    "bio": "Creative technologist & generative canvas dev.",
    "badges": ["PRO VIBECODER"]
  },
  "totalApps": 1,
  "apps": [
    {
      "id": "app_retro_canvas",
      "app_slug": "retro-canvas-game",
      "title": "3D Retro Particle Stage",
      "description": "Interactive WebGL arcade experience with particle physics.",
      "owner_username": "alex_dev",
      "visibility": "public",
      "stars_count": 142,
      "forks_count": 18,
      "current_pass_id": 4,
      "created_at": "2026-08-10T12:00:00Z"
    }
  ],
  "source": "supabase",
  "timestamp": 1786361600000
}
```

---

### 2. Native Auth Code Exchange Callback (`GET /auth/callback`)

Handles server-side OAuth (GitHub) and magic link PKCE code exchanges.

```http
GET /auth/callback?code=pkce_code_12345 HTTP/1.1
Host: galx.ai
```

---

### 3. Dynamic OpenGraph Preview Image (`GET /api/og`)

Generates on-the-fly SVG social media preview banners for X/Twitter, Slack, Discord, and LinkedIn link cards.

#### Request Example:
```http
GET /api/og?username=alex_dev&slug=retro-canvas-game HTTP/1.1
Host: galx.ai
```

---

### 4. LUMI Agent AI & Multi-Turn Context Session Engine (`/api/lumi`)

Provides VFS file streaming, multi-turn context sessions, Context Token DSL policies, AST code context compaction, context session DAG branching (`forkBranch`/`mergeBranch`), snapshot rewinds, thread export/import, and provider status diagnostics.

#### 4.1 Execute Multi-Turn Context Interaction (`POST /api/lumi` - action: `turn`)
```json
{
  "action": "turn",
  "sessionId": "studio_session_123",
  "prompt": "Add a dark mode toggle button and Web Audio sound synthesizer"
}
```

#### Response (`200 OK`):
```json
{
  "entries": [
    { "path": "/index.html", "content": "...", "updatedAt": 1786361600000 },
    { "path": "/app.js", "content": "...", "updatedAt": 1786361600000 },
    { "path": "/style.css", "content": "...", "updatedAt": 1786361600000 }
  ],
  "steps": [
    {
      "id": "step_t1_1786361600000",
      "role": "Architect",
      "title": "Multi-Turn Session (Turn 2)",
      "detail": "Context window sliding turns: 2 turns accumulated. Token budget used: 12% (1,450 tokens)",
      "timestamp": 1786361600000,
      "status": "completed"
    }
  ],
  "turnResult": {
    "sessionId": "studio_session_123",
    "branchId": "main",
    "turnIndex": 2,
    "explanation": "Added dark mode toggle listener in app.js and body.light-theme rules in style.css.",
    "tokenBudget": {
      "maxContextTokens": 131072,
      "usedPromptTokens": 1450,
      "percentBudgetUsed": 1
    },
    "telemetry": {
      "compressionRatio": 1.4,
      "cacheablePrefixTokens": 280,
      "estimatedCacheHitRatio": 0.85,
      "turnLatencyMs": 140
    },
    "dslMetrics": {
      "policyString": "SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)",
      "tokensSavedByDsl": 320,
      "appliedCodeStrategy": "verbatim"
    }
  }
}
```

#### 4.2 Fork Context Session Branch (`POST /api/lumi` - action: `forkBranch`)
```json
{
  "action": "forkBranch",
  "sessionId": "studio_session_123",
  "turnIndex": 1,
  "branchName": "explore/cyberpunk-theme"
}
```

#### 4.3 Merge Context Session Branch (`POST /api/lumi` - action: `mergeBranch`)
```json
{
  "action": "mergeBranch",
  "sessionId": "studio_session_123",
  "sourceBranchSessionId": "studio_session_123_branch_cyberpunk"
}
```

#### 4.4 Set Context Token DSL Policy (`POST /api/lumi` - action: `setDslPolicy`)
```json
{
  "action": "setDslPolicy",
  "sessionId": "studio_session_123",
  "dslPolicy": "SYSTEM(15%), MEMORY(25%), CODE(40%, ast_outline_fallback), TRANSCRIPT(20%)"
}
```

#### 4.5 Export / Import Session State (`POST /api/lumi`)
```json
{
  "action": "exportSession",
  "sessionId": "studio_session_123"
}
```
  ]
}
```

#### 4.3 Inspect 10-Pillar Enterprise Documentation Suite (`GET /api/lumi?action=docs`)
```http
GET /api/lumi?action=docs HTTP/1.1
Host: galx.ai
```

#### Response (`200 OK`):
```json
{
  "roadmap": "# 🚀 Auto-Rolling Product Roadmap...",
  "wiki": "# 📚 Application Developer Wiki...",
  "architecture": "# 🏛️ System Architecture Specification...",
  "requirements": "# 📋 Software Requirements Specification...",
  "adr": "# 🏛️ Architectural Decision Records...",
  "security": "# 🛡️ Security Architecture & Threat Model...",
  "changelog": "# 📜 Release Changelog...",
  "api": "# 🔌 JS & DOM Event API Reference...",
  "testing": "# 🧪 Automated QA Testing & Latency Spec...",
  "deployment": "# 🚀 Edge Production Deployment Guide..."
}
```

#### 4.4 Inspect Automated Health Telemetry Report (`GET /api/lumi?action=health`)
```http
GET /api/lumi?action=health HTTP/1.1
Host: galx.ai
```

#### Response (`200 OK`):
```json
{
  "appTitle": "LUMI Vibecoded Application",
  "turnIndex": 2,
  "healthScore": 99,
  "maintainabilityIndex": 94,
  "frameBudgetCompliance": "100% (60 FPS Target <= 16.6ms)",
  "cssTokenCoverage": "100% HSL CSS Custom Property Tokenized",
  "documentationCompleteness": "10/10 Pillars Fully Synchronized",
  "securityAuditStatus": "0 Security Vulnerabilities (Sandboxed CSP)"
}
```

#### 4.5 Inspect AST Symbol Cross-Reference Knowledge Graph (`GET /api/lumi?action=knowledge_graph`)
```http
GET /api/lumi?action=knowledge_graph HTTP/1.1
Host: galx.ai
```

---

## ⚡ TypeScript Client SDK Usage (`user-ownership.ts` & `session-store.ts`)

### 1. Database User Profile & App Persistence:

```typescript
import { userOwnershipService } from '@/lib/lumi/user-ownership';

// Fetch profile from Supabase with local fallback
const profile = await userOwnershipService.fetchUserProfileFromSupabase('alex_dev');

// Fetch public apps from Supabase
const apps = await userOwnershipService.fetchAppsFromSupabase();

// Sync newly created app to Supabase
await userOwnershipService.syncAppToSupabase(newApp, authUserId);

// Atomic Star via PL/pgSQL RPC
await userOwnershipService.starAppInSupabase(appId);

// Atomic View Increment via PL/pgSQL RPC
await userOwnershipService.incrementAppViewsInSupabase(appId);

// Transfer Ownership in Supabase
await userOwnershipService.transferAppInSupabase(appId, 'sara_vibes');
```

### 2. AI Agent Session Store Persistence (`session-store.ts`):

```typescript
import { agentSessionStore } from '@/lib/buildspec/session-store';

// Sync session state & buildspec to Supabase agent_sessions table
await agentSessionStore.syncSessionToSupabase(session);

// Hydrate session from Supabase
const session = await agentSessionStore.fetchSessionFromSupabase(sessionId);
```

---

## ⚡ Cloudflare R2 Sandbox REST API (`/api/sandbox`)

The `/api/sandbox` REST API provides control plane actions for agent workspaces, Content-Addressable Storage (CAS), speculative branching, and AST symbol resolution.

### 1. Hydrate Workspace VFS (`GET /api/sandbox?action=hydrate`)
**Query Parameters**:
- `action=hydrate`
- `username` (string, required)
- `appSlug` (string, required)

**Response**:
```json
{
  "success": true,
  "manifest": {
    "username": "alex_dev",
    "appSlug": "retro-canvas-game",
    "version": 4,
    "casRootHash": "e3b0c442...",
    "fileCount": 3,
    "totalSizeBytes": 4512,
    "files": {
      "app.js": { "path": "app.js", "sha256": "d4e5f6...", "size": 2450, "mimeType": "application/javascript; charset=utf-8" }
    }
  },
  "files": [
    { "path": "/index.html", "content": "..." },
    { "path": "/app.js", "content": "..." },
    { "path": "/style.css", "content": "..." }
  ]
}
```

### 2. Token-Compact Agent Brief (`GET /api/sandbox?action=get_agent_brief`)
Returns lightweight file tree and symbol count for model context conservation.

### 3. AST Symbol Map Lookup (`GET /api/sandbox?action=get_agent_symbol_map`)
Returns extracted exported functions, React components, types, and API routes.

### 4. Incremental CAS Delta Sync (`POST /api/sandbox`)
**Body**:
```json
{
  "action": "sync_cas_delta",
  "username": "alex_dev",
  "appSlug": "retro-canvas-game",
  "passNumber": 2,
  "filesToUpsert": [
    { "path": "/app.js", "content": "// updated code" }
  ]
}
```

### 5. Speculative Branch Operations (`POST /api/sandbox`)
- `action: "create_branch"` with `branchName`: Launches zero-copy isolated branch.
- `action: "merge_branch"` with `branchName`: Atomically promotes branch to latest.
- `action: "abort_branch"` with `branchName`: Discards branch.

---

## 🌐 Custom Domain & Subdomain Mapping SDK (`domain-mapping.ts`)

```typescript
import { domainMappingService } from '@/lib/lumi/domain-mapping';

// Fetch domain mapping from Supabase app_domains table
const mapping = await domainMappingService.fetchMappingFromSupabase('app.alexchen.dev');

// Sync new custom domain mapping to Supabase
await domainMappingService.syncMappingToSupabase({
  hostname: 'app.alexchen.dev',
  targetUsername: 'alex_dev',
  targetAppSlug: 'retro-canvas-game',
  isVerified: true,
  createdAt: Date.now()
});

// Remove domain mapping from Supabase
await domainMappingService.removeMappingFromSupabase('app.alexchen.dev');
```

---

## ⚙️ Automated Cloudflare DNS Provisioning CLI

To programmatically create or update DNS records (`@`, `www`, `*`, `pub-r2`, `cname`) via Cloudflare REST API:

```bash
CLOUDFLARE_API_TOKEN="your_cf_api_token" npm run dns:setup
```

Script reference: [`scripts/setup-cloudflare-dns.mjs`](file:///Users/bozoegg/Desktop/GALX-AI/scripts/setup-cloudflare-dns.mjs).

---

## 💳 Stripe Billing & Metered Usage API Reference

### 1. Process Stripe Checkout Session (`POST /api/billing/checkout`)

Creates a Stripe Checkout Session or activates inline subscription state.

#### Request Payload:
```json
{
  "planId": "pro",
  "billingCycle": "annual"
}
```

#### Response Example:
```json
{
  "success": true,
  "simulated": false,
  "sessionId": "cs_test_a1b2c3d4",
  "checkoutUrl": "https://checkout.stripe.com/c/pay/cs_test_a1b2c3d4"
}
```

### 2. Stripe Webhook Listener (`POST /api/webhooks/stripe`)

Processes incoming Stripe events (`checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`) with signature verification.

#### Request Headers:
```http
stripe-signature: t=1620000000,v1=5257a869e7eceedd...
```

### 3. Subscription & Usage Ledger (`GET /api/account/usage`)

Returns metered build credit counts, storage bytes used, active app slots, and quota limits.

#### Response Example:
```json
{
  "monthlyBuildCount": 12,
  "monthlyBuildLimit": 500,
  "storageUsedBytes": 1048576,
  "storageLimitBytes": 10737418240,
  "activeAppsCount": 3,
  "activeAppsLimit": 10
}
```

### 4. Security Health Diagnostic (`GET /api/account/usage/security`)

Audits rate limit alerts, optimistic concurrency version locks, and HMAC event signatures.

#### Response Example:
```json
{
  "status": "healthy",
  "alertsCount": 0,
  "versionLocksVerified": true,
  "signaturesVerified": true
}
```


