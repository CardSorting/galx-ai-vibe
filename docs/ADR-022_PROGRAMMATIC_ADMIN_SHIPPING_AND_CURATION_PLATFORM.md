# ADR-022: Programmatic Admin Shipping Engine & Curated Experiments Platform

* **Status:** Accepted / Active
* **Date:** 2026-08-12
* **Authors:** GALX AI Architecture Team
* **Deciders:** Engineering & Product Leadership

---

## 1. Context & Problem Statement

GALX AI has pivoted from an end-user LLM prompt generator into a **Curated Web Applications & Sandbox Showcase Platform**. In this architecture:
* Administrators ship high-performance web apps, 3D WebGL canvases, AI utilities, and interactive audio sandboxes.
* Standard users explore, test apps as **native inline pages**, favorite, and bookmark them.
* Automated CI/CD pipelines, CLI utilities, and external admin services require a **programmatic, zero-trust API** to publish, update, batch deploy, health check, and rollback sandbox experiments without manual UI clicks.

---

## 2. Decision Outcome

We decided to implement an enterprise-grade **Programmatic Developer & Admin Shipping Engine (v7.0)** consisting of:

1. **Triple Authentication & Security Guard (`src/lib/admin/auth.ts`)**:
   * Accepts secret admin API Key (`x-admin-api-key`), Developer API Key (`x-developer-api-key: galx_dev_...`), or Supabase session JWT (`auth.uid()`).
   * Standard non-admin users publishing via web UI forms are redirected to ship exclusively via SDK/CLI.

2. **Zero-Config Manifest Auto-Detection (`galx.config.json`)**:
   * CLI utility (`scripts/ship-app.ts`) auto-detects `galx.config.json` in the current working directory, automatically reading title, category, target directory, and developer API key.

3. **Token Bucket Window Rate Limiting ([`rate-limiter.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/admin/rate-limiter.ts))**:
   * Developer keys are rate-limited to 60 requests per 60-second window. Requests exceeding limits return `HTTP 429 Too Many Requests` with reset headers (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`).

4. **Developer Webhook Subscriptions & Inspector Logs (`/api/account/developer-webhooks`)**:
   * Developers can register webhook target URLs to receive signed HMAC-SHA256 events on `app.shipped` and `app.failed`.
   * Every delivery attempt is logged in `public.developer_webhook_logs` recording HTTP status code, latency in ms, payload JSON, and 1-click manual redelivery.

5. **Virtual File System (VFS) Auto-Inlining (`src/lib/admin/vfs-inliner.ts`)**:
   * Accepts multi-file web app trees (`index.html`, `styles.css`, `script.js`) and compiles them into zero-egress single HTML iframe sandboxes.

6. **Immutable Deployment Passes & Automated Rollbacks (`/api/admin/ship/rollback`)**:
   * Every programmatic shipment records an immutable pass snapshot in `public.app_passes` and an audit entry in `public.app_deployments`.
   * Live production URLs can be instantly reverted to any previous pass snapshot.

7. **Self-Documenting OpenAPI 3.0 Manifest Generator (`/api/admin/ship/schema`)**:
   * Returns OpenAPI 3.0 specification for automated client SDK generation across any programming language.

---

## 3. Database Schema & RLS Architecture

```sql
-- Role Column in Profiles Table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT CHECK (role IN ('admin', 'user')) DEFAULT 'user' NOT NULL;

-- App Bookmarks Table for Standard Users
CREATE TABLE IF NOT EXISTS public.app_bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT unique_app_user_bookmark UNIQUE (app_id, user_id)
);

ALTER TABLE public.app_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_bookmarks FORCE ROW LEVEL SECURITY;

CREATE POLICY "App bookmarks viewable by bookmark owner" ON public.app_bookmarks FOR SELECT USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Users can bookmark apps for themselves" ON public.app_bookmarks FOR INSERT WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Users can delete their own bookmarks" ON public.app_bookmarks FOR DELETE USING (user_id = (SELECT auth.uid()));
```

---

## 4. API Route Matrix

| Endpoint | Method | Description |
|---|---|---|
| `/api/admin/ship` | `POST` | Ship single experiment or VFS file bundle |
| `/api/admin/ship` | `GET` | Query and list shipped sandbox apps |
| `/api/admin/ship` | `PATCH` | Update shipped app metadata or sandbox URL |
| `/api/admin/ship` | `DELETE` | Delete a shipped app by ID or slug |
| `/api/admin/ship/batch` | `POST` | Bulk ship multiple apps in one atomic request |
| `/api/admin/ship/rollback` | `POST` | Revert live app to any previous pass snapshot number |
| `/api/admin/ship/status` | `GET` | Inspect VFS bundle size, pass history, and live health latency |
| `/api/admin/ship/schema` | `GET` | Fetch OpenAPI 3.0 specification manifest |
| `/api/admin/ship/webhooks` | `POST` | Dispatch or test webhook notifications |

---

## 5. Consequences & Trade-offs

### Positive Consequences
* **Zero Manual Bottlenecks**: Developers and CI/CD pipelines can ship app updates automatically via cURL, CLI, or Node SDK.
* **100% Zero-Egress Sandboxing**: VFS auto-inliner bundles multi-file HTML/CSS/JS applications into single iframe source documents, eliminating external HTTP asset fetches.
* **Instant Disaster Recovery**: Rollback API allows reverting bad deployments in milliseconds.

### Security Defenses
* API Key headers (`x-admin-api-key`) are strictly validated against environment secrets.
* Webhook payloads are signed with HMAC-SHA256 digest headers (`x-galx-signature`).
* RLS policies ensure standard users cannot create/update/delete apps.
