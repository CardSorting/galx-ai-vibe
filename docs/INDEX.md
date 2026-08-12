# galx.ai — Master Architecture & Documentation Index

Welcome to the central documentation index for **galx.ai — Voice AI Web App Engine, Supabase Backend & R2 CAS Sandbox Subsystem**.

---

## 🏗️ End-to-End System Subsystem Map

```mermaid
flowchart TD
    subgraph Client & Edge Routing
        Browser["User Browser / Client"]
        VanityURL["Vanity URL: /@username/appSlug"]
        SubdomainURL["Subdomain: username.galx.ai"]
        EmbedWidget["<galx-app> Web Component Widget"]
        Middleware["Next.js Edge Middleware"]
    end

    subgraph REST Control Plane & Auth
        SupaAuth["Supabase Auth SSR (/login, /signup)"]
        SandboxAPI["GET/POST /api/sandbox (CAS & Speculative Branches)"]
        LumiAPI["POST /api/lumi (Workers AI @cf/zai-org/glm-4.7-flash)"]
        R2API["GET/POST /api/r2 (Cloudflare R2 Direct Uploads)"]
    end

    subgraph Data & Storage Engine
        SupabaseDB["Supabase PostgreSQL (13-Table Enterprise Schema + Migrations 00-08)"]
        R2CAS["Cloudflare R2 CAS Store (sandboxes/_cas/blobs/{sha256})"]
        OverlayFS["Virtual Layered OverlayFS (Base Layer + User Overlay)"]
        SymbolMap["AST Symbol Graph Cache (symbol_map.json)"]
    end

    Browser --> VanityURL
    Browser --> SubdomainURL
    Browser --> EmbedWidget
    VanityURL --> Middleware
    SubdomainURL --> Middleware

    Middleware --> SupaAuth
    Middleware --> SandboxAPI
    Middleware --> LumiAPI
    Middleware --> R2API

    SandboxAPI --> R2CAS
    SandboxAPI --> OverlayFS
    SandboxAPI --> SymbolMap
    SandboxAPI --> SupabaseDB

    LumiAPI --> R2CAS
    LumiAPI --> SupabaseDB
```

---

## 📌 Architectural Decision Records (ADRs)

| ADR | Title | Subsystem | Status |
| :--- | :--- | :--- | :--- |
| **[ADR-013](ADR-013_URL_SCHEMA_AND_USER_APP_OWNERSHIP.md)** | URL Schema & User App Ownership Routing | App Router (`/@username/[slug]`) | Accepted |
| **[ADR-014](ADR-014_AGENT_SESSION_STORE_AND_BUILDSPEC_PERSISTENCE.md)** | Agent Session Store & BuildSpec State Hydration | Session Store (`session-store.ts`) | Accepted |
| **[ADR-015](ADR-015_SUPABASE_ENTERPRISE_DATABASE_MIGRATION_AND_AUTH.md)** | Supabase Enterprise 13-Table PostgreSQL Backend | Database & Native Auth | Accepted |
| **[ADR-016](ADR-016_CLOUDFLARE_WORKERS_AI_LUMI_STRATEGY.md)** | Cloudflare Workers AI Endpoint & LUMI Integration | Workers AI (`@cf/zai-org/...`) | Accepted |
| **[ADR-017](ADR-017_CLOUDFLARE_R2_USER_CONTENT_STORAGE_STRATEGY.md)** | Cloudflare R2 Object Storage Strategy | R2 Bucket Manager | Accepted |
| **[ADR-018](ADR-018_R2_CAS_SANDBOX_AND_AGENT_ERGONOMICS_ENGINE.md)** | Cloudflare R2 CAS Sandbox Engine & Agent Ergonomics | CAS Sandboxing & AST Symbols | Accepted |
| **[ADR-019](ADR-019_MULTI_TURN_CONTEXT_SESSION_ENGINE_AND_TOKEN_DSL.md)** | Multi-Turn Context Sessions, Token DSL & Zero-Egress CAS Pointers | Lumi Agent Harness (`src/lib/lumi/`) | Accepted |
| **[ADR-020](ADR-020_STRIPE_PAYMENT_RAILS_AND_SUBSCRIPTION_USAGE_ENGINE.md)** | Stripe Payment Rails, Subscription Usage Metering & Security Engine | Billing & Subscriptions (`src/lib/subscriptions/`) | Accepted |
| **[ADR-021](ADR-021_LUMI_10_PILLAR_DOCUMENTATION_AND_KNOWLEDGE_GRAPH_STRATEGY.md)** | LUMI 10-Pillar Enterprise Docs Suite, AST Knowledge Graph & Health Telemetry Engine | Lumi Agent Harness (`src/lib/lumi/app-docs-engine.ts`) | Accepted |
| **[ADR-022](ADR-022_PROGRAMMATIC_ADMIN_SHIPPING_AND_CURATION_PLATFORM.md)** | Programmatic Admin Shipping Engine & Curated Experiments Platform | Admin API & Sandboxes (`src/app/api/admin/ship/`) | Accepted |

