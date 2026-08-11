# galx.ai — Security Model, Supabase RLS & RBAC Specification

This document defines the threat model, PostgreSQL Row Level Security (RLS) policies, handle sanitization policies, Role-Based Access Control (RBAC), and Shadow DOM isolation standards implemented across **galx.ai**.

---

## 🛡️ Security Architecture Overview

```mermaid
flowchart TD
    Input["User Request"] --> EdgeMiddleware["Next.js Edge Middleware"]
    EdgeMiddleware --> SupaSession["Supabase updateSession() Token Refresh"]
    SupaSession --> Validator["LumiUrlSchema.validateUsername"]
    Validator -->|Valid Handle| SupaRLS["Supabase PostgreSQL RLS Policies"]
    Validator -->|Reserved / Malicious| Error["Reject HTTP 400 Bad Request"]
    
    SupaRLS -->|auth.uid() = owner_id| Modify["Allow Database Mutation"]
    SupaRLS -->|Unauthorized| Block["Deny Access (HTTP 403 Forbidden)"]
```

---

## 🗄️ PostgreSQL Row Level Security (RLS) Policies

All 13 PostgreSQL tables in `supabase/schema.sql` are secured with Row Level Security (RLS) enabled.

### 1. Profiles RLS:
- **SELECT**: Public read access (`true`).
- **INSERT**: Authenticated user self-insert check (`auth.uid() = id`).
- **UPDATE**: Authenticated user self-update check (`auth.uid() = id`).

### 2. Apps RLS:
- **SELECT**: `visibility IN ('public', 'unlisted') OR auth.uid() = owner_id`.
- **INSERT**: Owner check (`auth.uid() = owner_id`).
- **UPDATE**: Owner check (`auth.uid() = owner_id`).
- **DELETE**: Owner check (`auth.uid() = owner_id`).

### 3. App Collaborators RLS:
- **SELECT**: Allowed if parent app is viewable by user.
- **ALL**: Owner check (`EXISTS (SELECT 1 FROM apps WHERE apps.id = app_collaborators.app_id AND apps.owner_id = auth.uid())`).

### 4. App Stars RLS:
- **SELECT**: Public read access (`true`).
- **INSERT**: User self-star check (`auth.uid() = user_id`).
- **DELETE**: User self-unstar check (`auth.uid() = user_id`).

---

## 🔒 Handle Sanitization & Reserved Keyword Protection

To prevent route hijacking (e.g. attempting to claim handle `@admin`, `@api`, `@explore`, or `@settings`), handles are sanitized against `RESERVED_HANDLES` in `url-schema.ts`:

```typescript
const RESERVED_HANDLES = new Set([
  'api', 'u', 'v', 'studio', 'account', 'explore', 'admin', 'auth', 'settings',
  'trending', 'login', 'signup', 'dashboard', 'billing', 'help', 'docs'
]);
```

---

## 👥 Co-Creator Role-Based Access Control (RBAC)

User applications support multi-user collaboration with granular roles:

| Role | Edit Code | Change Visibility | Transfer Ownership | Delete App |
| :--- | :---: | :---: | :---: | :---: |
| **Owner** | ✅ | ✅ | ✅ | ✅ |
| **Editor** | ✅ | ❌ | ❌ | ❌ |
| **Viewer** | ❌ | ❌ | ❌ | ❌ |

---

## ⚡ Cloudflare R2 Sandbox Lease Locks & Session Authorization Security

The R2 CAS Sandbox control plane (`/api/sandbox`) enforces zero-trust session security:

1. **Supabase JWT Session Validation**: Every mutation endpoint (`sync_cas_delta`, `create_branch`, `acquire_lease`) validates the authenticated user JWT session via `supabase.auth.getUser()`.
2. **Per-Project R2 Namespace Isolation**: Sandbox objects are strictly partitioned under `sandboxes/{username}/{appSlug}/`. API handlers verify that the session user matches `{username}` or has verified `editor` co-creator permissions.
3. **Optimistic Lease Locks**:
   - `acquireLease(username, appSlug, ttlMs)` generates a cryptographically random lock token (`lock_{timestamp}_{random}`).
   - Submissions without matching lock tokens are rejected, protecting sandbox manifests from multi-agent or concurrent user write collisions.

