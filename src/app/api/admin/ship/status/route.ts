import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminRequest, getAdminSupabaseClient } from '@/lib/admin/auth';
import { performSandboxHealthCheck } from '@/lib/admin/health-check';

export async function GET(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const appId = searchParams.get('app_id');
    const appSlug = searchParams.get('app_slug');
    const checkHealth = searchParams.get('check_health') === 'true';

    if (!appId && !appSlug) {
      return NextResponse.json({ error: 'Must provide query parameter "app_id" or "app_slug".' }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();
    let appQuery = supabase.from('apps').select('*');
    if (appId) appQuery = appQuery.eq('id', appId);
    else appQuery = appQuery.eq('app_slug', appSlug);

    const { data: app, error } = await appQuery.single();

    if (error || !app) {
      return NextResponse.json({ error: 'App not found.' }, { status: 404 });
    }

    // Fetch passes and deployments
    const [{ data: deployments }, { data: passes }] = await Promise.all([
      supabase.from('app_deployments').select('*').eq('app_id', app.id).order('deployed_at', { ascending: false }).limit(5),
      supabase.from('app_passes').select('id, pass_number, pass_title, created_at').eq('app_id', app.id).order('pass_number', { ascending: false }).limit(5)
    ]);

    // Perform live health audit if requested or if sandbox_type is iframe_url
    let liveHealth = null;
    if (checkHealth && app.sandbox_url && app.sandbox_type === 'iframe_url') {
      liveHealth = await performSandboxHealthCheck(app.sandbox_url);
    }

    // Calculate HTML Content Size
    const contentSizeBytes = app.html_content ? Buffer.byteLength(app.html_content, 'utf8') : 0;

    return NextResponse.json({
      success: true,
      app: {
        id: app.id,
        app_slug: app.app_slug,
        title: app.title,
        category: app.category,
        sandbox_type: app.sandbox_type,
        sandbox_url: app.sandbox_url,
        is_featured: app.is_featured,
        visibility: app.visibility,
        stars_count: app.stars_count,
        views_count: app.views_count,
        passes_count: app.passes_count,
        html_size_bytes: contentSizeBytes,
        created_at: app.created_at,
        updated_at: app.updated_at,
      },
      latest_deployments: deployments || [],
      recent_passes: passes || [],
      health_audit: liveHealth
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