---

## 🚀 Technical Guides & API Specifications

| Guide | Description | Primary Target Audience |
| :--- | :--- | :--- |
| **[ARCHITECTURE.md](ARCHITECTURE.md)** | System flowchart, edge middleware, 13-table schema, and R2 CAS sandbox engine. | Architects & Engineers |
| **[PROGRAMMATIC_ADMIN_SHIPPING_GUIDE.md](PROGRAMMATIC_ADMIN_SHIPPING_GUIDE.md)** | Programmatic Admin API, VFS auto-inlining, batch shipping, health pings, rollbacks, webhooks, CLI & SDK guide. | Platform Engineers & Admins |
| **[DEVELOPER_API_AND_REST_REFERENCE.md](DEVELOPER_API_AND_REST_REFERENCE.md)** | Public REST APIs, `/api/sandbox`, Supabase SDK client usage. | Full-Stack Developers |
| **[MULTI_TURN_CONTEXT_SESSION_AND_TOKEN_DSL_GUIDE.md](MULTI_TURN_CONTEXT_SESSION_AND_TOKEN_DSL_GUIDE.md)** | Multi-turn context sessions, 3-tiered memory, Token DSL, AST code compaction, and DAG branching. | Agent Developers & Architects |
| **[AGENT_TOOL_REFERENCE.md](AGENT_TOOL_REFERENCE.md)** | AI Agent tool surface (Gemma 4, Antigravity, Claude, Cursor) & CAS sandbox briefs. | AI Agent Developers |
| **[DEPLOYMENT_AND_SUBDOMAINS_GUIDE.md](DEPLOYMENT_AND_SUBDOMAINS_GUIDE.md)** | DNS setup (`*.galx.ai`), custom domain CNAMEs, R2 CORS, and Supabase deployment. | DevOps & Platform Engineers |
| **[EMBEDDING_AND_WEB_COMPONENTS.md](EMBEDDING_AND_WEB_COMPONENTS.md)** | `<galx-app>` Web Component, `<iframe>` embeds, and R2 CDN asset delivery. | Third-Party Integrators |
| **[TROUBLESHOOTING_AND_FAQ.md](TROUBLESHOOTING_AND_FAQ.md)** | FAQs, Supabase RLS diagnostics, R2 CAS hydration, and Next.js 16 dynamic route params. | Support & Maintenance |
| **[PERFORMANCE_AND_MECHANICAL_SYMPATHY.md](PERFORMANCE_AND_MECHANICAL_SYMPATHY.md)** | V8 TurboFan monomorphic shapes, zero-GC memory allocation, and Web Crypto SHA-256 sympathy. | Performance Engineers |
| **[SECURITY_AND_RBAC_SPECIFICATION.md](SECURITY_AND_RBAC_SPECIFICATION.md)** | PostgreSQL RLS policies, handle protection, RBAC roles, and sandbox lease locks. | Security Auditors |
| **[CLOUDFLARE_WORKERS_AI_INTEGRATION_GUIDE.md](CLOUDFLARE_WORKERS_AI_INTEGRATION_GUIDE.md)** | Credentials, Workers AI REST verification, multi-model selection, and R2 VFS auto-sync. | AI Engineers |
| **[VOCAL_AI_AND_WORD_KARAOKE_SPEC.md](VOCAL_AI_AND_WORD_KARAOKE_SPEC.md)** | Speech recognition, luminous word karaoke, 3D waveform visualizer, and tactile chimes. | Frontend & Audio Engineers |
| **[INFINITE_PASS_PROGRESSION_ENGINE.md](INFINITE_PASS_PROGRESSION_ENGINE.md)** | Pass mechanics, builder XP formulas, AST mutations, and R2 CAS pass snapshots. | Game & Product Designers |

