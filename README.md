<div align="center">

# ⚡ galx.ai — Voice AI Web App Engine & Supabase Backend

### **Deterministic Voice Application Synthesis, Supabase Auth & 13-Table PostgreSQL Architecture**

*An enterprise Next.js Vibecoding Platform featuring pure spoken voice orb interactions, native inline Supabase Auth (`/login`, `/signup`), 13-table PostgreSQL schema, canonical user account routing (`/u/[username]/[appSlug]`), `@username` vanity handles, `username.galx.ai` subdomain engines, visual fork provenance trees, and Web Component embed widgets.*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16+-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![galx.ai](https://img.shields.io/badge/Domain-galx.ai-F59E0B?style=for-the-badge)](https://galx.ai)

<br/>

| **Core Navigation** | **Documentation & Specs** | **Subsystem Source Code** |
|---|---|---|
| 📌 [Executive Brief](#-executive-brief) | 🗄️ [Supabase DDL Migration](supabase/schema.sql) | 🔮 [Voice Orb Engine](src/components/Vibecoding/VoiceOrbCanvas.tsx) |
| 🔑 [Supabase Auth & Pages](#-supabase-authentication--inline-pages) | 🚀 [Architecture Spec](docs/ARCHITECTURE.md) | 🎴 [Dynamic A/B Overlay](src/components/Vibecoding/VoiceAbDecisionOverlay.tsx) |
| 🗄️ [13-Table Database Schema](#%EF%B8%8F-enterprise-supabase-13-table-database-schema) | 📚 [14-File Documentation Suite](#-complete-14-file-documentation-suite) | 🎮 [Playable App Stage](src/components/Vibecoding/PlayableAppStage.tsx) |
| 🌐 [URL Schema & Ownership](#-url-schema--native-routes) | 📜 [Database ADR-015](docs/ADR-015_SUPABASE_ENTERPRISE_DATABASE_MIGRATION_AND_AUTH.md) | ⚡ [Monolithic VFS API](src/app/api/lumi/route.ts) |

---

</div>

## 📌 Executive Brief

**galx.ai** is an enterprise-grade Voice-to-Web Application Builder powered by Next.js App Router and Supabase Backend. It replaces complex visual toolbars with a **Zen 3D Glowing Voice Orb Stage**. Users synthesize web applications purely through natural spoken voice dialogue.

When design decisions arise, galx.ai presents **two luminous choice cards** (`[ Option A ]` vs `[ Option B ]`). Once resolved, the application compiles in real time into an **Infinite Pass Evolution Loop**.

Each application is backed by a 13-table PostgreSQL Supabase database, owned by a user account, published with canonical routing (`/u/[username]/[appSlug]`), accessible via vanity handles (`/@username/appSlug`) or subdomains (`username.galx.ai`), and embeddable anywhere using standalone Web Components (`<galx-app>`).

---

## 🔑 Supabase Authentication & Native Inline Pages

galx.ai includes dedicated, native inline authentication pages with full Supabase Auth PKCE cookie session exchange:

- 🔐 **`/login`**: Native Sign In page with email/password authentication, GitHub OAuth, error HUD, and return redirect handling.
- 📝 **`/signup`**: Native Sign Up page with automatic `@username` vanity preview and GitHub OAuth registration.
- 🔑 **`/auth/forgot-password`**: Dedicated password reset request page utilizing Supabase `resetPasswordForEmail`.
- 🔄 **`/auth/reset-password`**: Password update page for users arriving from reset link email callbacks.
- ⚡ **`/auth/callback/route.ts`**: Server-side PKCE code exchange handler.

---

## 🗄️ Enterprise Supabase 13-Table Database Schema

The database migration DDL in [`supabase/schema.sql`](supabase/schema.sql) includes 13 normalized tables, analytical SQL Views, PL/pgSQL triggers, and atomic RPC functions:

1. **`public.profiles`**: Primary user profile table tied to `auth.users(id)`.
2. **`public.apps`**: Core application registry storing owner metadata, visibility, theme config, fork lineage, and metrics.
3. **`public.app_stars`**: Relational table for user app stars/favorites with unique `(app_id, user_id)` constraint.
4. **`public.app_collaborators`**: Multi-user role-based access control (`editor`, `viewer`, `admin`).
5. **`public.app_transfers`**: Audit log for app ownership transfers.
6. **`public.app_domains`**: Subdomain and custom domain mapping registry.
7. **`public.app_passes`**: Pass progressions and buildspec snapshots.
8. **`public.agent_sessions`**: LUMI AI Agent chat session state, context window history, hierarchical memory (Short/Medium/Long-Term), Context Token DSL policies (`context_dsl_policy`), AST code compaction metrics (`dsl_execution_metrics`), context telemetry (`context_telemetry`), DAG tree branches (`branch_id`, `parent_session_id`), and turn snapshots.
9. **`public.user_discovery_selections`**: Persistence table for Card Sorting Engine choices.
10. **`public.guided_spec_history`**: Persistence table for Auto Agency Engine build briefs.
11. **`public.app_comments`**: Social community discussion table for published apps.
12. **`public.app_deployments`**: Deployment build logs and hosting status table.
13. **`public.user_activity_logs`**: Activity audit feed table for user creations, forks, stars, and transfers.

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
