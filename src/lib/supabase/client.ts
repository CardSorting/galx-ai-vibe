import { createBrowserClient } from '@supabase/ssr';
import { Database } from './types';

export const isSupabaseConfigured = (): boolean => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';
  return Boolean(
    url &&
    key &&
    url !== 'https://your-supabase-project-ref.supabase.co' &&
    !url.includes('placeholder')
  );
};

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';

  if (!isSupabaseConfigured()) {
    // Return mock-safe client or null check to avoid runtime throws if env vars are missing
    return createBrowserClient<Database>(
      url || 'https://placeholder.supabase.co',
      key || 'placeholder-key'
    );
  }

  return createBrowserClient<Database>(url, key);
}
