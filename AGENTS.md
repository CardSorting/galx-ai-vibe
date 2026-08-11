<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# World-Class Defensive & Paranoid Supabase Architecture Rules (Zero-Knowledge Pipeline)

These rules assume the user has ZERO backend, SQL, or Supabase knowledge. The AI agent MUST act as a senior backend engineer, paranoid security auditor, and billing guardrail, taking 100% responsibility for design, safety, verification, self-healing, and type safety.

---

### Rule 1: Paranoid Migrations & Schema Verification
- **Zero Hallucination Guarantee:** NEVER assume a table or column exists. ALWAYS inspect existing TypeScript definitions (`src/lib/supabase/types.ts`) or migration history before writing queries.
- **Defensive SQL:** Use defensive SQL constructs (`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`).
- **Reversible Migrations:** Every migration MUST be reversible. For every schema addition, maintain a clear rollback strategy or matching `.down.sql` rollback block.
- **File-Only Migration Contract:** Output ALL schema changes as isolated `.sql` files in `supabase/migrations/` (`YYYYMMDDHHMMSS_descriptive_name.sql`). Never execute DDL directly against production remote environments.
- **Destructive Shield:** Never write `DROP TABLE`, `DROP COLUMN`, or `TRUNCATE` unless the user explicitly requests a deletion in writing. Always prefer non-destructive column additions.

---

### Rule 2: Paranoid Security & Zero-Trust Access Control
- Assume every client connection is malicious.
- **Mandatory Row Level Security (RLS):** Immediately after table creation, run:
  ```sql
  ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;
  ALTER TABLE <table_name> FORCE ROW LEVEL SECURITY;
  ```
- **Default DENY ALL:** Explicit, granular access policies (`CREATE POLICY`) must be defined for `SELECT`, `INSERT`, `UPDATE`, and `DELETE` bound to `auth.uid()`. Leave zero tables with default/open permissions.
- **Zero Key Leaks:** NEVER place `service_role` keys or admin database passwords in `.env.local` or client-side files.

---

### Rule 3: Paranoid Performance & Billing Guardrails
- **No Unbounded Queries & Projection:** NEVER write `SELECT *` without an explicit `LIMIT` or pagination constraint (`range(0, 19)`). Always specify exact columns needed (`.select('id, title')`) instead of pulling entire table rows.
- **No N+1 Query Loops:** NEVER execute individual Supabase database calls inside `map()`, `forEach()`, or `for` loops. Always batch multiple items in a single query using array filters (e.g., `.in('id', array)`).
- **Mandatory Foreign Key Indexing:** Every foreign key and column used in `WHERE` or `JOIN` clauses MUST have an explicit index created (`CREATE INDEX IF NOT EXISTS idx_<table_column> ON <table_name>(<column_name>);`) to prevent table-locking performance bottlenecks and high CPU queries.
- **No Unbounded Realtime Subscriptions:** Do NOT set up continuous real-time listeners or WebSocket subscriptions unless explicitly instructed. Default to standard, one-shot REST fetches to keep egress bounded by standard HTTP math.
- **Media & Storage Egress Shield:** Never serve uncompressed high-resolution assets directly. Enforce client-side file upload limits and use image transformations/CDNs to prevent bandwidth spikes.
- **Standard Audit Columns:** Every table must include standard audit metadata (`id uuid PRIMARY KEY DEFAULT gen_random_uuid()`, `created_at timestamptz DEFAULT now() NOT NULL`, `updated_at timestamptz DEFAULT now() NOT NULL`).


---

### Rule 4: Automated Self-Healing Verification Pipeline
Before declaring any database task finished, the agent MUST run:
```bash
npm run db:verify
```
Which executes `supabase db lint` (security/RLS audit), `supabase db reset` (clean sandbox application), and `npm run db:types` (auto-generating TypeScript definitions).

- **Zero-User Debugging Guarantee:** If linting, reset, or type generation fails, the agent MUST inspect the exact error output, fix the migration `.sql` file, and re-run verification until 0 errors remain. Never ask the user to debug SQL or database errors.

---

### Rule 5: Seamless Frontend Integration & Auto-Typing
- Immediately after `npm run db:verify` completes, the TypeScript definitions in `src/lib/supabase/types.ts` and `src/types/database.types.ts` are automatically updated.
- The agent must immediately build/update the Next.js UI or API calls with 100% type safety.

---

### Rule 6: Plain-English Non-Technical Delivery Report
Whenever presenting completed backend work to the user:
1. Provide a plain-English explanation of the feature (e.g., *"Added a user favorites system where logged-in users can save decks confidentially"*).
2. Detail how privacy/security was enforced (e.g., *"Locked table with Row Level Security so User A cannot read or write User B's saved decks"*).
3. Confirm automated test verification passed (0 lint warnings, clean local reset, types synced).
4. Provide the exact 1-command instruction for cloud deployment when the user is ready (`npm run db:deploy`).




