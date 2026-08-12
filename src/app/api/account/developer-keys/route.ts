import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { getAdminSupabaseClient } from '@/lib/admin/auth';
import crypto from 'crypto';

/**
 * GET /api/account/developer-keys
 * List active developer keys for the logged in user
 */
export async function GET() {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: keys, error } = await supabase
      .from('developer_api_keys')
      .select('id, key_name, key_prefix, created_at, last_used_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      keys: keys || []
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * POST /api/account/developer-keys
 * Generate a new developer API key (galx_dev_...)
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const keyName = (body.key_name || 'Default Developer Key').trim();

    // Generate random secure key: galx_dev_<32_random_bytes_hex>
    const randomHex = crypto.randomBytes(24).toString('hex');
    const fullApiKey = `galx_dev_${randomHex}`;
    const keyPrefix = fullApiKey.substring(0, 14);
    const keyHash = crypto.createHash('sha256').update(fullApiKey).digest('hex');

    const adminSupabase = getAdminSupabaseClient();
    const { data: createdKey, error: insertError } = await adminSupabase
      .from('developer_api_keys')
      .insert({
        user_id: user.id,
        key_name: keyName,
        key_hash: keyHash,
        key_prefix: keyPrefix
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Return the full secret API key ONLY ONCE during generation
    return NextResponse.json({
      success: true,
      message: 'Developer API key generated successfully! Save it securely.',
      api_key: fullApiKey,
      key_info: {
        id: createdKey.id,
        key_name: createdKey.key_name,
        key_prefix: createdKey.key_prefix,
        created_at: createdKey.created_at
      }
    }, { status: 201 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * DELETE /api/account/developer-keys
 * Revoke/delete a developer API key
 */
export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const keyId = searchParams.get('id');

    if (!keyId) {
      return NextResponse.json({ error: 'Query parameter "id" required.' }, { status: 400 });
    }

    const { error } = await supabase
      .from('developer_api_keys')
      .delete()
      .eq('id', keyId)
      .eq('user_id', user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Developer API key revoked successfully.'
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
