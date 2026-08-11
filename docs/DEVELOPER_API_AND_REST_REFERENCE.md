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
