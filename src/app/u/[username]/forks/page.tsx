'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { userOwnershipService, UserProfile, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserProfileHeader } from '@/components/Vibecoding/UserProfileHeader';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';
import Link from 'next/link';

export default function UserProfileForksPage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || 'alex_dev';
  const username = LumiUrlSchema.normalizeUsername(rawUsername);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [forkedApps, setForkedApps] = useState<AppOwnership[]>([]);

  useEffect(() => {
    async function loadProfileData() {
      const u = await userOwnershipService.fetchUserProfileFromSupabase(username);
      if (u) {
        setProfile(u);
        const allRemoteApps = await userOwnershipService.fetchAppsFromSupabase();
        const userApps = allRemoteApps.filter((a) => a.ownerUsername === u.username);
        setForkedApps(userApps.filter((a) => !!a.forkedFrom));
      }
    }
    loadProfileData();
  }, [username]);

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#08090C] text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-slate-200 mb-2">User @{username} Not Found</h1>
        <Link href="/explore" className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all">
          Explore Community Apps
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090C] text-slate-100 p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      <UserProfileHeader profile={profile} activeTab="forks" />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <span>🍴</span>
            <span>Remixes & Forked Lineages</span>
          </h2>
          <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
            {forkedApps.length} remixes
          </span>
        </div>

        {forkedApps.length === 0 ? (
          <div className="bg-[#0f121c]/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
            <div className="text-3xl">🔀</div>
            <h3 className="text-base font-bold text-slate-300">No remixed projects yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              @{profile.username} hasn't remixed or forked any community projects yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forkedApps.map((app) => (
              <UserAppCard key={`${app.ownerUsername}/${app.appSlug}`} app={app} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
