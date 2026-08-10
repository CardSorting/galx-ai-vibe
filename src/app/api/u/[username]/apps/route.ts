import { NextResponse } from 'next/server';
import { userOwnershipService } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const resolvedParams = await params;
  const username = LumiUrlSchema.normalizeUsername(resolvedParams.username);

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
    timestamp: Date.now(),
  });
}
