# Changelog — galx.ai

All notable changes to **galx.ai — Voice AI Web App Engine & Vibecoding Studio** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [3.0.0] - 2026-08-11

### Added
- **Cloudflare R2 Content-Addressable Storage (CAS) Sandbox Engine (`src/lib/storage/r2_sandbox_manager.ts`)**:
  - Implemented SHA-256 CAS blob storage (`sandboxes/_cas/blobs/{sha256}`) with zero-copy deduplication across project forks, template instantiations, and pass snapshots.
  - Added Virtual Layered OverlayFS merging immutable Base Layer templates (`templates/{templateId}/manifest.json`) with User Overlay layers.
  - Added Bi-Directional Delta Ledger (`delta_ledger.json`) tracking atomic file mutations (`UPSERT`, `DELETE`, `PATCH`).
- **Agent Ergonomics & AST Symbol Graph Subsystem**:
  - Created Token-Compact Agent Brief generator (`get_agent_brief`) producing <1KB JSON workspace file tree briefs.
  - Implemented AST Symbol Graph Indexer (`get_agent_symbol_map`) scanning JS/TS code to build exported function, component, type, and route symbol maps for zero-hallucination agent lookup.
  - Added Self-Healing Code Smell Repair engine (`auditAndRepairCodeSmells`) auto-fixing trailing semicolons and unclosed HTML wrapper tags.
- **Virtual Speculative Branching & AST Diagnostics Engine**:
  - Implemented `createSpeculativeBranch`, `mergeBranch`, and `abortBranch` enabling agents to test complex refactors on zero-copy isolated branches (`branches/{branchName}.json`) before atomic promotion.
  - Added Broken Import Reference Diagnostic Auditor (`auditAgentReferences`) scanning workspace files for invalid relative imports.
- **Supabase Database Migrations 02 through 08**:
  - Created migrations `20260811000002` through `20260811000008` adding R2 tracking, CAS root hashes, OverlayFS parent pointers, GC ledgers, checkpoint manifests, AST symbol maps, active swarm locks, active speculative branches, and reference diagnostics.
- **Control Plane REST Route Handler (`src/app/api/sandbox/route.ts`)**:
  - Exposed `hydrate`, `get_manifest`, `get_agent_brief`, `get_agent_symbol_map`, `sync_cas_delta`, `batch_check_blobs`, `create_branch`, `merge_branch`, `abort_branch`, `create_checkpoint`, `rollback_checkpoint`, `acquire_lease`, `release_lease`, and `audit_references`.
- **Architectural Decision Record ADR-018**:
  - Created `docs/ADR-018_R2_CAS_SANDBOX_AND_AGENT_ERGONOMICS_ENGINE.md`.

---

## [2.9.0] - 2026-08-11


### Added
- **Enterprise Supabase 13-Table PostgreSQL Database Schema (`supabase/schema.sql`)**:
  - Implemented production DDL migration defining 13 normalized tables (`profiles`, `apps`, `app_stars`, `app_collaborators`, `app_transfers`, `app_domains`, `app_passes`, `agent_sessions`, `user_discovery_selections`, `guided_spec_history`, `app_comments`, `app_deployments`, `user_activity_logs`).
  - Added analytical SQL Views (`user_stats_view`, `trending_apps_view`).
  - Added Row Level Security (RLS) policies enforcing multi-tenant isolation across all 13 tables.
  - Added PL/pgSQL triggers (`handle_new_user`, `set_updated_at`) and atomic RPC functions (`increment_app_views`, `star_app`, `unstar_app`).
- **Native Inline Supabase Auth Pages**:
  - Created `/login` (dedicated Sign In page with email/password, GitHub OAuth, error HUD, redirect handling).
  - Created `/signup` (dedicated Sign Up page with vanity `@username` preview and GitHub OAuth registration).
  - Created `/auth/forgot-password` (password reset request page using Supabase `resetPasswordForEmail`).
  - Created `/auth/reset-password` (password update page for reset link callbacks).
  - Created `/auth/callback/route.ts` (server-side PKCE code exchange handler).
- **Hybrid Local-First Fallback Architecture**:
  - Added clean local fallback to memory and `localStorage` across all services (`user-ownership.ts`, `domain-mapping.ts`, `session-store.ts`, `card-sorting-engine.ts`, `auto-agency-engine.ts`) if Supabase environment variables are missing.
- **Full Database Sync & Persistence Integration**:
  - Integrated Supabase database queries into `/explore`, `/account`, `/u/[username]`, `/u/[username]/[appSlug]`, `/api/u/[username]/apps`, `UserActivityFeed.tsx`, `UserAppCard.tsx`, `CollaboratorsModal.tsx`, `TransferOwnershipModal.tsx`, and `VibecodingStudio.tsx`.
- **Architectural Decision Record ADR-015**:
  - Created `docs/ADR-015_SUPABASE_ENTERPRISE_DATABASE_MIGRATION_AND_AUTH.md`.

---

## [2.8.0] - 2026-08-10

