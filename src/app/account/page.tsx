'use client';

import React, { useState, useEffect } from 'react';
import { userOwnershipService, UserProfile, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import { User, Package, ShieldCheck, ArrowRight, Sparkles, Plus, Eye, Star, GitFork } from 'lucide-react';

import { SubscriptionUsageHUD } from '@/components/Vibecoding/SubscriptionUsageHUD';

export default function AccountOverviewPage() {
  const { user: authUser, profile: authProfile, isLoading } = useAuth();

  const [apps, setApps] = useState<AppOwnership[]>([]);
  const [fetching, setFetching] = useState(true);

  const refreshData = async () => {
    setFetching(true);
    const remoteApps = await userOwnershipService.fetchAppsFromSupabase();
    if (authProfile) {
      const userApps = remoteApps.filter((a) => a.ownerUsername === authProfile.username);
      setApps(userApps);
    } else {
      setApps([]);
    }
    setFetching(false);
  };

  useEffect(() => {
    refreshData();
  }, [authProfile, authUser]);

  const displayName = authProfile?.display_name || authUser?.user_metadata?.full_name || authUser?.email?.split('@')[0] || 'Vibecoder';
  const username = authProfile?.username || authUser?.user_metadata?.username || authUser?.email?.split('@')[0] || 'user';
  const avatarUrl = authProfile?.avatar_url || authUser?.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80';
  const bio = authProfile?.bio || 'Full-stack AI Vibecoder creating applications on GALX-AI.';

  if (!authUser && !isLoading) {
    return (
      <div className="bg-[#0f121c]/80 border border-slate-800 rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto my-12 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center text-2xl mx-auto">
          🔒
        </div>
        <h2 className="text-xl font-bold text-slate-100">Authentication Required</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Sign in or create a GALX-AI account to access your account dashboard, manage owned apps, and configure profile settings.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href={LumiUrlSchema.getLoginUrl('/account')}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all"
          >
            Sign In
          </Link>
          <Link
            href={LumiUrlSchema.getSignupUrl('/account')}
            className="px-5 py-2.5 bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-800 transition-all"
          >
            Create Free Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Banner / Authenticated User Header */}
      <div className="bg-[#0d1017]/90 border border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-500/40 shadow-lg shadow-amber-500/10"
          />
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <span>{displayName}</span>
              <span className="text-xs font-mono font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                @{username}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl line-clamp-1">{bio}</p>
          </div>
        </div>

        {/* View Profile Link */}
        <Link
          href={LumiUrlSchema.getUserProfileUrl(username)}
          className="px-3.5 py-2 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl text-xs font-bold text-slate-200 hover:text-amber-400 transition-all"
        >
          View Live Profile ↗
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#0f121c]/80 border border-slate-800/80 rounded-2xl p-4 text-center space-y-1">
          <div className="flex items-center justify-center text-amber-400 mb-1">
            <Package className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">{apps.length}</div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Owned Apps</div>
        </div>

        <div className="bg-[#0f121c]/80 border border-slate-800/80 rounded-2xl p-4 text-center space-y-1">
          <div className="flex items-center justify-center text-amber-400 mb-1">
            <Star className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">
            {apps.reduce((acc, a) => acc + (a.starsCount || 0), 0)}
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Stars</div>
        </div>

        <div className="bg-[#0f121c]/80 border border-slate-800/80 rounded-2xl p-4 text-center space-y-1">
          <div className="flex items-center justify-center text-sky-400 mb-1">
            <GitFork className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">
            {apps.reduce((acc, a) => acc + (a.forksCount || 0), 0)}
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Remixes</div>
        </div>

        <div className="bg-[#0f121c]/80 border border-slate-800/80 rounded-2xl p-4 text-center space-y-1">
          <div className="flex items-center justify-center text-emerald-400 mb-1">
            <Eye className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">
            {apps.reduce((acc, a) => acc + (a.viewsCount || 0), 0)}
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">App Views</div>
        </div>
      </div>

      {/* Live Subscription Usage & Entitlements Meter */}
      <SubscriptionUsageHUD />

      {/* Account Feature Hub Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Profile Settings */}
        <Link
          href={LumiUrlSchema.getAccountProfileUrl()}
          className="group bg-[#0f121c]/80 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-6 space-y-3 transition-all hover:shadow-xl hover:shadow-amber-500/5"
        >
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 w-fit group-hover:scale-105 transition-transform">
            <User className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center justify-between">
            <span>Profile & Bio</span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Update your handle, avatar URL, bio, custom links, and verified creator badges.
          </p>
        </Link>

        {/* Card 2: My Apps */}
        <Link
          href={LumiUrlSchema.getAccountAppsUrl()}
          className="group bg-[#0f121c]/80 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-6 space-y-3 transition-all hover:shadow-xl hover:shadow-amber-500/5"
        >
          <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-xl text-sky-400 w-fit group-hover:scale-105 transition-transform">
            <Package className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center justify-between">
            <span>My Apps & Studio</span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Create new apps, manage public/private visibility permissions, and transfer app ownership.
          </p>
        </Link>

        {/* Card 3: Security */}
        <Link
          href={LumiUrlSchema.getAccountSecurityUrl()}
          className="group bg-[#0f121c]/80 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-6 space-y-3 transition-all hover:shadow-xl hover:shadow-amber-500/5"
        >
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 w-fit group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center justify-between">
            <span>Security & Auth</span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Change password, inspect connected OAuth identity providers, and review active sessions.
          </p>
        </Link>
      </div>

      {/* Recent Owned Apps Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>🚀</span> Recent Owned Apps ({apps.length})
          </h3>
          <Link
            href={LumiUrlSchema.getAccountAppsUrl()}
            className="text-xs text-amber-400 hover:underline font-semibold flex items-center gap-1"
          >
            <span>Manage All Apps</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {apps.length === 0 ? (
          <div className="bg-[#0f121c]/60 border border-slate-800/80 rounded-2xl p-10 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
            <h4 className="text-base font-bold text-slate-300">No applications created yet</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Synthesize your first owned app to publish it to your profile catalog!
            </p>
            <Link
              href={LumiUrlSchema.getAccountAppsUrl()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Create App Now</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {apps.slice(0, 4).map((app) => (
              <UserAppCard key={`${app.ownerUsername}/${app.appSlug}`} app={app} onAppUpdated={refreshData} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
