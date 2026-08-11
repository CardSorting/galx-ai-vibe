# Agent Playbook — galx.ai / LUMI Agent Substrate

## 1. Quick Orientation

- **Repository**: `galx.ai` (Next.js 16 App Router + Supabase PostgreSQL + LUMI Agent)
- **Framework**: Next.js 16.3.0, React 19, Tailwind CSS v4, Supabase SSR
- **Primary AI Provider**: Cloudflare Workers AI
- **Default AI Model**: `@cf/zai-org/glm-4.7-flash` (131,072 token context window)
- **Primary Subsystems**:
  - LUMI AI Handler: [`src/lib/lumi/cloudflare_handler.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/lumi/cloudflare_handler.ts)
  - LUMI VFS Service: [`src/lib/lumi/lumi_service.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/lumi/lumi_service.ts)
  - LUMI REST API: [`src/app/api/lumi/route.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/app/api/lumi/route.ts)
  - Cloudflare R2 Storage: [`src/lib/storage/r2_storage.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/storage/r2_storage.ts)
  - R2 Storage REST API: [`src/app/api/r2/route.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/app/api/r2/route.ts)
  - Environment Configuration: [`.env.example`](file:///Users/bozoegg/Desktop/GALX-AI/.env.example) / [`.env.local`](file:///Users/bozoegg/Desktop/GALX-AI/.env.local)

---

## 2. Validation & Build Commands

```bash
# 1. Verify Next.js Build & TypeScript Types
npm run build

# 2. Verify Supabase Database Lint & Local Reset
npm run db:verify
```

---

## 3. Active Architecture Decision Records (ADRs)

- 🛡️ [ADR-012: Non-Destructive Extension Strategy](file:///Users/bozoegg/Desktop/GALX-AI/.wiki/adr/ADR-012-NON-DESTRUCTIVE-EXTENSION-STRATEGY.md)
- 🤖 [ADR-013: LUMI AI Messenger Architecture](file:///Users/bozoegg/Desktop/GALX-AI/.wiki/adr/ADR-013-LUMI-AI-MESSENGER-ARCHITECTURE.md)
- ⚡ [ADR-016: Cloudflare Workers AI Endpoint Strategy](file:///Users/bozoegg/Desktop/GALX-AI/.wiki/adr/ADR-016-CLOUDFLARE-WORKERS-AI-LUMI-STRATEGY.md)
- 📦 [ADR-017: Cloudflare R2 Object Storage Strategy](file:///Users/bozoegg/Desktop/GALX-AI/.wiki/adr/ADR-017-CLOUDFLARE-R2-USER-CONTENT-STORAGE-STRATEGY.md)

---

## 4. Key Operating Assumptions & Pitfalls

1. **Environment Variables**:
   `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` must be populated in `.env.local` for remote Cloudflare Workers AI model inference. When omitted, `LumiService` gracefully falls back to local AST patching.

2. **OpenAI Endpoint Format**:
   Cloudflare Workers AI uses the OpenAI-compatible REST base URL: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1`.

3. **Model Name Formatting**:
   Must retain exact namespace string `@cf/zai-org/glm-4.7-flash`. Do not remove leading `@cf/`.
