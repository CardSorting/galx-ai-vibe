'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { userOwnershipService, UserProfile, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserProfileHeader } from '@/components/Vibecoding/UserProfileHeader';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';
import Link from 'next/link';

export default function UserProfilePage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || 'alex_dev';
  const username = LumiUrlSchema.normalizeUsername(rawUsername);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [apps, setApps] = useState<AppOwnership[]>([]);
  const [activeTab, setActiveTab] = useState<'apps' | 'stars' | 'forks'>('apps');

  useEffect(() => {
    async function loadProfileData() {
      const u = await userOwnershipService.fetchUserProfileFromSupabase(username);
      if (u) {
        setProfile(u);
        const allRemoteApps = await userOwnershipService.fetchAppsFromSupabase();
        const userApps = allRemoteApps.filter((a) => a.ownerUsername === u.username);
        setApps(userApps.length > 0 ? userApps : userOwnershipService.getAppsByOwner(u.username));
      }
    }
    loadProfileData();
  }, [username]);

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#08090C] text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full border-2 border-amber-500/30 flex items-center justify-center text-2xl mb-4 bg-amber-500/10">
          👤
        </div>
        <h1 className="text-2xl font-bold text-slate-200 mb-2">User @{username} Not Found</h1>
        <p className="text-slate-400 text-sm max-w-md mb-6">
          The requested user account handle does not exist or has been renamed.
        </p>
        <Link
          href="/u/alex_dev"
          className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/20"
        >
          View Demo Profile @alex_dev
        </Link>
      </div>
    );
  }

  const filteredApps = apps.filter((app) => {
    if (activeTab === 'forks') return !!app.forkedFrom;
    if (activeTab === 'stars') return app.starsCount > 100;
    return true;
  });

  const breadcrumbJsonLd = LumiUrlSchema.getBreadcrumbJsonLd(profile.username);

  return (
    <div className="min-h-screen bg-[#08090C] text-slate-100 p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      {/* SEO JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Profile Summary Header */}
      <UserProfileHeader profile={profile} activeTab={activeTab} onTabChange={setActiveTab} />

      {/* User Apps Showcase Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <span>🚀</span>
            <span>
              {activeTab === 'apps' && `Applications by @${profile.username}`}
              {activeTab === 'stars' && `Top Starred Apps`}
              {activeTab === 'forks' && `Remixed & Forked Apps`}
            </span>
          </h2>
          <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
            {filteredApps.length} {filteredApps.length === 1 ? 'project' : 'projects'}
          </span>
        </div>

        {filteredApps.length === 0 ? (
          <div className="bg-[#0f121c]/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
            <div className="text-3xl">✨</div>
            <h3 className="text-base font-bold text-slate-300">No apps in this category yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              @{profile.username} hasn't published any {activeTab} yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApps.map((app) => (
              <UserAppCard key={`${app.ownerUsername}/${app.appSlug}`} app={app} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
