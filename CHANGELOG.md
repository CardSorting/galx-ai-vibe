# Changelog — galx.ai

All notable changes to **galx.ai — Voice AI Web App Engine & Vibecoding Studio** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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

---

## [1.4.0] - 2026-08-10

### Added
- **LUMI AI Co-Pilot Floating Messenger**: Added floating AI agent widget (`#5C24FF` to `#0057FF` signature gradient, Royal Blue user bubbles, and `LUMI is evolving...` animation wave).
- **AST Code Diff Inspector Modal**: Added interactive AST code diff viewer displaying live SessionVfs additions (`+`) on Pass Evolution cards.
- **Global Keyboard Hotkey (`[Cmd + K]`)**: Added `[Cmd + K]` global hotkey toggling and `[Esc]` modal closing.
- **1-Tap Quick Action Suggestion Chips**: Added 1-tap quick action chips (`✨ Add Dark Mode`, `🔊 Synthesize SFX`, `📊 Add Leaderboard`) above the input capsule.
- **Voice Sound Toggle & Draft Memory**: Added header mute button (`🔊 / 🔇`) and `localStorage` draft memory restoration.

## [1.0.0] - 2026-08-10

### Added
- **Pure Voice Orb Stage (`VoiceOrbCanvas.tsx`)**: Zen 3D glowing voice orb interface with automatic speech recognition (`SpeechRecognition`) and Web Audio API waveforms.
- **Word-by-Word Karaoke Highlight Stream (`VoiceKaraokeStream.tsx`)**: Luminous real-time speech text highlighting.
- **Dynamic A/B Choice Cards Synthesizer (`auto-agency-engine.ts`)**: Real-time intent parsing that synthesizes bespoke Option A and Option B decision cards for any arbitrary prompt with ZERO hardcoded fallbacks.
- **Infinite Pass Progression Engine (`pass-progression-engine.ts`)**: Pass counter, builder level XP calculator (`+250 XP` per pass), and automatic Pass $N+1$ proposal deck.
- **Monolithic VFS API Route (`src/app/api/lumi/route.ts`)**: Sub-millisecond SessionVfs code compilation and AST mutation.
- **Enterprise Documentation Suite**: Full architecture spec, comparison matrix, CONTRIBUTING guide, SECURITY policy, CODE_OF_CONDUCT, and AGENT_TOOL_REFERENCE.

---

## [0.1.0] - 2026-08-09

### Initial Release
- Initial Next.js 16 bootstrap and basic Vibecoding studio components.
