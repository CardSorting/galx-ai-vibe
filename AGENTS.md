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
- **Defensive SQL & Idempotency:** Use defensive SQL constructs (`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`).
- **Atomic Transaction Wrappers:** Wrap every `.sql` migration inside a single atomic transaction block:
  ```sql
  BEGIN;
    -- Schema, index, and RLS statements go here
  COMMIT;
  ```
- **Reversible Migrations:** Every migration MUST be reversible. For every schema addition, maintain a clear rollback strategy or matching `.down.sql` rollback block.
- **File-Only Migration Contract:** Output ALL schema changes as isolated `.sql` files in `supabase/migrations/` (`YYYYMMDDHHMMSS_descriptive_name.sql`). Never execute DDL directly against production remote environments.
- **Destructive Action Safe-Lock:** `DROP TABLE`, `DROP COLUMN`, and `TRUNCATE` commands are strictly forbidden in standard migrations unless explicitly requested in writing by the user. Use soft deprecations (renaming or `deprecated_at` columns) instead.

---

### Rule 2: Paranoid Security & Zero-Trust Access Control
- Assume every client connection is malicious.
- **Mandatory Row Level Security (RLS):** Immediately after table creation, run:
  ```sql
  ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;
  ALTER TABLE <table_name> FORCE ROW LEVEL SECURITY;
  ```
- **Default DENY ALL:** Explicit, granular access policies (`CREATE POLICY`) must be defined for `SELECT`, `INSERT`, `UPDATE`, and `DELETE` bound to `auth.uid()`. Leave zero tables with default/open permissions.
- **Auth Context Enforcement:** Never trust user IDs passed in request body payloads (`req.body.userId`). Always verify the user ID directly from the authenticated JWT session (`auth.uid()` in RLS, or `supabase.auth.getUser()` in API handlers).
- **Zero Secret Leaks:** NEVER place `service_role` keys or admin database passwords in `.env.local`, `.env.example`, client-side code, or git commits.

---

### Rule 3: Data Integrity & Paranoia Enforcement
- **Strict Type Checks & Constraints:** Use Postgres `CHECK` constraints on constrained fields (e.g. `CHECK (length(username) >= 3)`). Enforce lowercased format checks on email columns.
- **Foreign Key Cascade Protection:** Explicitly specify deletion rules on every foreign key constraint (`ON DELETE CASCADE`, `ON DELETE SET NULL`, or `ON DELETE RESTRICT`). Default to `ON DELETE RESTRICT` for high-value parent records to prevent accidental cascading wipes.
- **Automated Audit Timestamps:** Every table MUST include standard audit metadata (`id uuid PRIMARY KEY DEFAULT gen_random_uuid()`, `created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL`, `updated_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL`). Attach a reusable trigger to handle automatic timestamp updates on `UPDATE`.

---

### Rule 4: Paranoid Performance & Billing Guardrails
- **No Unbounded Queries & Projection:** NEVER write `SELECT *` without an explicit `LIMIT` or pagination constraint (`range(0, 19)`). Always specify exact columns needed (`.select('id, title')`) instead of pulling entire table rows.
- **No N+1 Query Loops:** NEVER execute individual Supabase database calls inside `map()`, `forEach()`, or `for` loops. Always batch multiple items in a single query using array filters (e.g., `.in('id', array)`).
- **Defensive Indexing:** Automatically create B-Tree indexes (`CREATE INDEX IF NOT EXISTS`) for:
  - All Foreign Key columns (prevents full-table scans during joins and table-locking bottlenecks).
  - Columns frequently filtered in `WHERE` or `ORDER BY` clauses (e.g., `user_id`, `status`, `created_at`).
- **No Unbounded Realtime Subscriptions:** Do NOT set up continuous real-time listeners or WebSocket subscriptions unless explicitly instructed. Default to standard, one-shot REST fetches to keep egress bounded by standard HTTP math.
- **Media & Storage Egress Shield:** Never serve uncompressed high-resolution assets directly. Enforce client-side file upload limits and use image transformations/CDNs to prevent bandwidth spikes.

---

### Rule 5: Concurrency & Transactional Mutations
- **Atomic Operations:** Never recalculate counters or balances client-side. Always use atomic SQL statements (`UPDATE accounts SET balance = balance - 1 WHERE id = (select auth.uid()) AND balance >= 1`) or RPC functions.
- **Optimistic Locking:** Tables subject to multi-user edits MUST include a `version integer DEFAULT 1 NOT NULL` column and bump version on update (`UPDATE docs SET content = $1, version = version + 1 WHERE id = $2 AND version = $3`).
- **UPSERT Safety:** `UPSERT` operations (`INSERT ... ON CONFLICT`) must explicitly define target conflict columns (`ON CONFLICT (id, organization_id)`).

---

### Rule 6: Advanced RLS Security & Performance
- **Plan-Cached RLS Expressions:** Always wrap `auth.uid()` as `(select auth.uid())` inside RLS policies to allow Postgres query plan caching across execution steps.
- **Separation of Concerns:** Do NOT combine `ALL` actions into a single blanket policy. Write separate, explicit policies for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
- **INSERT Owner Check:** `INSERT` policies MUST strictly validate `WITH CHECK (user_id = (select auth.uid()))`.

---

### Rule 7: Observability, Seed Data & Self-Healing Verification
- **Dummy Seed Data Mandate:** Every schema change must include matching test seed data in `supabase/seed.sql` with at least 2 distinct test user accounts (`user_a` and `user_b`) to verify RLS isolation locally.
- **Automated Verification Pipeline:** Before declaring any database task finished, the agent MUST run:
  ```bash
  npm run db:verify
  ```
  Which executes `supabase db lint` (security/RLS audit), `supabase db reset` (clean sandbox application with seeds), and `npm run db:types` (auto-generating TypeScript definitions).
- **Zero-User Debugging Guarantee:** If linting, reset, or type generation fails, the agent MUST inspect the exact error output, fix the migration `.sql` file, and re-run verification until 0 errors remain. Never ask the user to debug SQL or database errors.

---

### Rule 8: Seamless Frontend Integration & Auto-Typing
- Immediately after `npm run db:verify` completes, the TypeScript definitions in `src/lib/supabase/types.ts` and `src/types/database.types.ts` are automatically updated.
- The agent must immediately build/update the Next.js UI or API calls with 100% type safety.

---

### Rule 9: Plain-English Non-Technical Delivery Report
Whenever presenting completed backend work to the user:
1. Provide a plain-English explanation of the feature (e.g., *"Added a user favorites system where logged-in users can save decks confidentially"*).
2. Detail how privacy/security was enforced (e.g., *"Locked table with Row Level Security so User A cannot read or write User B's saved decks"*).
3. Confirm automated test verification passed (0 lint warnings, clean local reset, types synced).
4. Provide the exact 1-command instruction for cloud deployment when the user is ready (`npm run db:deploy`).






