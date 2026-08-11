# ADR-016: Cloudflare Workers AI Endpoint & @cf/zai-org/glm-4.7-Flash Model Strategy for LUMI Agent

- **Status**: Accepted
- **Date**: 2026-08-11
- **Authors**: Antigravity AI Engineering Team
- **Subsystem**: LUMI AI Agent & LLM Execution Pipeline (`@/lib/lumi`)

---

## 1. Context & Motivation (The Why)

The LUMI agent in `galx.ai` previously relied on local AST code evolution rules (`IncrementalCodeModifier`) to patch React/HTML/JS applications. While fast for demo scaffolding, deterministic rule matching limits complex prompt understanding, multi-language generation, and deep feature additions requested by users.

To scale LUMI agent intelligence while maintaining low latency and bounded inference costs, we required a production-ready LLM inference provider capable of:
1. **Large Context Processing**: Handling large context windows (100k+ tokens) for complete HTML/CSS/JS web app ASTs and prompt history.
2. **Cost-Effective Egress**: Low cost per million tokens to support real-time voice and text vibe coding sessions without runaway infrastructure bills.
3. **OpenAI Standard Compatibility**: Standardized REST API compatibility for zero-dependency integration without native SDK bloat.

Cloudflare Workers AI with the model **`@cf/zai-org/glm-4.7-flash`** satisfies all three criteria with a **131,072 token context window**, competitive pricing ($0.06/1M input, $0.40/1M output), and sub-second generation speeds.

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

### 3.1 Model Catalog & Benchmark Specifications (`src/lib/lumi/cloudflare_handler.ts`)

| Model ID | Context Window | Max Output Tokens | Input Price (/1M) | Output Price (/1M) | Primary Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`@cf/zai-org/glm-4.7-flash`** (Default) | **131,072** | **131,072** | **$0.06** | **$0.40** | Multilingual text & React/HTML AST code generation |
| `@cf/meta/llama-3.3-70b-instruct-fp8-v2` | 131,072 | 8,192 | $0.60 | $0.80 | Complex reasoning & multi-step agent planning |

```typescript
export const CLOUDFLARE_DEFAULT_MODEL_ID: CloudflareModelId = '@cf/zai-org/glm-4.7-flash';

export const CLOUDFLARE_MODELS: Record<string, ModelInfo> = {
  '@cf/zai-org/glm-4.7-flash': {
    maxTokens: 131072,
    contextWindow: 131072,
    supportsImages: false,
    supportsPromptCache: false,
    inputPrice: 0.06,
    outputPrice: 0.4,
    description:
      'GLM-4.7-Flash is a fast and efficient multilingual text generation model with a 131,072 token context window.',
  },
};
```

### 3.2 Environment Setup

```env
# Cloudflare Workers AI Configuration for LUMI Agent
CLOUDFLARE_ACCOUNT_ID=your-cloudflare-account-id-here
CLOUDFLARE_API_TOKEN=your-cloudflare-api-token-here
CLOUDFLARE_MODEL=@cf/zai-org/glm-4.7-flash
```

### 3.3 LUMI Agent Execution Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser / Vibecoding Studio
    participant API as GET / POST /api/lumi
    participant Service as LumiService
    participant CF as CloudflareHandler
    participant WorkersAI as Cloudflare Workers AI (@cf/zai-org/glm-4.7-flash)
    participant AST as IncrementalCodeModifier (Fallback)

    User->>API: POST /api/lumi { action: "build", prompt: "Add dark mode toggle" }
    API->>Service: buildAppPrompt(prompt)
    alt Cloudflare Credentials Valid & Present
        Service->>CF: generateAppCode(prompt, existingCode)
        CF->>WorkersAI: POST /v1/chat/completions {@cf/zai-org/glm-4.7-flash}
        WorkersAI-->>CF: JSON payload { html, js, css, explanation }
        CF-->>Service: Sanitized evolved app code
    else Missing Credentials or API Timeout
        Service->>AST: evolveAppCode(existingCode, prompt)
        AST-->>Service: AST patched app code
    end
    Service->>Service: saveSnapshot() to SessionVFS
    Service-->>API: { entries, steps, guidedSpec }
    API-->>User: HTTP 200 JSON Response
```

---

## 4. Consequences & Trade-offs

### Positive Consequences
- **Unlimited Prompt Flexibility**: Natural language prompts produce arbitrary UI structures, tailwind styles, and custom logic without predefined AST regex patterns.
- **Cost Reduction**: $0.06 / $0.40 per million tokens reduces LLM inference costs by over 90% compared to traditional proprietary API endpoints.
- **Enterprise Isolation**: Zero client token leakage; credentials remain protected behind Next.js API server routes.

### Negative Consequences & Mitigation
- **Latency Overhead**: Calling remote Cloudflare Workers AI adds ~300ms–800ms compared to local in-memory AST regex replacement.
  - *Mitigation*: Progressive step streaming in UI via `SwarmThoughtStep` HUD updates.
- **Rate Limits & Downtime**: Remote network failures could block app compilation.
  - *Mitigation*: Automatic try/catch wrapping with immediate, seamless fallback to `IncrementalCodeModifier`.

---

## 5. Verification & Audit Commands

1. **Type Safety & Build Verification**:
   ```bash
   npm run build
   ```
   Verifies zero TypeScript errors, clean imports, and complete Next.js route bundle compilation.

2. **API Endpoint Verification**:
   ```bash
   curl -X GET "http://localhost:3000/api/lumi?action=config"
   ```
   Returns active model configuration and provider health status.
