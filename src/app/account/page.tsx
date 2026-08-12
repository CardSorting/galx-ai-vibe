'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import { 
  User, 
  Package, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Plus, 
  Eye, 
  Star, 
  Bookmark, 
  Upload, 
  Compass
} from 'lucide-react';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';

export default function AccountOverviewPage() {
  const { user: authUser, profile: authProfile, isLoading } = useAuth();
  const supabase = createClient();

  const [apps, setApps] = useState<any[]>([]);
  const [bookmarksCount, setBookmarksCount] = useState(0);
  const [fetching, setFetching] = useState(true);

  const isAdmin = authProfile?.role === 'admin' || authUser?.user_metadata?.role === 'admin';

  const refreshData = async () => {
    if (!authUser) {
      setFetching(false);
      return;
    }
    setFetching(true);

    const [{ data: userApps }, { count: bCount }] = await Promise.all([
      supabase.from('apps').select('*').eq('owner_id', authUser.id).order('created_at', { ascending: false }),
      supabase.from('app_bookmarks').select('*', { count: 'exact', head: true }).eq('user_id', authUser.id)
    ]);

    if (userApps) setApps(userApps);
    if (bCount !== null) setBookmarksCount(bCount);
    setFetching(false);
  };

  useEffect(() => {
    refreshData();
  }, [authProfile, authUser]);

  const displayName = authProfile?.display_name || authUser?.user_metadata?.full_name || authUser?.email?.split('@')[0] || 'User';
  const username = authProfile?.username || authUser?.user_metadata?.username || authUser?.email?.split('@')[0] || 'user';
  const avatarUrl = authProfile?.avatar_url || authUser?.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80';

  if (!authUser && !isLoading) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto my-12 backdrop-blur-xl">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xl mx-auto font-bold">
          🔒
        </div>
        <h2 className="text-xl font-black text-slate-100">Authentication Required</h2>
        <p className="text-xs text-slate-400">
          Sign in to access your saved bookmarks, favorited experiments, and curator dashboard.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/login"
            className="px-6 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:brightness-110 transition-all shadow-md"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-6 py-2.5 bg-slate-800 border border-slate-700 text-slate-200 font-bold rounded-xl text-xs hover:bg-slate-700 transition-all"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Profile Header Banner */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 backdrop-blur-xl">
        <div className="flex items-center gap-5">
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-500/40 shadow-lg shadow-amber-500/10"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-100">{displayName}</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                isAdmin
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}>
                {isAdmin ? 'Official Curator' : 'Explorer'}
              </span>
            </div>
            <p className="text-xs font-mono text-amber-400 mt-0.5">@{username}</p>
          </div>
        </div>

        <Link
          href={`/u/${username}`}
          className="px-4 py-2 bg-slate-800 border border-slate-700 hover:border-amber-500/40 rounded-xl text-xs font-bold text-slate-200 hover:text-amber-400 transition-all"
        >
          View Public Profile ↗
        </Link>
      </div>

      {/* Overview Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 text-center space-y-1 backdrop-blur-xl">
          <Bookmark className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <div className="text-2xl font-black text-slate-100">{bookmarksCount}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bookmarked Apps</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 text-center space-y-1 backdrop-blur-xl">
          <Package className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <div className="text-2xl font-black text-slate-100">{apps.length}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Shipped Apps</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 text-center space-y-1 backdrop-blur-xl">
          <Star className="w-5 h-5 text-rose-400 mx-auto mb-1" />
          <div className="text-2xl font-black text-slate-100">
            {apps.reduce((acc, a) => acc + (a.stars_count || 0), 0)}
          </div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Stars</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 text-center space-y-1 backdrop-blur-xl">
          <Eye className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
          <div className="text-2xl font-black text-slate-100">
            {apps.reduce((acc, a) => acc + (a.views_count || 0), 0)}
          </div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">App Views</div>
        </div>
      </div>

      {/* Account Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/bookmarks"
          className="group bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 rounded-3xl p-6 space-y-3 transition-all backdrop-blur-xl"
        >
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400 w-fit">
            <Bookmark className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center justify-between">
            <span>My Bookmarks Library</span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Access your favorited and bookmarked experiments for instant native inline testing.
          </p>
        </Link>

        {isAdmin ? (
          <Link
            href="/admin/ship"
            className="group bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 rounded-3xl p-6 space-y-3 transition-all backdrop-blur-xl"
          >
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400 w-fit">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center justify-between">
              <span>Admin Ship Portal</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload HTML bundles or register sandbox URLs to dispatch experiments to sandboxes.
            </p>
          </Link>
        ) : (
          <Link
            href="/explore"
            className="group bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 rounded-3xl p-6 space-y-3 transition-all backdrop-blur-xl"
          >
            <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-2xl text-sky-400 w-fit">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center justify-between">
              <span>Explore Showcase</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Browse curated web apps, WebGL shader visualizers, and interactive audio tools.
            </p>
          </Link>
        )}

        <Link
          href="/account/profile"
          className="group bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 rounded-3xl p-6 space-y-3 transition-all backdrop-blur-xl"
        >
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 w-fit">
            <User className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center justify-between">
            <span>Profile & Settings</span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Update your handle, avatar URL, bio, and connected account security settings.
          </p>
        </Link>
      </div>
    </div>
  );
}
