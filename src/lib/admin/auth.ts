import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createClient as createServerClient } from '@/lib/supabase/server';
import crypto from 'crypto';

export interface AdminAuthResult {
  authorized: boolean;
  userId?: string;
  username?: string;
  authMethod?: 'admin_api_key' | 'developer_api_key' | 'session';
  isDeveloperKey?: boolean;
  error?: string;
}

/**
 * Service Role Supabase Client for Admin / Shipping Operations
 */
export function getAdminSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error('Supabase URL or Service Role Key missing in environment.');
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false }
  });
}

/**
 * Authenticate incoming HTTP shipping request via:
 * 1. Admin API Key (`ADMIN_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY`)
 * 2. User Developer API Key (`x-developer-api-key` or `x-admin-api-key`)
 * 3. Admin User Session JWT
 */
export async function authenticateAdminRequest(req: NextRequest): Promise<AdminAuthResult> {
  const apiKeyHeader = req.headers.get('x-admin-api-key') || req.headers.get('x-developer-api-key') || req.headers.get('authorization')?.replace('Bearer ', '');
  const validAdminApiKey = process.env.ADMIN_API_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  // 1. Admin Secret API Key Header Authentication
  if (apiKeyHeader && validAdminApiKey && apiKeyHeader === validAdminApiKey) {
    return { authorized: true, authMethod: 'admin_api_key' };
  }

  // 2. User Developer API Key Authentication (e.g. galx_dev_...)
  if (apiKeyHeader && apiKeyHeader.startsWith('galx_dev_')) {
    try {
      const supabaseAdmin = getAdminSupabaseClient();
      const keyHash = crypto.createHash('sha256').update(apiKeyHeader).digest('hex');

      const { data: devKey, error: keyError } = await supabaseAdmin
        .from('developer_api_keys')
        .select('id, user_id, last_used_at')
        .eq('key_hash', keyHash)
        .single();

      if (!keyError && devKey) {
        // Asynchronously update last used timestamp
        supabaseAdmin.from('developer_api_keys').update({ last_used_at: new Date().toISOString() }).eq('id', devKey.id);

        // Fetch User Handle
        const { data: profile } = await supabaseAdmin.from('profiles').select('username').eq('id', devKey.user_id).single();

        return {
          authorized: true,
          userId: devKey.user_id,
          username: profile?.username || 'developer',
          authMethod: 'developer_api_key',
          isDeveloperKey: true,
        };
      }
    } catch (e) {}
  }

  // 3. Authenticated Session Authentication
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { authorized: false, error: 'Unauthorized: Valid Session, Admin API Key, or Developer API Key required.' };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, username')
      .eq('id', user.id)
      .single();

    const isAdmin = profile?.role === 'admin' || user.user_metadata?.role === 'admin';
    if (!isAdmin) {
      return { authorized: false, error: 'Forbidden: Admin privileges required for UI shipping. Developers must ship via SDK or Developer API Key.' };
    }

    return { 
      authorized: true, 
      userId: user.id, 
      username: profile?.username || 'admin', 
      authMethod: 'session' 
    };
  } catch (err: any) {
    return { authorized: false, error: err.message || 'Authentication error' };
  }
}
