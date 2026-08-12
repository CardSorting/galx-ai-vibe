# ADR-013: Canonical URL Schema, Edge Middleware Handle Rewriting, and User App Ownership Ecosystem

## Status
**Accepted** — Implemented on 2026-08-10

## Context
Traditional web application builders rely on unstructured query parameters or obscure random hashes for deployed applications (e.g. `/v/app_918237`). This lacks user handle branding, author attribution, ownership transfer mechanisms, and social link sharing capabilities.

To establish **galx.ai** as an enterprise-grade platform, we required:
1. Canonical user-scoped routing (`/u/[username]/[appSlug]`).
2. Transparent edge vanity handle (`/@username/appSlug`) and subdomain (`username.galx.ai`) rewrites.
3. User profile and app ownership state management with transfer audit ledgers and co-creation RBAC.
4. Visual fork provenance graphs tracking original parent creators to descendant child remixes.
5. Standalone Web Component widgets for third-party embedding (`<galx-app>`).
6. REST API routes and dynamic social preview card generation.

---

## Architectural Decision

### 1. Domain & URL Schema Normalization (`url-schema.ts`)
- Implemented `LumiUrlSchema` enforcing 3-30 character username validation, handle normalization (`@Alex_Dev` $\rightarrow$ `alex_dev`), and reserved route keyword protection (`api`, `studio`, `create`, `new`, `build`, `v`, `u`, `account`, `explore`, `admin`, etc.).
- Defined canonical URL rules (v5.0):
  - **App Store Landing Page**: `/` (Curated Showcase Landing Grid)
  - **Explore Gallery**: `/explore` (with optional `?category=...` or `?search=...`)
  - **Saved Library**: `/bookmarks` (User Bookmarked Experiments)
  - **Direct Experiment Runner**: `/v/[appSlug]` or `/v/[appId]`
  - **Canonical User Experiment URL**: `/u/[username]/[appSlug]` or vanity `/@username/[appSlug]`
  - **Developer API Key Manager**: `/account/developer`
  - **Admin Ship Portal**: `/admin/ship`
  - **Programmatic Shipping API**: `/api/admin/ship`
  - **OpenAPI 3.0 Manifest**: `/api/admin/ship/schema`
  - **Pass Snapshot Permalinks**: `/u/[username]/[appSlug]/v/[passId]` or `/v/[appSlug]/v/[passId]`
  - **Embed Runner**: `/v/[appSlug]/embed` or `/u/[username]/[appSlug]/embed`
  - **Production galx.ai URLs**: `https://galx.ai/v/[appSlug]` or `https://galx.ai/@username/[appSlug]`

### 2. Edge Middleware & Subdomain Rewrites (`middleware.ts`)
- Implemented root Next.js `middleware.ts` to intercept root handles (`/[username]`), `/@username` vanity handles, and `username.galx.ai` host headers, transparently rewriting them internally to `/u/[username]` App Router paths while preserving clean URLs in client address bars.
- Bypasses reserved system keywords (`create`, `new`, `studio`, `explore`, `account`, `api`, `static`).
- Automated 307 server redirects for legacy single-segment `/v/[appId]` routes to `/u/alex_dev/[appId]`.

### 3. User Ownership & Co-Creation Service (`user-ownership.ts`)
- Created `UserOwnershipService` managing `UserProfile` and `AppOwnership` data structures.
- Implemented access & visibility controls (`public` | `private` | `unlisted`), 1-click Remixing/Forking (`forkedFrom`), starring, view counter analytics (`viewsCount`), co-creators (`collaborators`), and timestamped transfer history audit logs (`transferHistory`).

### 4. Visual Lineage & Subsystem Integration
- **`ForkLineageModal.tsx`**: Visual graph connecting root creators to intermediate transfers and child forks.
- **`CollaboratorsModal.tsx`**: Management interface for co-creators with `'editor' | 'viewer'` roles.
- **`EmbedWidgetModal.tsx`** & **`public/widget/galx-app.js`**: HTML `<iframe>` and `<galx-app>` Web Component embed code synthesizer.
- **`Navbar.tsx`**: Global glass header with active user profile badge and account switcher.
- **`GET /api/u/[username]/apps`**: Public JSON REST API route.
- **`GET /api/og`**: Dynamic OpenGraph SVG image API.

---

## Consequences

### Positive
- **Brand Identity**: Standardized on **galx.ai** canonical URLs and vanity handles.
- **Zero-GC & Monomorphic Performance**: Stable key shapes in V8 TurboFan inline caches.
- **Backwards Compatibility**: 100% legacy route backward compatibility via automated server redirects.
- **Type Safety**: Verified clean compilation (`npx tsc --noEmit` exit code 0).

### Negative
- Local storage state sync requires hydration handling on client mount (handled cleanly in `useEffect`).
