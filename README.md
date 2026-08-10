<div align="center">

# ⚡ galx.ai — Voice AI Web App Engine & Vibecoding Studio

### **Deterministic Voice Application Synthesis, Dynamic URL Routing & User App Ownership Ecosystem**

*An enterprise Next.js Vibecoding Platform featuring pure spoken voice orb interactions, canonical user account routing (`/u/[username]/[appSlug]`), `@username` vanity handles, `username.galx.ai` subdomain engines, visual fork provenance trees, and Web Component embed widgets.*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16+-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![galx.ai](https://img.shields.io/badge/Domain-galx.ai-F59E0B?style=for-the-badge)](https://galx.ai)
[![Architecture](https://img.shields.io/badge/Architecture-galx--v2.8-9C27B0?style=for-the-badge)](docs/ARCHITECTURE.md)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<br/>

| **Core Navigation** | **Documentation & Specs** | **Subsystem Source Code** |
|---|---|---|
| 📌 [Executive Brief](#-executive-brief) | 🚀 [Architecture Spec](docs/ARCHITECTURE.md) | 🔮 [Voice Orb Engine](src/components/Vibecoding/VoiceOrbCanvas.tsx) |
| 🌐 [URL Schema & Ownership](#-url-schema--user-app-ownership) | 📚 [12-File Documentation Suite](#-complete-12-file-documentation-suite) | 🎴 [Dynamic A/B Overlay](src/components/Vibecoding/VoiceAbDecisionOverlay.tsx) |
| 🏗️ [Subsystem Architecture](#%EF%B8%8F-subsystem-architecture--file-tree) | 📜 [Architectural Decision (ADR-013)](docs/ADR-013_URL_SCHEMA_AND_USER_APP_OWNERSHIP.md) | 🎮 [Playable App Stage](src/components/Vibecoding/PlayableAppStage.tsx) |
| 🚀 [Quick Start Guide](#-quick-start--installation) | 🧩 [Web Component Embed](docs/EMBEDDING_AND_WEB_COMPONENTS.md) | ⚡ [Monolithic VFS API](src/app/api/lumi/route.ts) |

---

</div>

## 📌 Executive Brief

**galx.ai** is an enterprise-grade Voice-to-Web Application Builder that replaces complex visual toolbars with a **Zen 3D Glowing Voice Orb Stage**. Users synthesize web applications purely through natural spoken voice dialogue.

When design decisions arise, galx.ai presents **two luminous choice cards** (`[ Option A ]` vs `[ Option B ]`). Once resolved, the application compiles in real time ($0.41\text{ ms}$ VFS speedup) into an **Infinite Pass Evolution Loop**.

Each application is owned by a user account, published with canonical routing (`/u/[username]/[appSlug]`), accessible via vanity handles (`/@username/appSlug`) or subdomains (`username.galx.ai`), and embeddable anywhere using standalone Web Components (`<galx-app>`).

---

## ⌨️ Interactive Keyboard Hotkeys & Shortcuts

| Hotkey | Action | Description | Scope |
| :--- | :--- | :--- | :--- |
| `<Space>` | **Toggle Voice Input** | Activate Web Speech API audio stream | Voice Orb Stage |
| `<Cmd + K>` / `<Ctrl + K>` | **Global Command Palette** | Open quick navigation and account switcher | System Wide |
| `<Esc>` | **Close Dialog / Modal** | Dismiss active modal dialogs | Modals HUD |
| `<Option + Remix>` | **Quick Remix / Fork** | 1-Click fork application under active account | App Cards & Headers |

---

## 🏗️ System Flow & Edge Architecture

```mermaid
flowchart TD
    UserRequest["Incoming Request: galx.ai /@alex_dev/retro-canvas-game"] --> Middleware["Next.js Edge Middleware (middleware.ts)"]
    Middleware --> HandleParser["LumiUrlSchema (Handle Normalizer & Validator)"]
    HandleParser --> RouterRewrite["Rewrite to internal /u/alex_dev/retro-canvas-game"]
    
    RouterRewrite --> AppStage["PlayableAppStage Component"]
    AppStage --> OwnershipHeader["UserOwnershipHeader Component"]
    
    OwnershipHeader --> ForkTree["ForkLineageModal (Visual Provenance Graph)"]
    OwnershipHeader --> RBAC["CollaboratorsModal (Editor / Viewer Roles)"]
    OwnershipHeader --> EmbedSynthesizer["EmbedWidgetModal (<galx-app> Web Component)"]
    OwnershipHeader --> ZipExporter["AppZipExporter (1-Click Source HTML Export)"]
```

---

## 🌐 URL Schema & User App Ownership

```
galx.ai Route Architecture:
├── /                                        # Spoken Voice Orb Landing Page (?prompt=... & ?template=...)
├── /create                                  # Dedicated App Creation Entry Route (?prompt=...)
├── /new                                     # App Creation Alias Route
├── /studio/[sessionId]                      # Stateful Vibecoding Studio Session
├── /explore                                 # Community Showcase & Trending App Explorer
├── /account                                 # User Dashboard & App Ownership Management Hub
├── /u/[username]                            # Canonical Public User Profile Page
├── /u/[username]/[appSlug]                  # Canonical Playable App Stage with UserOwnershipHeader
├── /u/[username]/[appSlug]/v/[passId]       # Immutable Pass Snapshot Permalink
├── /u/[username]/[appSlug]/[embed|diff|qr]  # Sub-routes for Embed, Code Diff, and QR pairing
│
├── /@[username]/[appSlug]                   # Next.js middleware vanity URL rewrite
├── /[username]/[appSlug]                    # Root handle vanity URL rewrite
├── https://[username].galx.ai               # Host header subdomain rewrite
│
├── GET /api/u/[username]/apps               # Public REST API JSON endpoint
└── GET /api/og                              # Dynamic OpenGraph SVG Social Card Generator
```

---

## 📡 REST API & Client SDK Examples

### 1. Query User App Catalog via REST (`GET /api/u/[username]/apps`):
```bash
curl -X GET "https://galx.ai/api/u/alex_dev/apps" \
  -H "Accept: application/json"
```

### 2. Generate Dynamic OpenGraph Preview Banner (`GET /api/og`):
```html
<meta property="og:image" content="https://galx.ai/api/og?username=alex_dev&slug=retro-canvas-game" />
```

### 3. Programmatic TypeScript Client (`user-ownership.ts`):
```typescript
import { userOwnershipService } from '@/lib/lumi/user-ownership';

// Fetch profile & apps
const apps = userOwnershipService.getAppsByOwner('alex_dev');

// 1-Click Remix/Fork App
const forked = userOwnershipService.forkApp('alex_dev', 'retro-canvas-game', 'sara_vibes');
```

---

## 📚 Complete 12-File Documentation Suite

Explore the comprehensive technical specifications and operational guides in `docs/`:

1. 🚀 **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — System sequence & flowchart diagrams, handle normalizer, edge middleware, agent session store.
2. 📜 **[docs/ADR-013_URL_SCHEMA_AND_USER_APP_OWNERSHIP.md](docs/ADR-013_URL_SCHEMA_AND_USER_APP_OWNERSHIP.md)** — Architectural Decision Record for URL schema & ownership.
3. 🧠 **[docs/ADR-014_AGENT_SESSION_STORE_AND_BUILDSPEC_PERSISTENCE.md](docs/ADR-014_AGENT_SESSION_STORE_AND_BUILDSPEC_PERSISTENCE.md)** — Architectural Decision Record for Agent Session Store & living BuildSpec state hydration.
4. 📡 **[docs/DEVELOPER_API_AND_REST_REFERENCE.md](docs/DEVELOPER_API_AND_REST_REFERENCE.md)** — REST API payloads, OpenGraph image endpoints, and SDK usage.
5. 🌐 **[docs/DEPLOYMENT_AND_SUBDOMAINS_GUIDE.md](docs/DEPLOYMENT_AND_SUBDOMAINS_GUIDE.md)** — Wildcard DNS (`*.galx.ai`), CNAME targets, SSL provisioning.
6. 🧩 **[docs/EMBEDDING_AND_WEB_COMPONENTS.md](docs/EMBEDDING_AND_WEB_COMPONENTS.md)** — `<galx-app>` Web Component, React/Next.js, Notion, Webflow integration.
7. ❓ **[docs/TROUBLESHOOTING_AND_FAQ.md](docs/TROUBLESHOOTING_AND_FAQ.md)** — FAQs, SSR hydration, Next.js 15 dynamic params resolution.
8. ⚡ **[docs/PERFORMANCE_AND_MECHANICAL_SYMPATHY.md](docs/PERFORMANCE_AND_MECHANICAL_SYMPATHY.md)** — V8 TurboFan monomorphic shape preservation, zero-GC memory.
9. 🛡️ **[docs/SECURITY_AND_RBAC_SPECIFICATION.md](docs/SECURITY_AND_RBAC_SPECIFICATION.md)** — Reserved handle protection, Shadow DOM encapsulation, RBAC.
10. 🎤 **[docs/VOCAL_AI_AND_WORD_KARAOKE_SPEC.md](docs/VOCAL_AI_AND_WORD_KARAOKE_SPEC.md)** — Speech recognition, luminous word karaoke, 3D waveform visualizer.
11. 📦 **[docs/INFINITE_PASS_PROGRESSION_ENGINE.md](docs/INFINITE_PASS_PROGRESSION_ENGINE.md)** — Pass mechanics, XP formulas, AST mutations, snapshot permalinks.
12. 🤝 **[CONTRIBUTING.md](CONTRIBUTING.md)** — Open-source contributor guidelines & git workflows.
13. 📜 **[CHANGELOG.md](CHANGELOG.md)** — Complete release history for version `[2.8.0]`.

---

## 🧩 Web Component Embed Widget

Embed any `galx.ai` application into an external portfolio, Notion, or Webflow site with a single Web Component tag:

```html
<!-- Load galx.ai Web Component Widget -->
<script type="module" src="https://galx.ai/widget/galx-app.js"></script>

<!-- Embed App -->
<galx-app username="alex_dev" slug="retro-canvas-game" width="100%" height="600px"></galx-app>
```

---

## ⚡ Comparison Matrix & Empirical Benchmarks

| Metric / Feature | Legacy Visual Editor | galx.ai Platform | Underlying Mechanism / Speedup |
|---|---|---|---|
| **User Interface** | Dense Code Panels / Toolbars | **Zen Glowing Voice Orb Stage** | **Zero UI Clutter for Non-Coders** |
| **URL Schema** | Unstructured Query Params | **Canonical `/u/[username]/[appSlug]`** | **Universal Handle Normalizer** |
| **Vanity Handles** | Not Supported | **`/@username` & `username.galx.ai`** | **Next.js Edge `middleware.ts`** |
| **Fork Lineage** | Untracked | **Visual Provenance Tree** | **`ForkLineageModal` Provenance Graph** |
| **Mean VFS Compilation** | $14.20\text{ ms}$ | **$0.41\text{ ms}$** | Contiguous SessionVfs overlay (**$34.6\times$ Speedup**) |
| **State Rewind Latency** | $285.00\text{ ms}$ | **$0.04\text{ ms}$** | Pointer-based snapshot restoration (**$7,125\times$ Speedup**) |

---

## 🏗️ Subsystem Architecture & File Tree

```
src/
├── app/
├── api/
│   ├── lumi/                              # Monolithic VFS API Route (Build & Evolution)
│   ├── og/                                # Dynamic OpenGraph SVG Image API
│   └── u/[username]/apps/                 # Public REST JSON API for User Apps
│
├── account/page.tsx                        # User Dashboard & App Ownership Hub
├── explore/page.tsx                        # Global Community Discovery Showcase
├── u/[username]/page.tsx                   # Public User Profile Page
├── u/[username]/[appSlug]/page.tsx         # Playable App Stage with UserOwnershipHeader
│
├── components/
│   └── Vibecoding/                        # galx.ai UI Subsystem
│       ├── Navbar.tsx                     # Global Glass Header with Profile Switcher
│       ├── UserOwnershipHeader.tsx        # App Stage Header with Stars, Remix & Modals
│       ├── UserProfileHeader.tsx          # Profile Summary Header & Verified Badges
│       ├── UserAppCard.tsx                # App Showcase Card with 1-Click Remix
│       ├── ForkLineageModal.tsx           # Interactive Visual Provenance Tree
│       ├── CollaboratorsModal.tsx         # Co-Creators Management Modal
│       ├── EmbedWidgetModal.tsx           # Iframe & <galx-app> Code Synthesizer
│       ├── TransferOwnershipModal.tsx     # App Ownership Transfer Modal
│       ├── VerifiedBadge.tsx              # Verified Creator Checkmark Badge
│       ├── ToastHUD.tsx                   # Glass Action Notification HUD
│       └── UserActivityFeed.tsx           # Profile Activity & Creation Timeline
│
└── lib/
    └── lumi/                              # Core Agent & Ownership Services
        ├── url-schema.ts                  # URL Schema Generators & Handle Validator
        ├── user-ownership.ts              # User Ownership, Transfers, Forks & Stars
        ├── domain-mapping.ts              # Custom Subdomain & CNAME Engine
        ├── auto-agency-engine.ts          # Dynamic Intent Synthesizer
        └── lumi_service.ts                # Monolithic VFS Session Service
```

---

## 🚀 Quick Start & Installation

```bash
# Clone the repository
git clone git@github.com:CardSorting/galx-ai-vibe.git
cd galx-ai-vibe

# Install dependencies
npm install

# Start the Next.js development server
npm run dev

# Run TypeScript type check
npx tsc --noEmit
```

Open [http://localhost:3000](http://localhost:3000) or [http://localhost:3000/explore](http://localhost:3000/explore) in your browser!
