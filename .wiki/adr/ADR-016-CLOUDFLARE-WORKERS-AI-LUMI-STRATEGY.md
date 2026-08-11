# ADR-016: Cloudflare Workers AI Endpoint & @cf/zai-org/glm-4.7-Flash Model Strategy for LUMI Agent

- **Status**: Accepted
- **Date**: 2026-08-11
- **Subsystem**: LUMI AI Agent & LLM Execution Pipeline (`@/lib/lumi`)

---

## 1. Context & Motivation (The Why)

To scale LUMI agent intelligence while maintaining low latency and bounded inference costs, we required a production-ready LLM inference provider capable of:
1. **Large Context Processing**: Handling large context windows (100k+ tokens) for complete HTML/CSS/JS web app ASTs and prompt history.
2. **Cost-Effective Egress**: Low cost per million tokens to support real-time voice and text vibe coding sessions without runaway infrastructure bills.
3. **OpenAI Standard Compatibility**: Standardized REST API compatibility for zero-dependency integration without native SDK bloat.

Cloudflare Workers AI with the model **`@cf/zai-org/glm-4.7-flash`** satisfies all three criteria with a **131,072 token context window**, competitive pricing ($0.06/1M input, $0.40/1M output), and fast generation speeds.

---

## 2. Architectural Decision (The What)

1. **Cloudflare Workers AI Endpoint Interface**:
   - Base URL: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1`
   - Primary Model ID: `@cf/zai-org/glm-4.7-flash`
   - Authentication: Server-side Bearer API Token (`CLOUDFLARE_API_TOKEN`) and Account ID (`CLOUDFLARE_ACCOUNT_ID`).

2. **Decoupled Architecture & Fail-Safe Offline Fallback**:
   - `CloudflareHandler` ([`src/lib/lumi/cloudflare_handler.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/lumi/cloudflare_handler.ts)) encapsulates HTTP request creation, JSON output parsing, and model metadata.
   - If Cloudflare credentials are missing or network requests time out, `LumiService` ([`src/lib/lumi/lumi_service.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/lumi/lumi_service.ts)) automatically falls back to local AST patch evolution without interrupting user workflow or throwing uncaught exceptions.

3. **Zero Secret Leaks Security Contract**:
   - `CLOUDFLARE_API_TOKEN` is evaluated strictly inside Next.js Server Components and API route handlers (`/api/lumi`).
   - Client components consume code output via `/api/lumi` responses and never receive or store raw Cloudflare API tokens.

4. **API Configuration Inspection Endpoint**:
   - `GET /api/lumi?action=config` exposes provider readiness, active model metadata, context window size, and safe endpoint URIs for client-side diagnostic indicators.

---

## 3. Technical Implementation (The How)

### 3.1 Model Catalog (`src/lib/lumi/cloudflare_handler.ts`)

| Model ID | Context Window | Max Output Tokens | Input Price (/1M) | Output Price (/1M) | Primary Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`@cf/zai-org/glm-4.7-flash`** (Default) | **131,072** | **131,072** | **$0.06** | **$0.40** | Multilingual text & React/HTML AST code generation |
| `@cf/meta/llama-3.3-70b-instruct-fp8-v2` | 131,072 | 8,192 | $0.60 | $0.80 | Complex reasoning & multi-step agent planning |

### 3.2 Automated Verification Command

```bash
npm run build
```
Verifies 100% clean TypeScript compilation and successful Next.js route bundle generation.
