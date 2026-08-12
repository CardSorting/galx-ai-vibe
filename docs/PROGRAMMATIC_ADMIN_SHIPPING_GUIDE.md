# Programmatic Admin Shipping Developer & Integration Guide (v4.0)

This guide provides end-to-end instructions for shipping, updating, listing, health-checking, and rolling back sandbox web applications on **galx.ai** using the Programmatic Admin API, TypeScript SDK, and CLI tools.

---

## Table of Contents
1. [Authentication](#1-authentication)
2. [CLI Shipping Tool](#2-cli-shipping-tool)
3. [TypeScript SDK (`AdminShipClient`)](#3-typescript-sdk-adminshipclient)
4. [REST API Reference](#4-rest-api-reference)
5. [Multi-File VFS Bundling](#5-multi-file-vfs-bundling)
6. [Automated Revision Rollbacks](#6-automated-revision-rollbacks)
7. [HMAC-SHA256 Signed Webhooks](#7-hmac-sha256-signed-webhooks)

---

## 1. Authentication

All administrative shipping requests require authentication via one of two methods:

### Option A: Secret Admin API Key Header (Platform Admins)
Pass the `x-admin-api-key` header matching your server `ADMIN_API_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`):
```http
POST /api/admin/ship HTTP/1.1
Host: galx.ai
Content-Type: application/json
x-admin-api-key: YOUR_SECRET_ADMIN_API_KEY
```

### Option B: Developer API Key Header (`x-developer-api-key`)
Standard users and developers generate personal API keys at `/account/developer` and authenticate using `x-developer-api-key`:
```http
POST /api/admin/ship HTTP/1.1
Host: galx.ai
Content-Type: application/json
x-developer-api-key: galx_dev_YOUR_PERSONAL_DEVELOPER_KEY
```

### Option C: Admin Session JWT
Pass a valid Supabase user Bearer JWT token belonging to an account with `role = 'admin'`:
```http
Authorization: Bearer <SUPABASE_USER_JWT>
```

---

## 2. CLI Shipping Tool

The `scripts/ship-app.ts` utility allows admins to ship apps, directories, and manifests directly from the terminal.

### Command Reference

#### Ship an External Sandbox URL
```bash
npx tsx scripts/ship-app.ts \
  --title "3D WebGL Glitch Audio Visualizer" \
  --url "https://threejs.org/examples/webgl_geometry_cube.html" \
  --category "Sound & Audio" \
  --featured
```

#### Ship an Entire Build Directory (VFS Auto-Inlining)
```bash
npx tsx scripts/ship-app.ts \
  --title "React Canvas Synth" \
  --dir "./dist" \
  --category "Games" \
  --target production
```

#### Bulk Batch Ship a Manifest JSON
```bash
npx tsx scripts/ship-app.ts --batch "./manifest.json"
```

#### Revert Live App to Revision Pass #2
```bash
npx tsx scripts/ship-app.ts --slug "react-canvas-synth" --rollback 2
```

---

## 3. TypeScript SDK (`AdminShipClient`)

Import `AdminShipClient` from `@/lib/admin/ship-client` for seamless Node.js and TypeScript integration.

```typescript
import { AdminShipClient } from '@/lib/admin/ship-client';

const client = new AdminShipClient({
  baseUrl: 'https://galx.ai',
  apiKey: process.env.ADMIN_API_KEY,
});

// 1. Ship a Single App
const result = await client.shipApp({
  title: 'Quantum Vector Lab',
  category: 'AI Tools',
  sandbox_type: 'iframe_url',
  sandbox_url: 'https://example.com',
  is_featured: true,
});

console.log('Inline Native URL:', result.inline_url);

// 2. Ship a Multi-File VFS Bundle
await client.shipVfsBundle('Local Soundboard', {
  'index.html': '<html><head><link rel="stylesheet" href="style.css"></head><body><script src="app.js"></script></body></html>',
  'style.css': 'body { background: #08090c; color: #fff; }',
  'app.js': 'console.log("Audio Engine Ready");',
}, {
  category: 'Sound & Audio',
});

// 3. Inspect Status & Health Audit
const status = await client.getStatus({ app_slug: 'quantum-vector-lab' }, true);
console.log('Health Audit:', status.health_audit);

// 4. Rollback to Pass #1
await client.rollback({ app_slug: 'quantum-vector-lab' }, 1);
```

---

## 4. REST API Reference

### `POST /api/admin/ship`
Ships a new app or updates an existing app by slug.

#### Payload Format
```json
{
  "title": "WebGL Liquid Shader Sandbox",
  "app_slug": "webgl-liquid-shader",
  "category": "Interactive Art",
  "sandbox_type": "iframe_url",
  "sandbox_url": "https://example.com/shader",
  "description": "Interactive fluid simulation driven by mouse motion.",
  "cover_image_url": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe",
  "tags": ["WebGL", "Shaders", "Art"],
  "is_featured": true,
  "visibility": "public",
  "target": "production"
}
```

#### Response (201 Created)
```json
{
  "success": true,
  "message": "App successfully shipped to production!",
  "app": {
    "id": "a0000000-0000-0000-0000-000000000001",
    "app_slug": "webgl-liquid-shader",
    "title": "WebGL Liquid Shader Sandbox",
    "category": "Interactive Art",
    "stars_count": 0,
    "views_count": 0
  },
  "health": {
    "ok": true,
    "statusCode": 200,
    "latencyMs": 84,
    "contentType": "text/html"
  },
  "inline_url": "https://galx.ai/v/webgl-liquid-shader"
}
```

---

### `POST /api/admin/ship/batch`
Bulk ship multiple apps in one request.

#### Payload Format
```json
{
  "items": [
    { "title": "Synth App 1", "category": "Sound & Audio", "sandbox_url": "https://example.com/1" },
    { "title": "Synth App 2", "category": "Sound & Audio", "sandbox_url": "https://example.com/2" }
  ]
}
```

---

### `POST /api/admin/ship/rollback`
Instantly revert live app to a previous revision pass snapshot.

#### Payload Format
```json
{
  "app_slug": "webgl-liquid-shader",
  "pass_number": 1
}
```

---

### `GET /api/admin/ship/status`
Inspect app metadata, HTML bundle size, deployment logs, and live health latency.

```bash
curl "https://galx.ai/api/admin/ship/status?app_slug=webgl-liquid-shader&check_health=true" \
  -H "x-admin-api-key: YOUR_ADMIN_API_KEY"
```

---

### `GET /api/admin/ship/schema`
Returns the self-documenting OpenAPI 3.0 specification manifest.

```bash
curl https://galx.ai/api/admin/ship/schema
```

---

## 5. HMAC-SHA256 Signed Webhooks

When configured, the shipping engine sends HTTP POST events to external webhooks.

### Event Types
* `app.shipped`: Triggered on successful deployment.
* `app.failed`: Triggered when sandbox health check fails.
* `app.rolled_back`: Triggered when an app is reverted to a previous pass.

### Webhook Headers
* `x-galx-event`: Event type (`app.shipped`, etc.)
* `x-galx-signature`: `sha256=<HMAC_SHA256_HEX_DIGEST>`
* `x-galx-timestamp`: ISO 8601 timestamp

### Verifying Webhook Signatures in Node.js
```typescript
import crypto from 'crypto';

function verifyWebhook(payloadString: string, headerSignature: string, secret: string): boolean {
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(headerSignature), Buffer.from(expected));
}
```
