# ADR-020: Stripe Payment Rails, Subscription Usage Metering & Security Engine

**Status**: Approved & Implemented  
**Date**: 2026-08-11  
**Author**: GALX AI Architecture Team  

---

## Executive Summary

This Architectural Decision Record (ADR) specifies the design and implementation of **Stripe Payment Rails**, **Metered Subscription Usage Tracking**, **Cryptographic Security Hardening**, and the **Dedicated Ergonomic Inline Checkout Page** (`/checkout`) within `galx.ai`.

---

## Key Architectural Principles

### 1. Database Schema & Row Level Security (RLS)
The database engine was extended with 6 dedicated tables across migrations `20260811000014` to `20260811000019`:

- **`public.user_subscriptions`**: Tracks active subscription tier (`starter`, `pro`, `enterprise`), billing cycle (`monthly`, `annual`), current period dates, and status.
- **`public.user_usage_ledger`**: Stores metered monthly build counts, storage usage bytes, active app counts, custom domain counts, and quota limits (`monthly_build_limit`, `storage_limit_bytes`).
- **`public.usage_events_log`**: Time-series audit ledger logging metered events with deduplicating `idempotency_key` constraints.
- **`public.usage_security_alerts`**: Security audit log tracking burst rate limit violations, quota breaches, and optimistic lock contention.
- **`public.user_stripe_customers`**: Relational mapping binding Supabase `user_id` to Stripe `stripe_customer_id`, `stripe_subscription_id`, `stripe_price_id`, and `payment_status`.

All tables strictly enforce **Row Level Security (RLS)** (`ALTER TABLE ... FORCE ROW LEVEL SECURITY;`) with granular access policies matching `(select auth.uid()) = user_id`.

---

### 2. Defensive Security & Cryptographic Integrity
To prevent meter tampering, double-counting, and concurrency race conditions:

- **Idempotency Deduplication**: Usage logging RPCs reject duplicate `idempotency_key` headers.
- **Optimistic Concurrency Version Locking**: High-concurrency operations bump `version integer DEFAULT 1 NOT NULL` to prevent dirty writes.
- **Cryptographic Event Signatures**: `usage_events_log` generates HMAC SHA-256 signatures (`usage_signature`) via PostgreSQL `pgcrypto.hmac`.
- **Search Path Isolation**: All stored SQL functions specify `SET search_path = public, pg_temp;` to mitigate search-path injection vectors.

---

### 3. Server-Side Entitlement Guard Middleware
`SubscriptionEntitlementGuard` (`src/lib/subscriptions/entitlement-guard.ts`) protects AI code generation routes (`/api/lumi`):

1. **Pre-Execution Assertion (`assertBuildEntitlement`)**: Verifies user build credit balance before invoking LLM synthesis. Returns HTTP 402 with structured quota details if limits are exceeded.
2. **Post-Execution Event Logging (`recordUsageEvent`)**: Atomically increments metered build counters using PostgreSQL `increment_user_build_count` and records event logs in `usage_events_log`.

---

### 4. Dedicated Ergonomic Checkout Page (`/checkout`)
Replaces popup modal overlays with a dedicated inline checkout page route:

- **Visual Progress Stepper**: `Step 1: Choose Plan` -> `Step 2: Payment Details` -> `Step 3: Instant Activation`.
- **Live Input Formatting**: Formats card numbers (`4242 4242 4242 4242`) and expiration dates (`MM/YY`) automatically.
- **Card Brand Detection**: Dynamically detects Visa, Mastercard, and Amex card networks with live brand badges.
- **Sticky Order Summary Sidebar**: Live calculation of base rates, annual discount savings (`-$48/yr`), tax ($0.00), and total due.
- **PCI-DSS & SSL Trust Badges**: Displays PCI-DSS Level 1 compliance indicators, 256-bit SSL encryption status, and 1-click cancellation guarantees.

---

## Verification & Deployment Pipeline

1. **Database Linting & Seed Verification**: Executed `supabase db lint` (0 SQL errors), `supabase db reset` (sandbox reset with 2 distinct RLS test users), and `npm run db:types` (auto-synced TypeScript types).
2. **Type Safety & Build Checks**: Verified 0 TypeScript compilation errors (`npx tsc --noEmit`) and compiled Next.js production build (`npm run build`).
3. **Cloud Deployment Command**:
   ```bash
   npm run db:deploy
   ```
