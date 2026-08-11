'use client';

import React, { useState, useEffect } from 'react';
import { userOwnershipService, AppOwnership, UserProfile } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';
import Link from 'next/link';

export default function GalxExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [apps, setApps] = useState<AppOwnership[]>([]);
  const [creators, setCreators] = useState<UserProfile[]>([]);

  const availableTags = ['all', 'Canvas', 'Particles', 'Retro', 'Audio', 'Sequencer', 'WebGL', 'Shaders', 'Starter'];

  useEffect(() => {
    async function loadData() {
      setCreators(userOwnershipService.getAllUsers());
      
      // Attempt Supabase database fetch if available
      const remoteApps = await userOwnershipService.fetchAppsFromSupabase();
      
      const q = searchQuery.toLowerCase().trim();
      const t = selectedTag === 'all' ? '' : selectedTag.toLowerCase().trim();

      const filtered = remoteApps.filter((a) => {
        if (a.visibility !== 'public') return false;
        const matchesQuery =
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.ownerUsername.toLowerCase().includes(q) ||
          a.appSlug.toLowerCase().includes(q);

        const matchesTag = !t || a.tags.some((tag) => tag.toLowerCase() === t);

        return matchesQuery && matchesTag;
      });

      setApps(filtered);
    }
    loadData();
  }, [searchQuery, selectedTag]);

  return (
    <div className="min-h-screen bg-[#08090C] text-slate-100 p-4 sm:p-8 max-w-7xl mx-auto space-y-10">
      {/* Hero Header */}
      <div className="text-center space-y-3 relative py-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
          <span>🚀</span> galx.ai Community Showcase
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-100 tracking-tight">
          Explore <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-sky-400">galx.ai</span> Creations
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl mx-auto leading-relaxed">
          Discover high-performance generative applications, WebGL visualizers, and retroactive canvas engines created by the galx.ai community.
        </p>
      </div>

      {/* Search Bar & Tag Selector */}
      <div className="space-y-4 max-w-3xl mx-auto">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by app title, prompt, owner handle (e.g. @alex_dev)..."
            className="w-full bg-[#0f121c] border border-slate-700 focus:border-amber-500 rounded-2xl px-5 py-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none shadow-2xl transition-colors font-sans"
          />
          <span className="absolute right-4 top-3.5 text-slate-500 text-lg">🔍</span>
        </div>

        {/* Tag Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {availableTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedTag === tag
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {tag === 'all' ? 'All Tags' : `#${tag}`}
            </button>
          ))}
        </div>
      </div>

      {/* Creator Spotlight */}
      <div className="space-y-4 border-t border-slate-800/80 pt-6">
        <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
          <span>👑</span> Top galx.ai Creators
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {creators.map((c) => (
            <Link
              key={c.username}
              href={LumiUrlSchema.getUserProfileUrl(c.username)}
              className="group bg-[#0f121c]/80 hover:bg-[#141826] border border-slate-800 hover:border-amber-500/40 p-4 rounded-2xl flex items-center gap-3 transition-all shadow-lg"
            >
              <img src={c.avatarUrl} alt={c.displayName} className="w-12 h-12 rounded-xl object-cover border border-amber-500/30 group-hover:scale-105 transition-transform" />
              <div>
                <div className="font-bold text-slate-100 text-sm group-hover:text-amber-400 transition-colors">{c.displayName}</div>
                <div className="text-xs font-mono text-amber-400">@{c.username}</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">{c.stats.totalApps} apps • {c.stats.totalStars} stars</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* App Grid */}
      <div className="space-y-4 border-t border-slate-800/80 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <span>🔥</span> Trending Applications ({apps.length})
          </h2>
        </div>

        {apps.length === 0 ? (
          <div className="bg-[#0f121c]/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
            <div className="text-3xl">🔍</div>
            <h3 className="text-base font-bold text-slate-300">No applications matched your search</h3>
            <p className="text-xs text-slate-400">Try adjusting your search query or selecting another tag.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {apps.map((app) => (
              <UserAppCard key={`${app.ownerUsername}/${app.appSlug}`} app={app} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
