import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { getAdminSupabaseClient } from '@/lib/admin/auth';
import crypto from 'crypto';

/**
 * GET /api/account/developer-webhooks
 * List registered webhooks for the logged in developer
 */
export async function GET() {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: webhooks, error } = await supabase
      .from('developer_webhooks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      webhooks: webhooks || []
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * POST /api/account/developer-webhooks
 * Register a new developer webhook URL
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { target_url, event_types = ['app.shipped', 'app.failed'] } = body;

    if (!target_url || !target_url.startsWith('http')) {
      return NextResponse.json({ error: 'Field "target_url" must be a valid HTTP/HTTPS URL.' }, { status: 400 });
    }

    // Generate random secret signing token
    const secretToken = `whsec_${crypto.randomBytes(20).toString('hex')}`;

    const adminSupabase = getAdminSupabaseClient();
    const { data: createdWebhook, error: insertError } = await adminSupabase
      .from('developer_webhooks')
      .insert({
        user_id: user.id,
        target_url: target_url.trim(),
        secret_token: secretToken,
        event_types: Array.isArray(event_types) ? event_types : [event_types],
        is_active: true
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Developer webhook registered successfully!',
      webhook: createdWebhook
    }, { status: 201 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * DELETE /api/account/developer-webhooks
 * Revoke/delete a developer webhook
 */
export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const webhookId = searchParams.get('id');

    if (!webhookId) {
      return NextResponse.json({ error: 'Query parameter "id" required.' }, { status: 400 });
    }

    const { error } = await supabase
      .from('developer_webhooks')
      .delete()
      .eq('id', webhookId)
      .eq('user_id', user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Developer webhook deleted successfully.'
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
