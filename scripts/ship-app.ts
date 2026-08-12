/**
 * GALX AI Enterprise CLI App Shipping Utility (v3.0)
 * Usage:
 *   # Ship a single URL
 *   npx tsx scripts/ship-app.ts --title "Shader Visualizer" --url "https://threejs.org" --category "Interactive Art"
 *
 *   # Ship a local HTML file
 *   npx tsx scripts/ship-app.ts --title "Canvas Game" --file "./index.html" --featured
 *
 *   # Ship an entire build directory (VFS multi-file bundling)
 *   npx tsx scripts/ship-app.ts --title "React App Build" --dir "./dist"
 *
 *   # Rollback an app to a previous revision pass
 *   npx tsx scripts/ship-app.ts --slug "canvas-game" --rollback 2
 */

import fs from 'fs';
import path from 'path';

function scanDirectoryVfs(dirPath: string, rootDir?: string): Record<string, string> {
  const root = rootDir || dirPath;
  let fileMap: Record<string, string> = {};
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      Object.assign(fileMap, scanDirectoryVfs(fullPath, root));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (['.html', '.css', '.js', '.ts', '.json', '.svg', '.txt'].includes(ext)) {
        const relativePath = path.relative(root, fullPath).replace(/\\/g, '/');
        fileMap[relativePath] = fs.readFileSync(fullPath, 'utf-8');
      }
    }
  }
  return fileMap;
}

async function runCliShip() {
  const args = process.argv.slice(2);
  const getArg = (flag: string): string | null => {
    const idx = args.indexOf(flag);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
  };
  const hasFlag = (flag: string): boolean => args.includes(flag);

  // Auto-detect galx.config.json if present in current working directory
  let configJson: any = {};
  const configPath = path.resolve(process.cwd(), 'galx.config.json');
  if (fs.existsSync(configPath)) {
    try {
      configJson = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      console.log(`📄 Auto-detected galx.config.json manifest in current directory.`);
    } catch (e) {}
  }

  const title = getArg('--title') || configJson.title || configJson.name;
  const slug = getArg('--slug') || configJson.slug || configJson.app_slug;
  const url = getArg('--url') || configJson.url;
  const filePath = getArg('--file') || configJson.file;
  const dirPath = getArg('--dir') || configJson.dir || configJson.entry_dir;
  const batchPath = getArg('--batch');
  const rollbackPass = getArg('--rollback');
  const target = getArg('--target') || configJson.target || 'production';
  const category = getArg('--category') || configJson.category || 'General';
  const apiKey = getArg('--apiKey') || configJson.apiKey || process.env.GALX_DEV_API_KEY || process.env.ADMIN_API_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const baseUrl = getArg('--baseUrl') || configJson.baseUrl || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const isFeatured = hasFlag('--featured') || Boolean(configJson.featured);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers['x-admin-api-key'] = apiKey;
  }

  // Handle Rollback Command
  if (rollbackPass && (slug || title)) {
    const targetSlug = slug || title!.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    console.log(`🔄 Rolling back app "${targetSlug}" to pass #${rollbackPass}...`);
    try {
      const res = await fetch(`${baseUrl}/api/admin/ship/rollback`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ app_slug: targetSlug, pass_number: parseInt(rollbackPass) }),
      });
      const result = await res.json();
      if (!res.ok) {
        console.error('❌ Rollback failed:', result.error);
        process.exit(1);
      }
      console.log(`✨ Rollback successful! App restored to pass #${rollbackPass}.`);
      process.exit(0);
    } catch (err: any) {
      console.error('❌ Network error during rollback:', err.message);
      process.exit(1);
    }
  }

  // Handle Batch Shipping Command
  if (batchPath) {
    const resolvedPath = path.resolve(process.cwd(), batchPath);
    if (!fs.existsSync(resolvedPath)) {
      console.error(`❌ Batch file not found: ${resolvedPath}`);
      process.exit(1);
    }
    const batchJson = JSON.parse(fs.readFileSync(resolvedPath, 'utf-8'));
    const items = Array.isArray(batchJson) ? batchJson : batchJson.items;

    console.log(`🚀 Batch shipping ${items.length} apps to ${baseUrl}...`);
    try {
      const res = await fetch(`${baseUrl}/api/admin/ship/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ items }),
      });
      const result = await res.json();
      if (!res.ok) {
        console.error('❌ Batch shipping failed:', result.error);
        process.exit(1);
      }
      console.log(`✨ Batch shipping complete! ${result.shipped_count}/${items.length} apps shipped.`);
      process.exit(0);
    } catch (err: any) {
      console.error('❌ Network error during batch shipping:', err.message);
      process.exit(1);
    }
  }

  if (!title) {
    console.error('❌ Error: --title parameter is required for shipping.');
    console.log('\nUsage Examples:');
    console.log('  npx tsx scripts/ship-app.ts --title "My Shader" --url "https://threejs.org"');
    console.log('  npx tsx scripts/ship-app.ts --title "Directory App" --dir "./dist" --target production');
    console.log('  npx tsx scripts/ship-app.ts --slug "my-shader" --rollback 2\n');
    process.exit(1);
  }

  let htmlContent = '';
  let sandboxType = 'iframe_url';
  let files: Record<string, string> | null = null;

  if (dirPath) {
    const resolvedDir = path.resolve(process.cwd(), dirPath);
    if (!fs.existsSync(resolvedDir)) {
      console.error(`❌ Directory not found: ${resolvedDir}`);
      process.exit(1);
    }
    files = scanDirectoryVfs(resolvedDir);
    sandboxType = 'html_bundle';
    console.log(`📦 Scanned ${Object.keys(files).length} files from directory ${resolvedDir}`);
  } else if (filePath) {
    const resolvedPath = path.resolve(process.cwd(), filePath);
    if (!fs.existsSync(resolvedPath)) {
      console.error(`❌ File not found: ${resolvedPath}`);
      process.exit(1);
    }
    htmlContent = fs.readFileSync(resolvedPath, 'utf-8');
    sandboxType = 'html_bundle';
  } else if (!url) {
    console.error('❌ Error: Must specify either --url, --file, or --dir.');
    process.exit(1);
  }

  const payload = {
    title,
    app_slug: slug,
    category,
    sandbox_type: sandboxType,
    sandbox_url: url || '',
    html_content: htmlContent,
    files,
    is_featured: isFeatured,
    target,
    tags: ['CLI-Shipped'],
  };

  console.log(`🚀 Shipping "${title}" (Target: ${target}) to ${baseUrl}...`);

  try {
    const res = await fetch(`${baseUrl}/api/admin/ship`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    if (!res.ok) {
      console.error('❌ Shipping failed:', result.error || res.statusText);
      process.exit(1);
    }

    console.log('\n✨ App successfully shipped!');
    console.log(`📌 App ID:        ${result.app.id}`);
    console.log(`🏷️  Category:      ${result.app.category}`);
    console.log(`🔗 Native Inline: ${result.inline_url}`);
    if (result.health) {
      console.log(`🩺 Health Audit: ${result.health.ok ? '✅ 200 OK' : '⚠️ Warning'} (${result.health.latencyMs}ms)`);
    }
  } catch (err: any) {
    console.error('❌ Network error during shipping:', err.message);
    process.exit(1);
  }
}

runCliShip();
