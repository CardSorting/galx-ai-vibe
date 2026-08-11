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

### 4. LUMI Agent AI & Session VFS Service (`/api/lumi`)

Provides VFS file streaming, code evolution via Cloudflare Workers AI model `@cf/zai-org/glm-4.7-flash`, snapshot rewinds, and provider status diagnostics.

#### 4.1 Execute Code Evolution (`POST /api/lumi`)
```json
{
  "action": "build",
  "prompt": "Add Web Audio API synthesizer for retro sound effects"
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
      "id": "step_1",
      "role": "Architect",
      "title": "Architecting Project Structure",
      "detail": "Executed Cloudflare Workers AI endpoint [@cf/zai-org/glm-4.7-flash] (131,072 context tokens)",
      "timestamp": 1786361600000,
      "status": "completed"
    }
  ]
}
```

#### 4.2 Inspect Provider Configuration (`GET /api/lumi?action=config`)
```http
GET /api/lumi?action=config HTTP/1.1
Host: galx.ai
```

#### Response (`200 OK`):
```json
{
  "isConfigured": true,
  "model": {
    "id": "@cf/zai-org/glm-4.7-flash",
    "info": {
      "maxTokens": 131072,
      "contextWindow": 131072,
      "supportsImages": false,
      "supportsPromptCache": false,
      "inputPrice": 0.06,
      "outputPrice": 0.4,
      "description": "GLM-4.7-Flash is a fast and efficient multilingual text generation model with a 131,072 token context window."
    }
  },
  "endpoint": "https://api.cloudflare.com/client/v4/accounts/<account_id>/ai/v1"
}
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

