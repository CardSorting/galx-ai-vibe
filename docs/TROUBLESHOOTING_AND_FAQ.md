# galx.ai — Troubleshooting & Frequently Asked Questions (FAQ)

This guide resolves common questions, diagnostic scenarios, and edge-case behaviors when developing or deploying on **galx.ai**.

---

## ❓ Frequently Asked Questions

### Q1: How do `/@username` vanity handles and root handles (`/[username]`) work?
**A**: `middleware.ts` intercepts incoming requests matching `/@username` or root single-segment paths like `/alex_dev` or `/alex_dev/synth-app`. It validates the handle against `LumiUrlSchema` reserved keywords (`api`, `studio`, `create`, `new`, `v`, `u`, `account`, `explore`) and transparently rewrites the request internally to `/u/[username]` or `/u/[username]/[appSlug]` while keeping the clean handle in the browser location bar.

### Q2: How are custom subdomains (`username.galx.ai`) handled?
**A**: When a request reaches `middleware.ts` with a hostname like `alex.galx.ai`, the middleware extracts the subdomain (`alex`), normalizes it to `alex`, verifies it's not a reserved route keyword, and rewrites the request to `/u/alex`.

### Q3: What happens if Supabase environment variables are missing?
**A**: `galx.ai` features a **Hybrid Local-First Fallback Architecture**. If `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` are not set in `.env.local`, services cleanly fall back to local memory and `localStorage` mock data without throwing runtime exceptions or crashing.

### Q4: How do native inline auth pages work?
**A**: `galx.ai` provides dedicated pages (`/login`, `/signup`, `/auth/forgot-password`, `/auth/reset-password`) using Supabase Auth SSR. Authentication tokens are refreshed automatically in Next.js edge `middleware.ts` before vanity handle rewrites take place.

### Q5: How do `/studio/[sessionId]` sessions preserve state and history?
**A**: Submitting prompts on the homepage (`/`) or navigating to studio session links uses Next.js `useRouter` to push `/studio/[sessionId]?prompt=...`. This preserves browser history, allows deep-linking, supports page refreshes without state loss, and bails out of static rendering cleanly using `<React.Suspense>`.

### Q6: How does Cloudflare R2 Content-Addressable Storage (CAS) Sandboxing work?
**A**: Project files are hashed via SHA-256 and stored as deduplicated blobs in `sandboxes/_cas/blobs/{sha256}`. Manifest files map logical paths to blob hashes. When an agent opens a project session, `hydrateSandbox` fetches existing blobs into memory in milliseconds. Forking a project or saving a pass snapshot takes 0 duplicate bytes of storage.

### Q7: What happens if an AI agent experimental refactor fails?
**A**: The agent uses the **Speculative Branching Engine** (`create_branch`). Passes run on an isolated branch manifest (`branches/{branchName}.json`). If tests pass, `merge_branch` promotes the branch to main; if linting or compilation fails, `abort_branch` discards the speculative branch with zero side-effects on main code.


### Q8: How does the Context Token DSL prevent LLM token budget exhaustion?
**A**: When context window token usage approaches the model maximum (131,072 tokens), the `ContextTokenDslCompiler` applies declarative section rules (e.g. `CODE(35%, ast_outline_fallback)`). Under high context pressure, the AST Code Compactor extracts HTML element IDs, CSS selector rules, and JS function signatures—reducing code context token overhead by up to 70% while preserving essential structural context for the model.

### Q10: How do Developer API Keys (`galx_dev_...`) work?
**A**: Logged-in developers generate API Keys at `/account/developer`. Plaintext secret keys are displayed once and stored exclusively as SHA-256 hashes (`key_hash`) in `public.developer_api_keys`. Pass your key in requests as `x-developer-api-key: galx_dev_...` to ship experiments programmatically under your handle.

### Q11: How does zero-config `galx.config.json` CLI shipping work?
**A**: Running `npx tsx scripts/ship-app.ts` in any folder containing `galx.config.json` auto-detects `title`, `dir`, `category`, and `apiKey`, shipping the experiment without needing manual command-line flags.

### Q12: What happens if a Developer API Key hits the rate limit (HTTP 429)?
**A**: Developer API keys are limited to 60 requests per 60-second window by the Token Bucket Rate Limiter (`rate-limiter.ts`). If exceeded, endpoints return `HTTP 429 Too Many Requests` with reset headers (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`). Simply pause script execution until `X-RateLimit-Reset` seconds elapse.

## 🛠️ Common Diagnostic Scenarios

### Scenario 1: Supabase RLS Permission Denied (`PGRST301` / `42501`)
- **Symptom**: `new row violates row-level security policy for table "apps"`.
- **Cause**: User is attempting to insert or update an app row without an active authenticated session or with an `owner_id` mismatch.
- **Solution**: Ensure the user is logged in via `/login` and that `auth.uid() = owner_id` is passed during Supabase CRUD calls.

### Scenario 2: Next.js 15 Dynamic Route Params Type Error
- **Symptom**: `TypeError: Cannot read properties of undefined` when reading `params.username` in server components.
- **Cause**: Next.js 15+ App Router delivers dynamic `params` as a `Promise`.
- **Solution**: Always await params before accessing properties:
  ```typescript
  export default async function Page({ params }: { params: Promise<{ username: string }> }) {
    const { username } = await params;
  }
  ```

### Scenario 3: Web Component `<galx-app>` Styles Not Applying
- **Symptom**: Embed container appears transparent or zero height on third-party sites.
- **Cause**: Parent container lacks explicit height or Web Component host styles are un-hydrated.
- **Solution**: Ensure the `<galx-app>` tag includes explicit `height="600px"` or `width="100%"` attributes.

### Scenario 4: Vercel Wildcard Domain Shows "Invalid Configuration / Nameservers Required"
- **Symptom**: Vercel Dashboard prompts to "Update your domain's nameservers to `ns1.vercel-dns.com`" when adding `*.galx.ai`.
- **Cause**: Vercel asks for nameservers when a wildcard domain is added before the root apex domain (`galx.ai`) is verified, or when it treats the wildcard as a standalone domain.
- **Solution**:
  1. **Do not change your nameservers** away from Cloudflare.
  2. Add the root domain **`galx.ai`** to Vercel first and add the A record `76.76.21.21` (DNS Only / Grey Cloud) in Cloudflare.
  3. Once `galx.ai` shows Valid (Green), add **`*.galx.ai`** in Vercel. Vercel will immediately validate it using the CNAME `*` → `cname.vercel-dns.com` record without asking for nameservers.

### Scenario 5: Cloudflare API Token Error during `npm run dns:setup`
- **Symptom**: `❌ Error: CLOUDFLARE_API_TOKEN is missing or is set to a placeholder` or `Zone not found`.
- **Cause**: `CLOUDFLARE_API_TOKEN` is either un-set or lacks `Zone - DNS - Edit` permissions for `galx.ai`.
- **Solution**: Create a custom token in the [Cloudflare Dashboard](https://dash.cloudflare.com/profile/api-tokens) with permission **Zone → DNS → Edit** scoped to `galx.ai`, then run:
  ```bash
  CLOUDFLARE_API_TOKEN="your_token_here" npm run dns:setup
  ```

---

## 🧪 Verification Commands

To verify complete project type safety and build integrity:

```bash
# Run TypeScript compilation check
npx tsc --noEmit

# Run Next.js production build validation
npm run build
```
