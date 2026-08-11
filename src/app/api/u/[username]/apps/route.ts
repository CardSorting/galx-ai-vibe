import { NextResponse } from 'next/server';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { userOwnershipService } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const resolvedParams = await params;
  const username = LumiUrlSchema.normalizeUsername(resolvedParams.username);

  // 1. Check if Supabase backend is active
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: profile, error: profileErr } = await (supabase as any)
        .from('profiles')
        .select('*')
        .eq('username', username)
        .maybeSingle();

      if (!profileErr && profile) {
        const { data: apps } = await (supabase as any)
          .from('apps')
          .select('*')
          .eq('owner_username', username)
          .in('visibility', ['public', 'unlisted'])
          .order('created_at', { ascending: false });

        return NextResponse.json({
          status: 'success',
          user: {
            id: profile.id,
            username: profile.username,
            displayName: profile.display_name,
            avatarUrl: profile.avatar_url,
            bio: profile.bio,
            website: profile.website,
            github: profile.github,
            badges: profile.badges,
          },
          totalApps: apps?.length || 0,
          apps: apps || [],
          source: 'supabase',
          timestamp: Date.now(),
        });
      }
    } catch (err) {
      console.warn('Supabase fetch failed in user apps API route, falling back to local service:', err);
    }
  }

  // 2. Fallback to local memory / storage service
  const profile = userOwnershipService.getUser(username);
  if (!profile) {
    return NextResponse.json(
      { error: `User '@${username}' not found` },
      { status: 404 }
    );
  }

  const apps = userOwnershipService.getAppsByOwner(username);

  return NextResponse.json({
    status: 'success',
    user: profile,
    totalApps: apps.length,
    apps,
    source: 'local',
    timestamp: Date.now(),
  });
}
