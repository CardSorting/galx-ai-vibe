# galx.ai — Custom Subdomain & Production Deployment Guide

This guide details the network architecture, DNS configurations, edge middleware rewrites, and SSL provisioning required to deploy **galx.ai** applications with custom subdomains (`username.galx.ai`) and custom domains (`app.customdomain.com`).

---

## 📌 Architecture Overview

```mermaid
flowchart LR
    UserRequest["Incoming Request: alex.galx.ai"] --> DNS["Cloudflare / Vercel DNS Wildcard (*.galx.ai)"]
    DNS --> Edge["Next.js Edge Middleware (middleware.ts)"]
    Edge --> HostCheck["Host Header Verification"]
    HostCheck --> Rewrite["Rewrite to internal /u/alex_dev route"]
    Rewrite --> AppRouter["App Router Stage (/u/alex_dev)"]
```

---

## 🌐 DNS & Subdomain Setup

### 1. Wildcard DNS Record (`*.galx.ai`)
To support automatic user subdomains (e.g. `alex.galx.ai`, `sara.galx.ai`), configure a wildcard CNAME/A record in your DNS provider (Cloudflare, AWS Route 53, or Vercel):

| Type | Name | Content / Target | TTL | Proxy Status |
| :--- | :--- | :--- | :--- | :--- |
| **CNAME** | `*` | `cname.vercel-dns.com` (or server IP) | Auto | Proxied (Orange Cloud) |
| **A** | `@` | `76.76.21.21` | Auto | Proxied |

### 2. Edge Middleware Configuration (`middleware.ts`)
The root Next.js middleware inspects `request.headers.get('host')`:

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

## 🔒 Custom Domain CNAME Verification (`DomainMappingService.ts`)

Users can map custom external domains (e.g. `myretrogame.com` or `app.alexchen.dev`) directly to their galx.ai applications.

### CNAME Configuration for User Custom Domains:

| Host / Subdomain | Type | Target |
| :--- | :--- | :--- |
| `app` | **CNAME** | `cname.galx.ai` |

### API Verification Flow:
1. User enters custom hostname in `/account` dashboard.
2. `DomainMappingService.registerDomainMapping` generates a DNS verification token `galx-verification-token=...`.
3. System checks TXT / CNAME resolution before activating the custom host mapping.

---

## 🚀 Environment Variables Reference

Create a `.env.production` file for production deployment:

```env
# Production Domain Base
NEXT_PUBLIC_APP_DOMAIN="galx.ai"
NEXT_PUBLIC_APP_URL="https://galx.ai"

# Optional Cloudflare / Vercel API Credentials for Automated Subdomain SSL
VERCEL_PROJECT_ID="prj_..."
VERCEL_TEAM_ID="team_..."
```