### Added
- **Agent Session Store & Living BuildSpec Persistence (`session-store.ts`)**:
  - Implemented `AgentSessionStoreService` PubSub session manager and `useAgentSession` custom React hook.
  - Added automatic local storage auto-save and state hydration under `galx_session_v2_${sessionId}` key.
  - Carried forward living `DynamicBuildSpec` (scope ledger, open brief gaps, active extensions, risks, readiness %) and dialogue turn transcript from pre-build voice discovery into live app stage (`PlayableAppStage` / `FloatingAgentBubbleWidget`).
  - Added turn-by-turn `DynamicBuildSpecInferrer.inferFromUserTurn` execution on post-build app stage turns.
- **Page-Refresh Immunity**: Reloading `/studio/[sessionId]` recovers 100% of session messages, buildspec readiness %, open brief gaps, active extensions, and pass state.
- **Pass Version Snapshots & Audit Trails**: Every compilation pass records a `PassSnapshot` with pass rollbacks in `VersionHistoryDrawer`.
- **Built-in Spec Export / Import**: Added JSON export and import for `DynamicBuildSpec`.
- **Documentation Suite Updates**: Added `docs/ADR-014_AGENT_SESSION_STORE_AND_BUILDSPEC_PERSISTENCE.md` and updated `docs/ARCHITECTURE.md` & `README.md`.

---

## [2.1.0] - 2026-08-10

### Added
- **World-Class URL Schema & Creation Routing Architecture**:
  - Implemented `/create`, `/new`, `/studio`, and `/studio/[sessionId]` App Router creation routes.
  - Added query parameter parsing (`?prompt=...`, `?template=...`, `?fork=...`, `?sessionId=...`) across homepage and studio creation entry points.
  - Added root handle vanity rewrites (`/[username]` and `/[username]/[appSlug]`) in `middleware.ts`.
  - Added `getHomepageUrl()`, `getCreateAppUrl()`, `getStudioSessionUrl()`, `getShortUserUrl()`, and `getShortAppUrl()` helpers to `LumiUrlSchema`.
- **Homepage Prompt Router Integration**:
  - Submitting a prompt on homepage (`/`) allocates a unique session ID and issues a clean `router.push('/studio/[sessionId]?prompt=...')`, preserving browser history, back/forward navigation, deep-linking, and shareability.
  - Wrapped homepage content in `<React.Suspense>` for static bailing compliance in Next.js 16 App Router.
- **Global Navbar Action Button**: Added "+ Create App" button routing directly to `LumiUrlSchema.getCreateAppUrl()`.

---

## [2.0.0] - 2026-08-10

### Added
- **galx.ai Canonical URL Schema & Dynamic Routing**: Implemented `/u/[username]`, `/u/[username]/[appSlug]`, `/u/[username]/[appSlug]/v/[passId]`, `/u/[username]/[appSlug]/[embed|diff|qr]`, and `/account` dynamic App Router pages.
- **Edge Middleware Vanity Handle & Subdomain Rewriter (`middleware.ts`)**: Added Next.js edge middleware transparently rewriting `/@username/[appSlug]` vanity handles and `username.galx.ai` host headers to canonical user app routes.
- **User Ownership & Co-Creation Service (`user-ownership.ts`)**: Added `UserOwnershipService` managing `UserProfile` and `AppOwnership` data structures, app creation, ownership transfers, remixing/forking, starring, view analytics counter (`viewsCount`), and co-creator permissions (`collaborators`).
- **Interactive Modals Suite**:
  - `ForkLineageModal.tsx`: Visual provenance tree graph connecting parent origin creators to child remixes.
  - `CollaboratorsModal.tsx`: Management modal for adding co-creators with `'editor'` or `'viewer'` roles.
  - `EmbedWidgetModal.tsx`: Production HTML `<iframe>` and `<galx-app>` Web Component embed code generator.
  - `TransferOwnershipModal.tsx`: Safe app ownership transfer dialog with handle confirmation validation.
- **Standalone Web Component Widget (`public/widget/galx-app.js`)**: Created production `<galx-app username="..." slug="...">` script for third-party embedding.
- **Global Community Explorer (`src/app/explore/page.tsx`)**: Created `/explore` discovery hub featuring search bar, tag pills, top creator spotlight, and trending projects grid.
- **Global Glass Navbar (`Navbar.tsx`) & Root Layout Integration**: Mounts sticky glass header with `galx.ai` logo, primary navigation links, active profile badge, and instant account switcher dropdown across all routes.
- **Dynamic APIs**: Added GET `/api/u/[username]/apps` REST JSON endpoint and GET `/api/og` SVG social card image renderer.
- **Creator Verified Badges & Toast Notifications**: Added `VerifiedBadge.tsx` component and `ToastHUD.tsx` glass notification system.
- **1-Click Source Code ZIP Exporter**: Added 1-click `Export 📥` source bundle downloader to `UserOwnershipHeader`.
- **ADR-013 Architectural Decision Record**: Created `docs/ADR-013_URL_SCHEMA_AND_USER_APP_OWNERSHIP.md`.

### Changed
- Standardized project branding on **galx.ai** across documentation (`README.md`, `ARCHITECTURE.md`), services (`domain-mapping.ts`), and headers.
- Converted legacy `/v/[appId]` single-segment routes to issue automated 307 server redirects to `/u/alex_dev/[appId]`.
