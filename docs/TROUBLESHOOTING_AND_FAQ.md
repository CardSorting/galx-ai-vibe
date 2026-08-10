# galx.ai — Troubleshooting & Frequently Asked Questions (FAQ)

This guide resolves common questions, diagnostic scenarios, and edge-case behaviors when developing or deploying on **galx.ai**.

---

## ❓ Frequently Asked Questions

### Q1: How do `/@username` vanity handles and root handles (`/[username]`) work?
**A**: `middleware.ts` intercepts incoming requests matching `/@username` or root single-segment paths like `/alex_dev` or `/alex_dev/synth-app`. It validates the handle against `LumiUrlSchema` reserved keywords (`api`, `studio`, `create`, `new`, `v`, `u`, `account`, `explore`) and transparently rewrites the request internally to `/u/[username]` or `/u/[username]/[appSlug]` while keeping the clean handle in the browser location bar.

### Q2: How are custom subdomains (`username.galx.ai`) handled?
**A**: When a request reaches `middleware.ts` with a hostname like `alex.galx.ai`, the middleware extracts the subdomain (`alex`), normalizes it to `alex`, verifies it's not a reserved route keyword, and rewrites the request to `/u/alex`.

### Q3: What happens when accessing legacy `/v/[appId]` paths?
**A**: To prevent broken links from earlier builds, single-segment `/v/[appId]` routes issue an automated HTTP 307 Temporary Redirect to `/u/alex_dev/[appId]`.

### Q4: How do dedicated `/create` and `/new` routes function?
**A**: Navigating to `/create` or `/new` accepts optional search parameters (e.g. `/create?prompt=Audio+Synth&template=voice`). The route generates or resolves a unique session ID (`s_...`) and redirects seamlessly to `/studio/[sessionId]?prompt=...`.

### Q5: How do `/studio/[sessionId]` sessions preserve state and history?
**A**: Submitting prompts on the homepage (`/`) or navigating to studio session links uses Next.js `useRouter` to push `/studio/[sessionId]?prompt=...`. This preserves browser history, allows deep-linking, supports page refreshes without state loss, and bails out of static rendering cleanly using `<React.Suspense>`.

---

## 🛠️ Common Diagnostic Scenarios

### Scenario 1: Next.js 15 Dynamic Route Params Type Error
- **Symptom**: `TypeError: Cannot read properties of undefined` when reading `params.username` in server components.
- **Cause**: Next.js 15+ App Router delivers dynamic `params` as a `Promise`.
- **Solution**: Always await params before accessing properties:
  ```typescript
  export default async function Page({ params }: { params: Promise<{ username: string }> }) {
    const { username } = await params;
  }
  ```

### Scenario 2: Web Component `<galx-app>` Styles Not Applying
- **Symptom**: Embed container appears transparent or zero height on third-party sites.
- **Cause**: Parent container lacks explicit height or Web Component host styles are un-hydrated.
- **Solution**: Ensure the `<galx-app>` tag includes explicit `height="600px"` or `width="100%"` attributes.

### Scenario 3: LocalStorage State Hydration Mismatch
- **Symptom**: React hydration warning `Text content does not match server-rendered HTML`.
- **Cause**: Reading `localStorage` active user profile during initial SSR render pass.
- **Solution**: Always read `localStorage` inside `useEffect` or client-only lifecycle hooks.

---

## 🧪 Verification Commands

To verify complete project type safety and build integrity:

```bash
# Run TypeScript compilation check
npx tsc --noEmit

# Run Next.js production build validation
npm run build
```
