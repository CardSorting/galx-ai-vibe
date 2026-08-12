# Cloudflare Workers AI Endpoint & LUMI Agent Integration Guide

This guide provides step-by-step instructions for configuring, deploying, and troubleshooting the **Cloudflare Workers AI Endpoint** integration powering the **LUMI Agent** in `galx.ai`.

---

## 🔑 Prerequisites & Credentials

To enable live LLM generation with model `@cf/zai-org/glm-4.7-flash`, you need a Cloudflare account with Workers AI access.

1. **Obtain your Cloudflare Account ID**:
   - Log into [dash.cloudflare.com](https://dash.cloudflare.com).
   - Select your domain or account home.
   - Copy the 32-character **Account ID** from the right sidebar URL (e.g., `dash.cloudflare.com/<account_id>`).

2. **Generate a Cloudflare API Token**:
   - Go to [dash.cloudflare.com/profile/api-tokens](https://dash.cloudflare.com/profile/api-tokens).
   - Click **Create Token**.
   - Select or construct a custom token with **Workers AI: Read & Edit** permissions.
   - Copy the generated API Token (it will only be shown once).

---

## 🛠️ Environment Configuration

### Local Development (`.env.local`)

Add the following keys to `.env.local` in the root of your project:

```env
# Cloudflare Workers AI Endpoint Configuration
CLOUDFLARE_ACCOUNT_ID=d9a8f7e6c5b4a3210fe9876543210abc
CLOUDFLARE_API_TOKEN=v_1a2b3c4d5e6f7g8h9i0j_k1l2m3n4o5p6
CLOUDFLARE_MODEL=@cf/zai-org/glm-4.7-flash
```

> [!IMPORTANT]
> Do NOT prefix secret keys with `NEXT_PUBLIC_`. Keep API tokens strictly server-side to prevent client-side credential leaks.

---

## 🚀 REST API Verification

### 1. Check Configuration & Health Status (`GET /api/lumi?action=config`)

```bash
curl -s "http://localhost:3000/api/lumi?action=config" | jq .
```

#### Expected Output (`200 OK`):
```json
{
  "isConfigured": true,
  "model": {
    "id": "@cf/zai-org/glm-4.7-flash",
    "info": {
      "maxTokens": 131072,
      "contextWindow": 131072,
      "supportsImages": false,
      "supportsPromptCache": false,
      "inputPrice": 0.06,
      "outputPrice": 0.4,
      "description": "GLM-4.7-Flash is a fast and efficient multilingual text generation model with a 131,072 token context window."
    }
  },
  "endpoint": "https://api.cloudflare.com/client/v4/accounts/d9a8f7e6c5b4a3210fe9876543210abc/ai/v1"
}
```

### 2. Test Code Evolution (`POST /api/lumi`)

```bash
curl -X POST "http://localhost:3000/api/lumi" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "build",
    "prompt": "Create an 80s synthwave drum machine with Web Audio API"
  }'
```

---

## 📚 Automatic 10-Pillar Enterprise Documentation & Knowledge Graph Evolution

Upon receiving code generation responses from Cloudflare Workers AI (`@cf/zai-org/glm-4.7-flash`), `lumiService` triggers `AppDocsEngine.evolveAppDocs()` to automatically update:
- **10-Pillar Documentation Suite**: `/ROADMAP.md`, `/WIKI.md`, `/ARCHITECTURE.md`, `/REQUIREMENTS.md`, `/ADR.md`, `/SECURITY.md`, `/CHANGELOG.md`, `/API.md`, `/TESTING.md`, `/DEPLOYMENT.md`.
- **AST Symbol Cross-Reference Graph**: `/.lumi/knowledge_graph.json` linking HTML element selectors <-> JS listeners <-> CSS custom property tokens <-> ADR references.
- **Automated Health Telemetry Report**: `/.lumi/health_report.json` computing Maintainability Index, 60 FPS compliance, and security vulnerability status.

---

## 🔍 Troubleshooting & Common Errors

| Issue / Error Message | Root Cause | Solution |
| :--- | :--- | :--- |
| `Cloudflare Workers AI credentials missing` | `CLOUDFLARE_ACCOUNT_ID` or `CLOUDFLARE_API_TOKEN` is not set in `.env.local` or environment environment. | Add keys to `.env.local` and restart dev server (`npm run dev`). LUMI will use AST fallback until keys are set. |
| `Cloudflare AI API request failed (401)` | Invalid API token or insufficient permissions. | Re-generate API token at `dash.cloudflare.com/profile/api-tokens` with **Workers AI Read/Write** permission. |
| `Cloudflare AI API request failed (404)` | Invalid `CLOUDFLARE_ACCOUNT_ID`. | Double check Account ID from dashboard sidebar URL. |
| `Failed to parse JSON response` | Model returned unstructured text instead of strict JSON payload format. | LUMI automatically catches parse errors and falls back to AST patching without crashing the application. |

---

## ⚡ Multi-Model Switching

LUMI supports selecting alternate Cloudflare Models by updating `CLOUDFLARE_MODEL`:

```env
# Switch to Llama 3.3 70B Instruct for heavy multi-step planning
CLOUDFLARE_MODEL=@cf/meta/llama-3.3-70b-instruct-fp8-v2
```

---

## 🔮 Multi-Turn Context Model Generation & LLM Transcript Compaction

Cloudflare Workers AI integration supports stateful multi-turn context generation and automated transcript compaction loops:

1. **`generateAppCodeMultiTurn(messages, summary, existingCode)`**: Constructs cacheable system prompt prefixes and sends multi-turn message history (`messages`) to `@cf/zai-org/glm-4.7-flash` with a 131,072 token context window.
2. **`summarizeTranscript(windowMessages)`**: Uses a low-temperature ($T = 0.1$) completion pass on Workers AI to condense older dialogue turns into structured episodic trajectory logs and confirmed requirement lists.
3. **AST Fallback Integration**: If Cloudflare Workers AI credentials are missing or model requests encounter rate limits, `MultiTurnAgentHarness` seamlessly falls back to incremental AST patching without interrupting session continuity.

---

## 📦 R2 CAS Storage & Public CDN Integration (`pub-r2.galx.ai`)

When LUMI generates or updates user applications, files are persisted directly to Cloudflare R2 CAS Object Storage:

1. **Bucket Provisioning**: Bucket `galx-user-webapps` is hosted in the same Cloudflare Account (`CLOUDFLARE_ACCOUNT_ID`).
2. **Public CDN Domain**: Custom DNS record `pub-r2` (`pub-r2.galx.ai`) proxies static asset requests directly to Cloudflare R2 storage without egress costs.
3. **Automated Provisioning**:
   ```bash
   CLOUDFLARE_API_TOKEN="your_token_here" npm run dns:setup
   ```



