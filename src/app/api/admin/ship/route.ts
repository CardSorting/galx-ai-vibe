import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminRequest, getAdminSupabaseClient } from '@/lib/admin/auth';
import { compileVfsBundle, VfsFileMap } from '@/lib/admin/vfs-inliner';
import { performSandboxHealthCheck } from '@/lib/admin/health-check';

import { checkDeveloperRateLimit } from '@/lib/admin/rate-limiter';

/**
 * POST /api/admin/ship
 * Programmatically create & ship a new sandbox experiment with VFS compilation & health audit
 */
export async function POST(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  // Rate Limiting Check for Developer API Keys
  let rateLimitInfo = null;
  if (auth.isDeveloperKey && auth.userId) {
    rateLimitInfo = await checkDeveloperRateLimit(auth.username || auth.userId, auth.userId);
    if (!rateLimitInfo.allowed) {
      return NextResponse.json({
        error: `Rate limit exceeded. Maximum 60 requests per minute allowed. Try again in ${rateLimitInfo.resetSeconds}s.`
      }, {
        status: 429,
        headers: {
          'X-RateLimit-Limit': String(rateLimitInfo.limit),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(rateLimitInfo.resetSeconds)
        }
      });
    }
  }

  try {
    const body = await req.json();
    const {
      title,
      app_slug,
      category = 'General',
      sandbox_type = 'iframe_url',
      sandbox_url = '',
      html_content = '',
      files = null,
      description = '',
      cover_image_url = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      tags = ['Experiment'],
      is_featured = false,
      visibility = 'public',
      target = 'production'
    } = body;

    if (!title || typeof title !== 'string') {
      return NextResponse.json({ error: 'Field "title" is required and must be a string.' }, { status: 400 });
    }

    const slug = (app_slug || title)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // 1. Process VFS bundle compilation if multi-file tree provided
    let finalHtmlContent = html_content;
    let effectiveSandboxType = sandbox_type;

    if (files && typeof files === 'object') {
      const compiled = compileVfsBundle(files as VfsFileMap);
      if (compiled) {
        finalHtmlContent = compiled;
        effectiveSandboxType = 'html_bundle';
      }
    }

    // 2. Perform automated health audit if external iframe URL
    let healthResult = null;
    if (effectiveSandboxType === 'iframe_url' && sandbox_url) {
      healthResult = await performSandboxHealthCheck(sandbox_url);
    }

    const supabase = getAdminSupabaseClient();

    // Determine Owner ID & Username
    let ownerId = auth.userId;
    let ownerUsername = auth.username || 'admin';

    if (ownerId && !auth.username) {
      const { data: profile } = await supabase.from('profiles').select('username').eq('id', ownerId).single();
      if (profile?.username) ownerUsername = profile.username;
    } else if (!ownerId) {
      const { data: adminProfiles } = await supabase.from('profiles').select('id, username').eq('role', 'admin').limit(1);
      if (adminProfiles && adminProfiles.length > 0) {
        ownerId = adminProfiles[0].id;
        ownerUsername = adminProfiles[0].username;
      } else {
        const { data: anyUser } = await supabase.from('profiles').select('id, username').limit(1).single();
        if (anyUser) {
          ownerId = anyUser.id;
          ownerUsername = anyUser.username;
        } else {
          return NextResponse.json({ error: 'No owner profile available in database.' }, { status: 500 });
        }
      }
    }

    const shippedVia = auth.isDeveloperKey ? 'developer_sdk' : 'admin_api';

    const newAppPayload = {
      app_slug: slug,
      owner_id: ownerId,
      owner_username: ownerUsername,
      title: title.trim(),
      description: description.trim(),
      category,
      sandbox_type: effectiveSandboxType,
      sandbox_url: sandbox_url.trim(),
      html_content: finalHtmlContent.trim(),
      cover_image_url: cover_image_url.trim(),
      is_featured: Boolean(is_featured),
      visibility,
      tags: Array.isArray(tags) ? tags : [tags],
      shipped_via: shippedVia,
    };

    // Upsert App Record
    const { data: shippedApp, error: insertError } = await supabase
      .from('apps')
      .upsert(newAppPayload, { onConflict: 'owner_username,app_slug' })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: `Database error: ${insertError.message}` }, { status: 500 });
    }

    // 3. Record Immutable Deployment Log & Revision Pass
    const host = req.headers.get('host') || 'localhost:3000';
    const protocol = req.headers.get('x-forwarded-proto') || 'http';
    const inlineUrl = `${protocol}://${host}/v/${shippedApp.app_slug}${target === 'preview' ? `?preview=true` : ''}`;

    const { data: deploymentRecord } = await supabase
      .from('app_deployments')
      .insert({
        app_id: shippedApp.id,
        owner_id: ownerId,
        deployment_url: inlineUrl,
        status: healthResult && !healthResult.ok ? 'failed' : 'live',
        build_logs: JSON.stringify({
          target,
          sandbox_type: effectiveSandboxType,
          vfs_inlined: Boolean(files),
          health: healthResult,
          shipped_at: new Date().toISOString()
        })
      })
      .select()
      .single();

    // Record Pass Snapshot
    try {
      await supabase.from('app_passes').insert({
        app_id: shippedApp.id,
        pass_number: (shippedApp.passes_count || 0) + 1,
        pass_title: `Programmatic Ship (Target: ${target})`,
        buildspec: {
          title: shippedApp.title,
          category: shippedApp.category,
          target,
          health: healthResult
        },
        source_files: files || { 'index.html': finalHtmlContent }
      });
    } catch (e) {}

    // Audit Event Log
    try {
      await supabase.from('user_activity_logs').insert({
        user_id: ownerId,
        username: ownerUsername,
        event_type: 'created',
        app_id: shippedApp.id,
        app_slug: shippedApp.app_slug,
        title: shippedApp.title,
        detail: `Programmatically shipped app via API (${effectiveSandboxType})`
      });
    } catch (e) {}

    return NextResponse.json({
      success: true,
      message: `App successfully shipped to ${target}!`,
      app: shippedApp,
      deployment: deploymentRecord,
      health: healthResult,
      inline_url: inlineUrl
    }, { status: 201 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * GET /api/admin/ship
 */
export async function GET(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const offset = Math.max(0, parseInt(searchParams.get('offset') || '0'));
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const featured = searchParams.get('featured');

    const supabase = getAdminSupabaseClient();
    let query = supabase.from('apps').select('*', { count: 'exact' });

    if (category) query = query.eq('category', category);
    if (featured === 'true') query = query.eq('is_featured', true);
    if (search) query = query.ilike('title', `%${search}%`);

    query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);

    const { data: apps, count, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      total: count || 0,
      limit,
      offset,
      apps: apps || []
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/ship
 */
export async function PATCH(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, app_slug, ...updates } = body;

    if (!id && !app_slug) {
      return NextResponse.json({ error: 'Must provide either "id" or "app_slug" to update app.' }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();
    let query = supabase.from('apps').update(updates);

    if (id) {
      query = query.eq('id', id);
    } else {
      query = query.eq('app_slug', app_slug);
    }

    const { data: updatedApp, error } = await query.select().single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Shipped app updated successfully.',
      app: updatedApp
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/ship
 */
export async function DELETE(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const app_slug = searchParams.get('app_slug');

    if (!id && !app_slug) {
      return NextResponse.json({ error: 'Must provide query parameter "id" or "app_slug" to delete.' }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();
    let query = supabase.from('apps').delete();

    if (id) {
      query = query.eq('id', id);
    } else {
      query = query.eq('app_slug', app_slug);
    }

    const { error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'App deleted successfully.'
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
