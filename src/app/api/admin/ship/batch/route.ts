import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminRequest, getAdminSupabaseClient } from '@/lib/admin/auth';
import { compileVfsBundle, VfsFileMap } from '@/lib/admin/vfs-inliner';

/**
 * POST /api/admin/ship/batch
 * Bulk ship multiple apps in one request
 */
export async function POST(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Payload must contain a non-empty "items" array.' }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();
    const results: any[] = [];
    const errors: any[] = [];

    const { data: adminProfiles } = await supabase.from('profiles').select('id, username').eq('role', 'admin').limit(1);
    const defaultOwnerId = auth.userId || (adminProfiles && adminProfiles[0]?.id);
    const defaultUsername = adminProfiles && adminProfiles[0]?.username ? adminProfiles[0].username : 'admin';

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.title) {
        errors.push({ index: i, error: 'Missing title' });
        continue;
      }

      const slug = (item.app_slug || item.title)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      let htmlContent = item.html_content || '';
      let sandboxType = item.sandbox_type || 'iframe_url';

      if (item.files) {
        const compiled = compileVfsBundle(item.files as VfsFileMap);
        if (compiled) {
          htmlContent = compiled;
          sandboxType = 'html_bundle';
        }
      }

      const payload = {
        app_slug: slug,
        owner_id: defaultOwnerId,
        owner_username: defaultUsername,
        title: item.title.trim(),
        description: (item.description || '').trim(),
        category: item.category || 'General',
        sandbox_type: sandboxType,
        sandbox_url: (item.sandbox_url || '').trim(),
        html_content: htmlContent.trim(),
        cover_image_url: (item.cover_image_url || '').trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        is_featured: Boolean(item.is_featured),
        visibility: item.visibility || 'public',
        tags: Array.isArray(item.tags) ? item.tags : ['Batch-Shipped'],
      };

      const { data: app, error } = await supabase.from('apps').upsert(payload, { onConflict: 'owner_username,app_slug' }).select().single();

      if (error) {
        errors.push({ index: i, title: item.title, error: error.message });
      } else if (app) {
        results.push(app);
      }
    }

    return NextResponse.json({
      success: errors.length === 0,
      total_requested: items.length,
      shipped_count: results.length,
      errors_count: errors.length,
      shipped_apps: results,
      errors: errors.length > 0 ? errors : undefined,
    }, { status: errors.length === items.length ? 400 : 200 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
