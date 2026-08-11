# ADR-017: Cloudflare R2 Object Storage Strategy for User-Generated Web Apps

- **Status**: Accepted
- **Date**: 2026-08-11
- **Subsystem**: User Generated Content & Object Storage Pipeline (`@/lib/storage`)

---

## 1. Context & Motivation (The Why)

User-generated web applications compiled by LUMI Agent (`index.html`, `app.js`, `style.css`, app zip bundles, and media assets) must be durably stored, versioned by pass numbers (`v1`, `v2`, ...), and served globally with low latency.

Cloudflare R2 provides S3-compatible object storage with **zero egress fees**, allowing high-frequency webapp views, embeds, and forks without incurring bandwidth costs.

---

## 2. Architectural Decision (The What)

1. **Storage Subsystem (`R2StorageService`)**:
   - Location: [`src/lib/storage/r2_storage.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/storage/r2_storage.ts)
   - Uses lightweight S3-compatible signing (`aws4fetch`) to execute `PUT`, `GET`, and `DELETE` requests against Cloudflare R2 buckets.

2. **Canonical Key Schema**:
   - Web App Asset Passes: `webapps/${username}/${appSlug}/v${passNumber}/${filename}`
   - Public Domain URL: `https://pub-r2.galx.ai/webapps/${username}/${appSlug}/v${passNumber}/${filename}`

3. **REST Endpoint API**:
   - Endpoint: `/api/r2` ([`src/app/api/r2/route.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/app/api/r2/route.ts))

---

## 3. Automated Verification Command

```bash
npm run build
```
Verifies 100% clean TypeScript compilation and successful Next.js route bundle generation.
