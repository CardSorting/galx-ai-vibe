# galx.ai — Developer REST API & SDK Reference

This document provides the complete API specification for developers, autonomous AI agents, and third-party applications integrating programmatically with **galx.ai**.

---

## 📌 Authentication & Headers

Standard requests to the public `galx.ai` APIs require standard HTTP headers:

```http
Content-Type: application/json
Accept: application/json
```

---

## 🚀 REST Endpoints

### 1. Fetch User Catalog & Profile (`GET /api/u/[username]/apps`)

Returns public user profile statistics and published application catalogs.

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
    "stats": {
      "totalApps": 4,
      "totalStars": 342,
      "totalForks": 28,
      "totalViews": 12450
    },
    "badges": ["PRO VIBECODER", "TOP CONTRIBUTOR"]
  },
  "totalApps": 1,
  "apps": [
    {
      "appId": "app_retro_canvas",
      "appSlug": "retro-canvas-game",
      "title": "3D Retro Particle Stage",
      "description": "Interactive WebGL arcade experience with particle physics.",
      "ownerUsername": "alex_dev",
      "visibility": "public",
      "starsCount": 142,
      "forksCount": 18,
      "currentPassId": 4,
      "createdAt": 1786361600000,
      "tags": ["Canvas", "WebGL", "Audio"]
    }
  ],
  "timestamp": 1786361600000
}
```

---

### 2. Dynamic OpenGraph Preview Image (`GET /api/og`)

Generates on-the-fly SVG social media preview banners for X/Twitter, Slack, Discord, and LinkedIn link cards.

#### Request Example:
```http
GET /api/og?username=alex_dev&slug=retro-canvas-game HTTP/1.1
Host: galx.ai
```

#### Response:
- **Header**: `Content-Type: image/svg+xml`
- **Cache**: `public, max-age=3600, s-maxage=86400`

---

### 3. Monolithic VFS & Evolution Service (`POST /api/lumi`)

Synthesizes application code and evolutionary A/B decision cards in memory.

#### Request Example:
```json
{
  "action": "build",
  "prompt": "Build a dark audio visualizer with VU meters"
}
```

---

## ⚡ TypeScript Client SDK Usage (`url-schema.ts` & `user-ownership.ts`)

### 1. Canonical URL Schema Builders (`LumiUrlSchema`):

```typescript
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

// Homepage with pre-loaded prompt
const homeUrl = LumiUrlSchema.getHomepageUrl({ prompt: 'Build an audio synth' });

// Dedicated App Creation URL
const createUrl = LumiUrlSchema.getCreateAppUrl({ prompt: 'Build an audio synth' });

// Stateful Studio Session URL
const studioUrl = LumiUrlSchema.getStudioSessionUrl('s_918237', { prompt: 'Build an audio synth' });

// Canonical User App URL
const userAppUrl = LumiUrlSchema.getUserAppUrl('alex_dev', 'retro-canvas-game');
// -> '/u/alex_dev/retro-canvas-game'

// Short Root Handle Vanity URL
const shortAppUrl = LumiUrlSchema.getShortAppUrl('alex_dev', 'retro-canvas-game');
// -> '/alex_dev/retro-canvas-game'

// Vanity @ Handle URL
const vanityAppUrl = LumiUrlSchema.getVanityAppUrl('alex_dev', 'retro-canvas-game');
// -> '/@alex_dev/retro-canvas-game'

// Parse any route pathname
const params = LumiUrlSchema.parseLumiUrl('/u/alex_dev/retro-canvas-game/v/3');
// -> { username: 'alex_dev', appSlug: 'retro-canvas-game', passId: 3, subRoute: 'pass' }
```

### 2. User Ownership Service (`user-ownership.ts`):

```typescript
import { userOwnershipService } from '@/lib/lumi/user-ownership';

// Fetch profile
const user = userOwnershipService.getUser('alex_dev');

// Search community creations
const results = userOwnershipService.searchApps('canvas', 'WebGL');

// Fork application
const forked = userOwnershipService.forkApp('alex_dev', 'retro-canvas-game', 'sara_vibes');

// Increment view analytics
userOwnershipService.incrementAppViews('alex_dev', 'retro-canvas-game');
```