---

## ⚡ Master REST Control Plane Map

| Route Endpoint | Supported Actions | Description |
| :--- | :--- | :--- |
| `/api/sandbox` | `hydrate`, `get_manifest`, `get_agent_brief`, `get_agent_symbol_map`, `sync_cas_delta`, `batch_check_blobs`, `create_branch`, `merge_branch`, `abort_branch`, `create_checkpoint`, `rollback_checkpoint`, `acquire_lease`, `release_lease`, `audit_references` | Cloudflare R2 Content-Addressable Storage (CAS) Sandbox & Agent Ergonomics Control Plane. |
| `/api/lumi` | `build`, `turn`, `getHistory`, `rewindTurn`, `forkBranch`, `mergeBranch`, `exportSession`, `importSession`, `setDslPolicy`, `dslPlan`, `config` | Cloudflare Workers AI Model `@cf/zai-org/glm-4.7-flash` code evolution engine & Context Session DAG control plane. |
| `/api/r2` | `upload_webapp`, `upload_file`, `getFile`, `delete_file`, `config` | Direct Cloudflare R2 object storage operations with presigned S3 URL support. |
| `/api/billing/checkout` | `planId`, `billingCycle` | Processes inline Stripe checkout sessions and updates user subscription entitlements. |
| `/api/webhooks/stripe` | `POST` | Verified Stripe signature webhook listener processing subscription events. |
| `/api/account/subscription` | `GET`, `POST` | User subscription matrix state and tier synchronization route. |
| `/api/account/usage` | `GET`, `POST` | Metered build credit and storage ledger usage tracking route. |
| `/api/account/usage/security` | `GET` | Diagnostic health endpoint auditing rate limits, optimistic version locks, and HMAC event signatures. |
| `/api/admin/ship` | `POST`, `GET`, `PATCH`, `DELETE`, `batch`, `rollback`, `status`, `schema`, `webhooks` | Programmatic Admin Shipping Engine for multi-file VFS bundling, health pings, rollbacks, and OpenAPI generation. |
| `/api/account/developer-keys` | `GET`, `POST`, `DELETE` | Developer API Keys (`galx_dev_...`) management endpoint. |
| `/api/account/developer-webhooks` | `GET`, `POST`, `DELETE`, `deliveries`, `redeliver` | Developer Webhooks subscriptions, HTTP delivery inspector logs, and manual redelivery test engine. |
| `/api/u/[username]/apps` | Standard `GET` | Queries user public app catalog, stars, forks, and badges directly from Supabase DB. |
| `/api/og` | `username`, `slug` | Dynamically renders SVG social preview cards for social link sharing. |
| `/api/tts` | Standard `POST` | Text-To-Speech voice synthesis audio stream provider. |

---

## 🛠️ Repository Root Documents

- 📜 **[README.md](../README.md)** — Executive overview, system architecture, database overview, and documentation suite index.
- 🤝 **[CONTRIBUTING.md](../CONTRIBUTING.md)** — Open-source development setup, git branch naming, and commit conventions.
- 📜 **[CHANGELOG.md](../CHANGELOG.md)** — Release history from v2.0.0 through v3.0.0.
