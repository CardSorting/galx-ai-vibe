'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { userOwnershipService, UserProfile, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserProfileHeader } from '@/components/Vibecoding/UserProfileHeader';
import { UserActivityFeed } from '@/components/Vibecoding/UserActivityFeed';
import Link from 'next/link';

export default function UserProfileActivityPage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || 'alex_dev';
  const username = LumiUrlSchema.normalizeUsername(rawUsername);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [apps, setApps] = useState<AppOwnership[]>([]);

  useEffect(() => {
    async function loadProfileData() {
      const u = await userOwnershipService.fetchUserProfileFromSupabase(username);
      if (u) {
        setProfile(u);
        const allRemoteApps = await userOwnershipService.fetchAppsFromSupabase();
        const userApps = allRemoteApps.filter((a) => a.ownerUsername === u.username);
        setApps(userApps);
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
      <UserProfileHeader profile={profile} activeTab="activity" />

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <span>⚡</span>
          <span>Public Activity & Synthesis Log</span>
        </h2>

        <div className="bg-[#0f121c]/80 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <UserActivityFeed profile={profile} apps={apps} />
        </div>
      </div>
    </div>
  );
}
