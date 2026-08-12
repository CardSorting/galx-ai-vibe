import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminRequest, getAdminSupabaseClient } from '@/lib/admin/auth';

/**
 * GET /api/admin/ship/deployments
 * Query deployment logs and revision pass history for an app
 */
export async function GET(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error || 'Unauthorized: Admin privileges required.' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const appId = searchParams.get('app_id');
    const appSlug = searchParams.get('app_slug');

    if (!appId && !appSlug) {
      return NextResponse.json({ error: 'Must provide query parameter "app_id" or "app_slug".' }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();

    // Resolve App ID
    let targetAppId = appId;
    if (!targetAppId && appSlug) {
      const { data: app } = await supabase.from('apps').select('id').eq('app_slug', appSlug).single();
      if (app) targetAppId = app.id;
    }

    if (!targetAppId) {
      return NextResponse.json({ error: 'App not found.' }, { status: 404 });
    }

    const [{ data: deployments }, { data: passes }] = await Promise.all([
      supabase.from('app_deployments').select('*').eq('app_id', targetAppId).order('deployed_at', { ascending: false }),
      supabase.from('app_passes').select('id, pass_number, pass_title, buildspec, created_at').eq('app_id', targetAppId).order('pass_number', { ascending: false })
    ]);

    return NextResponse.json({
      success: true,
      app_id: targetAppId,
      deployments: deployments || [],
      passes: passes || []
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
