# ADR-015: Supabase Enterprise Database Migration, Auth & Row Level Security

## Status
**Accepted** — Implemented on 2026-08-11 across `supabase/schema.sql`, `src/lib/supabase/`, native auth pages (`/login`, `/signup`, `/auth/`), and database service helpers.

---

## Context
Prior to this decision, user accounts, app ownership, domain mappings, card sorting discovery selections, guided spec histories, and AI agent sessions relied on local in-memory state and `localStorage`. While fast for single-user local development, multi-user deployment required a production-grade, relational backend with multi-tenant data isolation, native authentication, role-based security, atomic engagement analytics, and server-side rendering support.

To graduate **galx.ai** to an enterprise production platform, we required:
1. Native inline authentication pages (`/login`, `/signup`, `/auth/forgot-password`, `/auth/reset-password`) using Supabase Auth SSR.
2. A normalized PostgreSQL database schema covering all 13 core domain entities.
3. PostgreSQL Row Level Security (RLS) policies enforcing multi-tenant isolation.
4. Database PL/pgSQL triggers (`handle_new_user`, `set_updated_at`) and atomic RPC functions (`increment_app_views`, `star_app`, `unstar_app`).
5. A **Hybrid Local-First Fallback Architecture** ensuring 100% backward compatibility and zero runtime exceptions if Supabase credentials are missing.

---

## Architectural Decision

### 1. Enterprise 13-Table PostgreSQL DDL Schema (`supabase/schema.sql`)
We implemented a production DDL migration defining 13 normalized tables:
- `profiles`: User account details tied to `auth.users(id)`.
- `apps`: Core application registry storing owner metadata, visibility, theme config, fork lineage, and engagement metrics.
- `app_stars`: Relational stars/favorites table with unique `(app_id, user_id)` constraint.
- `app_collaborators`: Multi-user access control table with role permissions (`editor`, `viewer`, `admin`).
- `app_transfers`: Ownership transfer audit log.
- `app_domains`: Custom domain and vanity subdomain routing registry.
- `app_passes`: Pass progressions and buildspec snapshots.
- `agent_sessions`: AI Agent chat session state and pass snapshots.
- `user_discovery_selections`: Card Sorting Engine choices and compiled prompts.
- `guided_spec_history`: Auto Agency Engine breadboard specs and living build briefs.
- `app_comments`: Community discussion table for published apps.
- `app_deployments`: Deployment build logs and hosting status table.
- `user_activity_logs`: User profile creation and interaction feed table.

### 2. Analytical SQL Views & PL/pgSQL Triggers
- **`user_stats_view`**: Aggregates `total_apps`, `total_stars`, `total_forks`, and `total_views` per user profile.
- **`trending_apps_view`**: Dynamic ranking score view (`stars_count * 3 + forks_count * 5 + views_count * 0.1`).
- **`handle_new_user()`**: Trigger on `auth.users` insertion to auto-instantiate profiles.
- **`set_updated_at()`**: Trigger auto-updating timestamps.
- **`increment_app_views(p_app_id)`**: Atomic SQL view counter increment RPC.
- **`star_app(p_app_id)` & `unstar_app(p_app_id)`**: Atomic SQL star toggle RPC.

### 3. Native Inline Supabase Auth Pages
- **`/login`**: Native Sign In page with email/password authentication, GitHub OAuth, error HUD, and return redirect handling.
- **`/signup`**: Native Sign Up page with vanity `@username` preview and GitHub OAuth registration.
- **`/auth/forgot-password`**: Password reset request page utilizing Supabase `resetPasswordForEmail`.
- **`/auth/reset-password`**: Password update page for users arriving from reset link email callbacks.
- **`/auth/callback/route.ts`**: Server-side PKCE code exchange handler.

### 4. Hybrid Local-First Fallback Architecture
All backend services check `isSupabaseConfigured()`. If Supabase credentials are not present, services fall back cleanly to local memory and `localStorage` mock data without throwing runtime errors.

---

## Consequences

### Positive
- **Production Persistence**: Multi-user persistence across applications, AI agent sessions, domain mappings, and social interactions.
- **Zero-Friction Fallback**: 100% functional local offline capability when Supabase keys are unconfigured.
- **Atomic Concurrency**: Offloaded view counters and star toggles to database PL/pgSQL functions.
- **Type Safety**: Complete TypeScript definitions in `src/lib/supabase/types.ts` with 0 type errors (`npx tsc --noEmit`).

### Negative
- Requires executing `supabase/schema.sql` migration script on new Supabase projects.
