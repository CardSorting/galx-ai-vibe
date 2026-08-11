# ADR-017: Cloudflare R2 Object Storage Strategy for User-Generated Web Apps

- **Status**: Accepted
- **Date**: 2026-08-11
- **Authors**: Antigravity AI Engineering Team
- **Subsystem**: User Generated Content & Object Storage Pipeline (`@/lib/storage`)

---

## 1. Context & Motivation (The Why)

User-generated web applications compiled by LUMI Agent (`index.html`, `app.js`, `style.css`, app zip bundles, and media assets) must be durably stored, versioned by pass numbers (`v1`, `v2`, ...), and served globally with low latency.

Traditional cloud object stores (like AWS S3) charge bandwidth egress fees for public webapp assets. Cloudflare R2 provides S3-compatible object storage with **zero egress fees**, allowing high-frequency webapp views, embeds, and forks without incurring bandwidth costs.

---

## 2. Architectural Decision (The What)

1. **Storage Subsystem (`R2StorageService`)**:
   - Location: [`src/lib/storage/r2_storage.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/lib/storage/r2_storage.ts)
   - Uses lightweight S3-compatible signing (`aws4fetch`) to execute `PUT`, `GET`, and `DELETE` requests against Cloudflare R2 buckets.
   - Endpoint Base URL: `https://${accountId}.r2.cloudflarestorage.com/${bucketName}`.

2. **Canonical Key Schema**:
   - Web App Asset Passes: `webapps/${username}/${appSlug}/v${passNumber}/${filename}`
   - Public Domain URL: `https://pub-r2.galx.ai/webapps/${username}/${appSlug}/v${passNumber}/${filename}`

3. **REST Endpoint API**:
   - Endpoint: `/api/r2` ([`src/app/api/r2/route.ts`](file:///Users/bozoegg/Desktop/GALX-AI/src/app/api/r2/route.ts))
   - Actions: `upload_webapp`, `upload_file`, `getFile`, `delete_file`, `config`.

4. **Fail-Safe Local Fallback**:
   - If R2 credentials (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`) are missing, `R2StorageService` returns `isConfigured: false`, enabling seamless operation via in-memory SessionVFS and Supabase database tables.

---

## 3. Technical Implementation (The How)

### 3.1 Key Upload Methods (`r2_storage.ts`)

```typescript
const result = await r2StorageService.uploadWebapp(
  'alex_dev',
  'retro-canvas-game',
  1,
  [
    { path: '/index.html', content: '...' },
    { path: '/app.js', content: '...' },
    { path: '/style.css', content: '...' }
  ]
);
```

### 3.2 Environment Variables

```env
# Cloudflare R2 Object Storage for User Generated Web Apps
R2_ACCOUNT_ID=your-cloudflare-account-id-here
R2_ACCESS_KEY_ID=your-r2-access-key-id-here
R2_SECRET_ACCESS_KEY=your-r2-secret-access-key-here
R2_BUCKET_NAME=galx-user-webapps
R2_PUBLIC_DOMAIN=https://pub-r2.galx.ai
```

### 3.3 Custom Domain DNS Provisioning (`pub-r2.galx.ai`)

To bind public bucket asset traffic to `pub-r2.galx.ai`:

1. **Dashboard Method**: Go to **Cloudflare R2** > **Buckets** > **`galx-user-webapps`** > **Settings** > **Public Access**, click **Connect Custom Domain**, and enter `pub-r2.galx.ai`.
2. **Automated CLI Provisioning**:
   ```bash
   CLOUDFLARE_API_TOKEN="your_cf_api_token" npm run dns:setup
   ```

---

## 4. Verification & Audit Commands

```bash
# 1. Type Safety & Next.js Build
npm run build

# 2. Check R2 API Endpoint Configuration Status
curl -s "http://localhost:3000/api/r2?action=config"
```
