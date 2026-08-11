import fs from 'fs';
import path from 'path';

/**
 * Automated Cloudflare DNS Provisioning Script for galx.ai
 *
 * Usage:
 *   CLOUDFLARE_API_TOKEN="your_token" node scripts/setup-cloudflare-dns.mjs [domain]
 */

const DOMAIN = process.argv[2] || process.env.NEXT_PUBLIC_APP_DOMAIN || 'galx.ai';
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;

if (!API_TOKEN || API_TOKEN.startsWith('cfat_BLg8z6bLWI')) {
  console.error('\x1b[31m%s\x1b[0m', '❌ Error: CLOUDFLARE_API_TOKEN is missing or is set to a placeholder.');
  console.log('\nPlease run the script with a valid Cloudflare API Token (with Zone:DNS Edit permissions):');
  console.log(`\n  CLOUDFLARE_API_TOKEN="<your_real_cf_token>" node scripts/setup-cloudflare-dns.mjs ${DOMAIN}\n`);
  process.exit(1);
}

const HEADERS = {
  'Authorization': `Bearer ${API_TOKEN}`,
  'Content-Type': 'application/json',
};

// Target DNS records for galx.ai architecture
const REQUIRED_RECORDS = [
  {
    type: 'A',
    name: '@',
    content: '76.76.21.21',
    proxied: false,
    comment: 'Apex domain pointing to Vercel IP',
  },
  {
    type: 'CNAME',
    name: 'www',
    content: 'cname.vercel-dns.com',
    proxied: false,
    comment: 'www subdomain alias to Vercel',
  },
  {
    type: 'CNAME',
    name: '*',
    content: 'cname.vercel-dns.com',
    proxied: false,
    comment: 'Wildcard subdomains (*.galx.ai) for dynamic user apps',
  },
  {
    type: 'CNAME',
    name: 'pub-r2',
    content: 'galx-user-webapps.33f8b2564698c222880cbad3e42decad.r2.cloudflarestorage.com',
    proxied: true,
    comment: 'Cloudflare R2 Bucket CAS Storage CDN',
  },
  {
    type: 'CNAME',
    name: 'cname',
    content: 'cname.vercel-dns.com',
    proxied: false,
    comment: 'Custom external domain proxy target (cname.galx.ai)',
  },
];

async function setupDNS() {
  console.log(`\n🔍 Fetching Cloudflare Zone ID for domain: \x1b[36m${DOMAIN}\x1b[0m...`);

  // 1. Get Zone ID
  const zoneRes = await fetch(`https://api.cloudflare.com/client/v4/zones?name=${DOMAIN}`, { headers: HEADERS });
  const zoneData = await zoneRes.json();

  if (!zoneData.success || !zoneData.result || zoneData.result.length === 0) {
    console.error('\x1b[31m%s\x1b[0m', `❌ Zone "${DOMAIN}" not found in your Cloudflare account.`);
    if (zoneData.errors?.length) {
      console.error('API Errors:', zoneData.errors);
    }
    process.exit(1);
  }

  const zoneId = zoneData.result[0].id;
  console.log(`✅ Found Zone ID: \x1b[32m${zoneId}\x1b[0m\n`);

  // 2. Fetch existing DNS records
  const dnsRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records?per_page=100`, { headers: HEADERS });
  const dnsData = await dnsRes.json();
  const existingRecords = dnsData.result || [];

  console.log(`📋 Existing DNS records found: ${existingRecords.length}`);
  console.log('--------------------------------------------------');

  // 3. Upsert records
  for (const record of REQUIRED_RECORDS) {
    const recordFullName = record.name === '@' ? DOMAIN : `${record.name}.${DOMAIN}`;
    const existing = existingRecords.find(
      (r) => r.name.toLowerCase() === recordFullName.toLowerCase() && r.type === record.type
    );

    const payload = {
      type: record.type,
      name: record.name,
      content: record.content,
      ttl: 1, // Automatic TTL
      proxied: record.proxied,
      comment: record.comment,
    };

    if (existing) {
      console.log(`🔄 Updating existing record: \x1b[33m${record.type} ${record.name}\x1b[0m -> ${record.content}`);
      const updateRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records/${existing.id}`, {
        method: 'PUT',
        headers: HEADERS,
        body: JSON.stringify(payload),
      });
      const updateData = await updateRes.json();
      if (updateData.success) {
        console.log(`   ✅ Success! ID: ${updateData.result.id}`);
      } else {
        console.error(`   ❌ Failed to update:`, updateData.errors);
      }
    } else {
      console.log(`➕ Creating new record: \x1b[32m${record.type} ${record.name}\x1b[0m -> ${record.content}`);
      const createRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify(payload),
      });
      const createData = await createRes.json();
      if (createData.success) {
        console.log(`   ✅ Success! ID: ${createData.result.id}`);
      } else {
        console.error(`   ❌ Failed to create:`, createData.errors);
      }
    }
  }

  console.log('\n🎉 DNS setup completed successfully for galx.ai!');
}

setupDNS().catch((err) => {
  console.error('Fatal script error:', err);
  process.exit(1);
});
