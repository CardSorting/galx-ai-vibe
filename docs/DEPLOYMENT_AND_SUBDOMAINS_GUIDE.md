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

## 🌐 DNS & Subdomain Setup (Cloudflare + Vercel)

### 1. Cloudflare DNS Configuration Table
Cloudflare manages all DNS records for `galx.ai`, while Vercel hosts the Next.js frontend application and Cloudflare R2 serves user asset CDNs:

| Record Type | Host / Name | Target / Content | Proxy Status | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `@` | `76.76.21.21` | DNS Only (Grey Cloud) | Apex domain `galx.ai` to Vercel |
| **CNAME** | `www` | `cname.vercel-dns.com` | DNS Only (Grey Cloud) | `www.galx.ai` alias to Vercel |
| **CNAME** | `*` | `cname.vercel-dns.com` | DNS Only (Grey Cloud) | Wildcard subdomains (`*.galx.ai`) for dynamic user apps |
| **CNAME** | `pub-r2` | `galx-user-webapps.<account_id>.r2.cloudflarestorage.com` | Proxied (Orange Cloud) | Cloudflare R2 Bucket CAS Storage CDN |
| **CNAME** | `cname` | `cname.vercel-dns.com` | DNS Only (Grey Cloud) | Custom external domain proxy target (`cname.galx.ai`) |

> 💡 **Note on Vercel Nameservers Prompt**: Vercel may display a default message suggesting `ns1.vercel-dns.com` nameservers for wildcard domains. Since Cloudflare is your primary DNS provider, **do not change your nameservers**. Once `galx.ai` (apex) is added to Vercel, adding `*.galx.ai` validates immediately via the CNAME record above.

### 2. Automated Cloudflare DNS Provisioning (`npm run dns:setup`)
To automatically resolve your Cloudflare Zone ID and provision or update all required DNS records via API:

```bash
CLOUDFLARE_API_TOKEN="your_cf_api_token_here" npm run dns:setup
```

Script source: [`scripts/setup-cloudflare-dns.mjs`](file:///Users/bozoegg/Desktop/GALX-AI/scripts/setup-cloudflare-dns.mjs).

### 3. Edge Middleware Configuration (`middleware.ts`)
Next.js middleware updates Supabase session cookies and inspects host headers to dynamically rewrite subdomains to user routes:

```typescript
// middleware.ts snippet
const host = request.headers.get('host') || '';
if (host.endsWith('.galx.ai') && !host.startsWith('www.')) {
  const subdomain = host.replace('.galx.ai', '').split('.')[0];
  if (subdomain && subdomain !== 'galx' && !RESERVED_HANDLES.has(subdomain.toLowerCase())) {
    const rest = pathname.startsWith('/') ? pathname.substring(1) : pathname;
    url.pathname = rest ? `/u/${subdomain}/${rest}` : `/u/${subdomain}`;
    return NextResponse.rewrite(url);
  }
}
```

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

### 3. Connecting Custom Domain `pub-r2.galx.ai` to R2 Bucket:
- **Option A (R2 Dashboard - Recommended)**: Go to **R2** > **Buckets** > **`galx-user-webapps`** > **Settings** > **Public Access** > **Connect Custom Domain**. Enter `pub-r2.galx.ai` and click **Connect Domain**.
- **Option B (CLI Script)**: Run `CLOUDFLARE_API_TOKEN="your_token" npm run dns:setup` to automatically provision the proxied CNAME record `pub-r2` → `galx-user-webapps.<id>.r2.cloudflarestorage.com`.

