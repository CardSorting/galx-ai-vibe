<div align="center">

# ⚡ galx.ai — Curated Web Apps & Programmatic Sandbox Platform

### **Admin-Curated Experiments Showcase, Native Inline Sandbox Viewer & Programmatic API Engine**

*An enterprise Next.js Platform where admin curators ship web applications, WebGL sandboxes, and AI experiments. Standard users consume apps inside native inline viewers (`/v/[appSlug]`), favorite, and bookmark into personal libraries. Features a world-class Programmatic Admin API (`/api/admin/ship`), TypeScript SDK, CLI directory bundler (`npx tsx scripts/ship-app.ts`), and HMAC-SHA256 signed webhooks.*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16+-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![galx.ai](https://img.shields.io/badge/Domain-galx.ai-F59E0B?style=for-the-badge)](https://galx.ai)

<br/>

| **Core Navigation** | **Documentation & Specs** | **Subsystem Source Code** |
|---|---|---|
| 📌 [Executive Brief](#-executive-brief) | 🚀 [Programmatic API Guide](docs/PROGRAMMATIC_ADMIN_SHIPPING_GUIDE.md) | ⚡ [Admin Shipping API](src/app/api/admin/ship/route.ts) |
| 🔑 [Supabase Auth & Pages](#-supabase-authentication--inline-pages) | 📜 [Architectural Decision ADR-022](docs/ADR-022_PROGRAMMATIC_ADMIN_SHIPPING_AND_CURATION_PLATFORM.md) | 🖥️ [Native Inline Viewer](src/components/AppRunner/NativeInlineRunner.tsx) |
| 🗄️ [14-Table Database Schema](#%EF%B8%8F-enterprise-supabase-14-table-database-schema) | 📚 [21-File Documentation Suite](docs/INDEX.md) | 📦 [CLI Shipping Tool](scripts/ship-app.ts) |
| 🌐 [Bookmarks & Favorites](#-bookmarks--favorites-hub) | 📡 [Developer REST Reference](docs/DEVELOPER_API_AND_REST_REFERENCE.md) | 🚢 [Admin Ship Portal](src/components/Admin/AdminShipPortal.tsx) |

---

</div>

## 📌 Executive Brief

**galx.ai** is an enterprise-grade **Curated Experiments Showcase & Programmatic Sandbox Engine** built with Next.js App Router and Supabase Backend.

* 🚢 **Admin Ship Portal (`/admin/ship`)**: Admin curators upload, register, and manage sandbox experiments with category tagging, feature flags, cover art, and real-time live previewing.
* ⚡ **Programmatic API Engine (`/api/admin/ship`)**: CI/CD pipelines, CLI tools, and automated Node scripts ship apps via API Key authorization (`x-admin-api-key`), complete with multi-file Virtual File System (VFS) auto-inlining, automated HTTP reachability health checks, pass revision history, and instant rollbacks (`/api/admin/ship/rollback`).
* 🖥️ **Native Inline App Viewer (`/v/[appSlug]`)**: Standard users experience apps inside an integrated native frame runner with controls for favoriting (stars), bookmarking, refreshing, full-screen viewing, and social discussions.
* 🔖 **Bookmarks & Favorites Hub (`/bookmarks`)**: Standard users organize, search, and launch their saved sandbox collection from a personal library.

---

## 🔑 Supabase Authentication & Native Inline Pages

galx.ai includes dedicated, native inline authentication pages with full Supabase Auth PKCE cookie session exchange:

- 🔐 **`/login`**: Native Sign In page with email/password authentication, GitHub OAuth, error HUD, and return redirect handling.
- 📝 **`/signup`**: Native Sign Up page with automatic `@username` vanity preview and GitHub OAuth registration.
- 🔖 **`/bookmarks`**: Standard user saved library for bookmarked and favorited experiments.
- 🚢 **`/admin/ship`**: Admin dispatch portal for shipping and managing sandbox experiments.
- ⚡ **`/auth/callback/route.ts`**: Server-side PKCE code exchange handler.

---

## 🗄️ Enterprise Supabase 16-Table Database Schema

The database schema includes 16 normalized tables, analytical SQL Views, PL/pgSQL triggers, and atomic RPC functions:

1. **`public.profiles`**: Profile table extending `auth.users(id)` with `role` column (`admin` | `user`).
2. **`public.apps`**: Application registry with sandbox metadata (`sandbox_url`, `sandbox_type`, `category`, `cover_image_url`, `html_content`, `is_featured`, `visibility`, `shipped_via`).
3. **`public.developer_api_keys`**: Developer API Keys table storing SHA-256 hashed `galx_dev_...` secrets.
4. **`public.developer_webhooks`**: Developer Webhook subscriptions table storing target URLs and secret tokens.
5. **`public.developer_rate_limits`**: Window rate limiter ledger table tracking requests per key prefix.
6. **`public.developer_webhook_logs`**: Stripe & GitHub style webhook delivery logs table capturing HTTP status codes, payload JSON, and round-trip latency.
7. **`public.app_bookmarks`**: Relational table storing user app bookmarks and notes with RLS policies (`auth.uid() = user_id`).
8. **`public.app_stars`**: User app star favorites with unique `(app_id, user_id)` constraint.
9. **`public.app_collaborators`**: Multi-user role-based access control (`editor`, `viewer`, `admin`).
10. **`public.app_transfers`**: Audit log for app ownership transfers.
11. **`public.app_domains`**: Subdomain and custom domain mapping registry.
12. **`public.app_passes`**: Pass progressions, buildspec snapshots, and revision history.
13. **`public.agent_sessions`**: Agent chat session state and context windows.
14. **`public.user_discovery_selections`**: Persistence table for Card Sorting Engine choices.
15. **`public.guided_spec_history`**: Persistence table for Auto Agency Engine build briefs.
16. **`public.app_deployments`**: Deployment build logs, health check audits, and hosting status table.

---

## 📚 Complete 19-File Documentation Suite

0. 🗺️ **[docs/INDEX.md](docs/INDEX.md)** — Master Architecture & Documentation Index Table of Contents.
1. 🚀 **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — System sequence & flowchart diagrams, handle normalizer, edge middleware, Supabase & R2 CAS sandbox architecture.
2. 📚 **[docs/ADR-021_LUMI_10_PILLAR_DOCUMENTATION_AND_KNOWLEDGE_GRAPH_STRATEGY.md](docs/ADR-021_LUMI_10_PILLAR_DOCUMENTATION_AND_KNOWLEDGE_GRAPH_STRATEGY.md)** — Architectural Decision Record for LUMI 10-Pillar Enterprise Documentation Suite, AST Symbol Knowledge Graph & Health Telemetry Engine.
3. ⚡ **[docs/ADR-020_STRIPE_PAYMENT_RAILS_AND_SUBSCRIPTION_USAGE_ENGINE.md](docs/ADR-020_STRIPE_PAYMENT_RAILS_AND_SUBSCRIPTION_USAGE_ENGINE.md)** — Architectural Decision Record for Stripe Payment Rails, Subscription Metering, HMAC Signatures & Ergonomic Checkout.
3. ⚡ **[docs/ADR-019_MULTI_TURN_CONTEXT_SESSION_ENGINE_AND_TOKEN_DSL.md](docs/ADR-019_MULTI_TURN_CONTEXT_SESSION_ENGINE_AND_TOKEN_DSL.md)** — Architectural Decision Record for Multi-Turn Context Session Engine, Context Token DSL & DAG Branching.
3. 📖 **[docs/MULTI_TURN_CONTEXT_SESSION_AND_TOKEN_DSL_GUIDE.md](docs/MULTI_TURN_CONTEXT_SESSION_AND_TOKEN_DSL_GUIDE.md)** — Multi-turn context sessions, 3-tiered memory model, Context Token DSL, AST code compaction, and DAG branching developer guide.
4. ⚡ **[docs/ADR-018_R2_CAS_SANDBOX_AND_AGENT_ERGONOMICS_ENGINE.md](docs/ADR-018_R2_CAS_SANDBOX_AND_AGENT_ERGONOMICS_ENGINE.md)** — Architectural Decision Record for Cloudflare R2 CAS Sandbox Engine, Speculative Branching & Agent Ergonomics.
5. 📜 **[docs/ADR-017_CLOUDFLARE_R2_USER_CONTENT_STORAGE_STRATEGY.md](docs/ADR-017_CLOUDFLARE_R2_USER_CONTENT_STORAGE_STRATEGY.md)** — Architectural Decision Record for Cloudflare R2 Object Storage pipeline.
6. 📜 **[docs/ADR-015_SUPABASE_ENTERPRISE_DATABASE_MIGRATION_AND_AUTH.md](docs/ADR-015_SUPABASE_ENTERPRISE_DATABASE_MIGRATION_AND_AUTH.md)** — Architectural Decision Record for Supabase database migration & Auth.
7. 📜 **[docs/ADR-013_URL_SCHEMA_AND_USER_APP_OWNERSHIP.md](docs/ADR-013_URL_SCHEMA_AND_USER_APP_OWNERSHIP.md)** — Architectural Decision Record for URL schema & ownership.
8. 🧠 **[docs/ADR-014_AGENT_SESSION_STORE_AND_BUILDSPEC_PERSISTENCE.md](docs/ADR-014_AGENT_SESSION_STORE_AND_BUILDSPEC_PERSISTENCE.md)** — Architectural Decision Record for Agent Session Store & living BuildSpec state hydration.
9. 📡 **[docs/DEVELOPER_API_AND_REST_REFERENCE.md](docs/DEVELOPER_API_AND_REST_REFERENCE.md)** — REST API payloads, `/api/sandbox` CAS endpoints, Supabase client SDK usage.
10. 🤖 **[docs/AGENT_TOOL_REFERENCE.md](docs/AGENT_TOOL_REFERENCE.md)** — Tool & REST API surface for autonomous AI coding agents (Gemma 4, Antigravity, Claude, Cursor).
11. 🌐 **[docs/DEPLOYMENT_AND_SUBDOMAINS_GUIDE.md](docs/DEPLOYMENT_AND_SUBDOMAINS_GUIDE.md)** — Wildcard DNS (`*.galx.ai`), CNAME targets, Supabase production deployment.
12. 🧩 **[docs/EMBEDDING_AND_WEB_COMPONENTS.md](docs/EMBEDDING_AND_WEB_COMPONENTS.md)** — `<galx-app>` Web Component, React/Next.js, Notion, Webflow integration.
13. ❓ **[docs/TROUBLESHOOTING_AND_FAQ.md](docs/TROUBLESHOOTING_AND_FAQ.md)** — FAQs, Supabase RLS diagnostics, R2 CAS sandbox hydration, Next.js dynamic params.
14. ⚡ **[docs/PERFORMANCE_AND_MECHANICAL_SYMPATHY.md](docs/PERFORMANCE_AND_MECHANICAL_SYMPATHY.md)** — V8 TurboFan monomorphic shape preservation, zero-GC memory.
15. 🛡️ **[docs/SECURITY_AND_RBAC_SPECIFICATION.md](docs/SECURITY_AND_RBAC_SPECIFICATION.md)** — PostgreSQL RLS policies, reserved handle protection, Shadow DOM encapsulation.
16. 🎤 **[docs/VOCAL_AI_AND_WORD_KARAOKE_SPEC.md](docs/VOCAL_AI_AND_WORD_KARAOKE_SPEC.md)** — Speech recognition, luminous word karaoke, 3D waveform visualizer.
17. 📦 **[docs/INFINITE_PASS_PROGRESSION_ENGINE.md](docs/INFINITE_PASS_PROGRESSION_ENGINE.md)** — Pass mechanics, XP formulas, AST mutations, snapshot permalinks.
18. 🤝 **[CONTRIBUTING.md](CONTRIBUTING.md)** — Open-source contributor guidelines & git workflows.


---

## 🚀 Quick Start & Environment Setup

### 1. Configure Environment Variables (`.env.local`):
```bash
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

### 2. Run Database Migration:
Execute [`supabase/schema.sql`](supabase/schema.sql) in your Supabase project SQL Editor to apply the 13 tables, RLS policies, triggers, and RPC functions.

### 3. Install & Start Next.js Server:
```bash
npm install
npm run dev
```

### 4. Verification & Build:
```bash
npx tsc --noEmit
npm run build
```

### 5. Cloudflare DNS & Production Deployment:
```bash
# Provision Cloudflare DNS records (@, www, *, pub-r2, cname)
CLOUDFLARE_API_TOKEN="your-cf-token" npm run dns:setup

# Deploy database migrations to Supabase
npm run db:deploy

# Deploy app to Vercel Production
npx vercel --prod
```
