import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminRequest, getAdminSupabaseClient } from '@/lib/admin/auth';

/**
 * POST /api/admin/ship/rollback
 * Revert a shipped app to any previous pass snapshot number
 */
export async function POST(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error || 'Unauthorized: Admin privileges required.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { app_id, app_slug, pass_number } = body;

    if ((!app_id && !app_slug) || !pass_number) {
      return NextResponse.json({ error: 'Must provide ("app_id" OR "app_slug") and target "pass_number".' }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();

    // 1. Locate Target App
    let appQuery = supabase.from('apps').select('*');
    if (app_id) appQuery = appQuery.eq('id', app_id);
    else appQuery = appQuery.eq('app_slug', app_slug);

    const { data: targetApp, error: appError } = await appQuery.single();
    if (appError || !targetApp) {
      return NextResponse.json({ error: 'App not found.' }, { status: 404 });
    }

    // 2. Fetch Historical Pass Snapshot
    const { data: passSnapshot, error: passError } = await supabase
      .from('app_passes')
      .select('*')
      .eq('app_id', targetApp.id)
      .eq('pass_number', pass_number)
      .single();

    if (passError || !passSnapshot) {
      return NextResponse.json({ error: `Pass number ${pass_number} not found for this app.` }, { status: 404 });
    }

    // 3. Revert App Record using Pass Snapshot Source Files & Buildspec
    const sourceFiles = passSnapshot.source_files || {};
    const htmlContent = sourceFiles['index.html'] || targetApp.html_content;

    const { data: updatedApp, error: updateError } = await supabase
      .from('apps')
      .update({
        html_content: htmlContent,
        updated_at: new Date().toISOString(),
      })
      .eq('id', targetApp.id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    // 4. Log Rollback Deployment Log
    try {
      await supabase.from('app_deployments').insert({
        app_id: targetApp.id,
        owner_id: targetApp.owner_id,
        deployment_url: `/v/${targetApp.app_slug}`,
        status: 'live',
        build_logs: JSON.stringify({
          event: 'rollback',
          reverted_to_pass: pass_number,
          rolled_back_at: new Date().toISOString()
        })
      });
    } catch (e) {}

    return NextResponse.json({
      success: true,
      message: `App successfully rolled back to pass #${pass_number}.`,
      app: updatedApp,
      pass: passSnapshot
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
