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
- **SELECT**: `visibility IN ('public', 'unlisted') OR auth.uid() = owner_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')`.
- **INSERT**: `auth.uid() = owner_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')`.
- **UPDATE**: `auth.uid() = owner_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')`.
- **DELETE**: `auth.uid() = owner_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')`.

### 2b. App Bookmarks RLS:
- **SELECT / INSERT / UPDATE / DELETE**: Strict owner isolation (`user_id = (SELECT auth.uid())`).

---

## 🔑 Programmatic Developer & Admin Security Model

The Programmatic Shipping Engine implements a zero-trust triple authentication guard ([`auth.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/admin/auth.ts)):

1. **Secret Admin API Key Header (`x-admin-api-key`)**:
   - Compares header token against `ADMIN_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` environment secrets using timing-safe comparisons.
2. **Developer API Key Header (`x-developer-api-key`)**:
   - Compares SHA-256 hash of incoming `galx_dev_...` tokens against `key_hash` entries in `public.developer_api_keys`.
   - Resolves owner `user_id` and handle (`@username`) and sets `shipped_via = 'developer_sdk'`.
3. **Token Bucket Window Rate Limiter**:
   - Developer keys are rate-limited to 60 requests per 60-second window. Exceeding limits returns `HTTP 429 Too Many Requests` with reset headers.
4. **Session JWT Verification**:
   - Verifies user JWT session via `supabase.auth.getUser()` and checks `public.profiles.role` for admin actions.
5. **Developer Webhook Delivery Inspector & Signed HMAC Signatures**:
   - Webhook events compute HMAC-SHA256 signatures (`x-galx-signature`) using secret tokens (`whsec_...`).
   - Every delivery attempt is logged in `public.developer_webhook_logs` with RLS isolation (`user_id = auth.uid()`).

---

## 🛡️ VFS Security Sandbox & Zero-Egress Client Invisibility (ADR-021)

1. **Client Frame Sandbox Attributes**: Client application previews render inside sandboxed `<iframe sandbox="allow-scripts allow-same-origin">` to prevent parent window DOM access.
2. **Zero-Trust Input Sanitization**: User inputs are sanitized against XSS vectors using HTML entity encoding.
3. **Zero-Egress Shadow Ledger**: The 10-pillar documentation suite (`SECURITY.md`, `ADR.md`, etc.) and `.lumi/` AST symbol knowledge graph persist strictly in background VFS memory maps and SHA-256 CAS blob pointers. The client preview iframe loads `/index.html` exclusively.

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

---

## 🔮 Multi-Turn Agent Session Security & RLS Context Isolation

Multi-turn context session history, token DSL policies, and tree branches in `public.agent_sessions` are locked under paranoid PostgreSQL Row Level Security (RLS):

```sql
-- Enable & Force RLS
ALTER TABLE public.agent_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_sessions FORCE ROW LEVEL SECURITY;

-- Default DENY ALL except explicit session owner
CREATE POLICY "Agent sessions viewable by session owner or public"
  ON public.agent_sessions FOR SELECT
  USING (user_id IS NULL OR (select auth.uid()) = user_id);

CREATE POLICY "Users can manage their agent sessions"
  ON public.agent_sessions FOR ALL
  TO authenticated
  USING (user_id IS NULL OR (select auth.uid()) = user_id)
  WITH CHECK (user_id IS NULL OR (select auth.uid()) = user_id);
```

1. **Zero Secret Leaks**: API tokens for Cloudflare Workers AI (`CLOUDFLARE_API_TOKEN`) and Supabase Service Role keys remain strictly server-side in API routes, never exposed to client-side JS bundles.
2. **Context Window Cross-Tenant Isolation**: Row Level Security guarantees User A cannot inspect, fork, or merge context session branches belonging to User B.
3. **Plan-Cached RLS Expressions**: Using `(select auth.uid())` inside RLS policies enables PostgreSQL query planner caching, preventing performance overhead during high-velocity multi-turn dialogue passes.

---

## 🔒 Cloudflare API Token Scoping & DNS Security

1. **Least-Privilege Token Scoping**:
   - `CLOUDFLARE_API_TOKEN` used by [`scripts/setup-cloudflare-dns.mjs`](file:///Users/bozoegg/Desktop/GALX-AI/scripts/setup-cloudflare-dns.mjs) requires strictly scoped permissions (**Zone → DNS → Edit** for `galx.ai`).
   - Workers AI tokens require strictly **Workers AI → Edit** permissions.
2. **CDN Proxy Isolation**:
   - Vercel DNS records (`@`, `www`, `*`, `cname`) are configured as **DNS Only** (Grey Cloud) to allow direct edge SSL termination and Next.js Edge Middleware header inspections.
   - Public R2 CAS asset CDN (`pub-r2`) is **Proxied** (Orange Cloud) to leverage Cloudflare DDoS protection and global CDN caching.


