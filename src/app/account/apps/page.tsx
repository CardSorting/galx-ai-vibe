'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';
import { Package, Upload, Search, Plus, Compass } from 'lucide-react';

export default function AccountAppsPage() {
  const { user: authUser, profile: authProfile } = useAuth();
  const supabase = createClient();

  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const isAdmin = authProfile?.role === 'admin' || authUser?.user_metadata?.role === 'admin';

  const refreshData = async () => {
    if (!authUser) return;
    setLoading(true);

    const { data } = await supabase
      .from('apps')
      .select('*')
      .eq('owner_id', authUser.id)
      .order('created_at', { ascending: false });

    if (data) setApps(data);
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, [authUser]);

  const filteredApps = apps.filter((app) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      app.title.toLowerCase().includes(q) ||
      app.app_slug.toLowerCase().includes(q) ||
      (app.category && app.category.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" />
            <span>Shipped Experiments Manager</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage your shipped web applications and sandbox experiments.
          </p>
        </div>

        {isAdmin && (
          <Link
            href="/admin/ship"
            className="px-5 py-2.5 bg-amber-500 text-slate-950 font-black rounded-xl text-xs hover:brightness-110 transition-all flex items-center gap-2 shadow-lg"
          >
            <Upload className="w-4 h-4" />
            <span>Ship New Experiment</span>
          </Link>
        )}
      </div>

      {/* Filter Control Bar */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between gap-4 backdrop-blur-xl">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter apps by title or category..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-all"
          />
        </div>

        <span className="text-xs font-mono text-slate-400">
          Showing {filteredApps.length} of {apps.length} apps
        </span>
      </div>

      {/* Apps Display */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading apps...</div>
      ) : filteredApps.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-12 text-center space-y-4">
          <Package className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">No shipped experiments found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {isAdmin ? 'Use the Admin Ship Portal to launch your first sandbox experiment.' : 'Explore curated community sandboxes.'}
          </p>
          {isAdmin ? (
            <Link
              href="/admin/ship"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:brightness-110 transition-all shadow-md"
            >
              <Upload className="w-4 h-4" />
              <span>Go to Admin Ship Portal</span>
            </Link>
          ) : (
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-800 border border-slate-700 text-slate-200 font-bold rounded-xl text-xs hover:bg-slate-700 transition-all"
            >
              <Compass className="w-4 h-4" />
              <span>Explore Experiments</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredApps.map((app) => (
            <UserAppCard
              key={app.id}
              app={{
                appId: app.id,
                appSlug: app.app_slug,
                ownerUsername: authProfile?.username || 'admin',
                ownerDisplayName: authProfile?.display_name || 'Admin Curator',
                ownerAvatarUrl: authProfile?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
                title: app.title,
                description: app.description || '',
                visibility: app.visibility,
                category: app.category,
                coverImageUrl: app.cover_image_url,
                starsCount: app.stars_count,
                forksCount: app.forks_count,
                currentPassId: app.current_pass_id || 1,
                passesCount: app.passes_count || 1,
                createdAt: new Date(app.created_at || Date.now()).getTime(),
                updatedAt: new Date(app.updated_at || Date.now()).getTime(),
                tags: app.tags || ['Experiment']
              }}
              onAppUpdated={refreshData}
            />
          ))}
        </div>
      )}
    </div>
  );
}
