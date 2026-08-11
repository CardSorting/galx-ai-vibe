# galx.ai — Custom Subdomain, Supabase & Production Deployment Guide

This guide details the network architecture, Supabase database migration steps, environment variable configuration, DNS setups, edge middleware rewrites, and SSL provisioning required to deploy **galx.ai** applications to production.

---

## 📌 Architecture Overview

```mermaid
flowchart LR
    UserRequest["Incoming Request: alex.galx.ai"] --> DNS["Cloudflare / Vercel DNS Wildcard (*.galx.ai)"]
    DNS --> Edge["Next.js Edge Middleware (middleware.ts)"]
    Edge --> SupaSession["Supabase Session Refresh"]
    SupaSession --> HostCheck["Host Header Verification"]
    HostCheck --> Rewrite["Rewrite to internal /u/alex_dev route"]
    Rewrite --> AppRouter["App Router Stage (/u/alex_dev)"]
    AppRouter --> SupabaseDB["Supabase PostgreSQL (13 Tables)"]
```

---

## 🗄️ Supabase Production Database Setup

### 1. Execute Database Migrations (`npm run db:deploy`)
Apply production schema migrations `20260811000000` through `20260811000013` via the Supabase CLI:

```bash
npm run db:deploy
```

This single command automatically applies:
- Core 13-Table Enterprise Schema (`profiles`, `apps`, `app_stars`, `app_collaborators`, `app_transfers`, `app_domains`, `app_passes`, `agent_sessions`, `user_discovery_selections`, `guided_spec_history`, `app_comments`, `app_deployments`, `user_activity_logs`).
- R2 CAS Sandbox & OverlayFS Ledgers (Migrations `000002` through `000008`).
- Multi-Turn Agent Sessions, 3-Tiered Memory, Context Telemetry & Context Token DSL (Migrations `000009` through `000012`).
- Zero-Egress SHA-256 CAS Code Pointers & VFS Diff Ledgers (Migration `000013`).
- All analytical SQL Views (`user_stats_view`, `trending_apps_view`), Row Level Security (RLS) policies, B-Tree composite indexes, PL/pgSQL triggers, and RPC functions.

### 2. Configure Production Environment Variables (`.env.local` / `.env.production`):
```env
# Production Domain Base
NEXT_PUBLIC_APP_DOMAIN="galx.ai"
NEXT_PUBLIC_APP_URL="https://galx.ai"

# Supabase Production Project Credentials
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 🌐 DNS & Subdomain Setup

### 1. Wildcard DNS Record (`*.galx.ai`)
To support automatic user subdomains (e.g. `alex.galx.ai`, `sara.galx.ai`), configure a wildcard CNAME/A record in your DNS provider:

| Type | Name | Content / Target | TTL | Proxy Status |
| :--- | :--- | :--- | :--- | :--- |
| **CNAME** | `*` | `cname.vercel-dns.com` | Auto | Proxied |
| **A** | `@` | `76.76.21.21` | Auto | Proxied |

### 2. Edge Middleware Configuration (`middleware.ts`)
Next.js middleware updates Supabase session cookies and inspects host headers:

```typescript
// middleware.ts snippet
const host = request.headers.get('host') || '';
if (host.endsWith('.galx.ai') && !host.startsWith('www.')) {
  const subdomain = host.split('.')[0];
  const targetUsername = LumiUrlSchema.normalizeUsername(subdomain);
  return NextResponse.rewrite(new URL(`/u/${targetUsername}`, request.url));
}
```

---

## 🔒 Custom Domain Registry (`app_domains` Table)

Users can map custom external domains (e.g. `app.alexchen.dev`) directly to their galx.ai applications.

### CNAME Configuration:

| Host / Subdomain | Type | Target |
| :--- | :--- | :--- |
| `app` | **CNAME** | `cname.galx.ai` |

### Database Persistence (`domain-mapping.ts`):
Domain registrations and removals write directly to the `app_domains` Supabase table via `syncMappingToSupabase()` and `removeMappingFromSupabase()`.

---

## ⚡ Cloudflare R2 Bucket Provisioning & CORS Configuration

To enable zero-egress Content-Addressable Storage (CAS) sandbox hosting in production:

### 1. Environment Variables:
```env
# Cloudflare R2 Bucket Credentials
R2_ACCOUNT_ID="d9a8f7e6c5b4a3210fe9876543210abc"
R2_ACCESS_KEY_ID="your-r2-access-key-id"
R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"
R2_BUCKET_NAME="galx-user-webapps"
R2_PUBLIC_DOMAIN="https://pub-r2.galx.ai"
```

### 2. Cloudflare R2 Bucket CORS Policy:
Configure the bucket CORS policy in the Cloudflare R2 Dashboard settings:
```json
[
  {
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["GET", "PUT", "DELETE", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

