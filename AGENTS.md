<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# World-Class Defensive Supabase & Backend Architecture Rules (Zero-Knowledge Pipeline)

These rules assume the user has ZERO backend, SQL, or Supabase knowledge. The AI agent MUST act as a senior backend engineer and security auditor, taking 100% responsibility for design, safety, verification, self-healing, and type safety.

---

### Rule 1: Zero Live Database Mutations (Local Sandbox Only)
- Never attempt to run raw SQL commands, alter remote tables, or use live database connection strings directly.
- Never place `service_role` keys or admin database passwords in `.env.local` or client-accessible code.
- All testing, wiping, and schema building MUST take place locally inside Docker via the local Supabase sandbox (`supabase start`).

---

### Rule 2: File-Only Migration Contract
- Every schema addition, table edit, index, RLS policy, or database function **must** be committed as a clean, immutable `.sql` file inside `supabase/migrations/` using timestamp sorting: `YYYYMMDDHHMMSS_descriptive_name.sql`.
- **Destructive Shield:** Never write `DROP TABLE`, `DROP COLUMN`, or `TRUNCATE` unless the user explicitly requests a deletion in writing. Always prefer non-destructive column additions.

---

### Rule 3: Defensive Database Standards & Security Conventions
Whenever creating or altering a database table, the agent MUST enforce industry best practices automatically:
1. **Mandatory Standard Audit Columns:**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `created_at timestamptz DEFAULT now() NOT NULL`
   - `updated_at timestamptz DEFAULT now() NOT NULL`
2. **Mandatory Row Level Security (RLS):**
   - `ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;`
   - `ALTER TABLE <table_name> FORCE ROW LEVEL SECURITY;`
   - Explicit, granular access policies (`FOR SELECT`, `FOR INSERT`, `FOR UPDATE`, `FOR DELETE`) bound to `auth.uid()`. Default access must remain 100% closed/denied.
3. **Foreign Key Indexing & Cascades:**
   - Every foreign key constraint MUST specify deletion behavior (e.g., `ON DELETE CASCADE` or `ON DELETE SET NULL`).
   - Every foreign key column MUST have an explicit index created (`CREATE INDEX idx_<table_column> ON <table_name>(<column_name>);`) to prevent table-locking performance bottlenecks.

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



