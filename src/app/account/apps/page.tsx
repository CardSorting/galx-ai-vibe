'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { userOwnershipService, UserProfile, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';
import { useAuth } from '@/components/auth/AuthProvider';
import { showToast } from '@/components/Vibecoding/ToastHUD';
import {
  Package,
  Plus,
  Sparkles,
  Search,
  CheckCircle2,
  LayoutGrid,
  List,
  Grid2X2,
  ArrowUpDown,
  Filter,
  Eye,
  Star,
  GitFork,
  ExternalLink,
  Copy,
  Globe,
  Lock,
  EyeOff,
} from 'lucide-react';

export default function AccountAppsPage() {
  const { user: authUser, profile: authProfile, isConfigured } = useAuth();
  const currentUsername = authProfile?.username || authUser?.user_metadata?.username || authUser?.email?.split('@')[0] || 'user';

  const [apps, setApps] = useState<AppOwnership[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Array View Mode & Filter State
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'compact'>('grid');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'unlisted' | 'private'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'stars' | 'views' | 'title'>('newest');

  // Create App Form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newVisibility, setNewVisibility] = useState<'public' | 'private' | 'unlisted'>('public');
  const [isCreating, setIsCreating] = useState(false);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  const refreshData = async () => {
    if (!currentUsername) return;
    const remoteApps = await userOwnershipService.fetchAppsFromSupabase();
    const userApps = remoteApps.filter((a) => a.ownerUsername === currentUsername);
    setApps(userApps);
  };

  useEffect(() => {
    refreshData();
  }, [authProfile, authUser, currentUsername]);

  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsCreating(true);
    const created = userOwnershipService.createOwnedApp({
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      visibility: newVisibility,
      ownerUsername: currentUsername,
    });

    if (authUser && isConfigured) {
      await userOwnershipService.syncAppToSupabase(created, authUser.id);
    }

    setIsCreating(false);
    setNewTitle('');
    setNewDesc('');
    setCreateSuccess(`App '${created.title}' created successfully under @${created.ownerUsername}/${created.appSlug}!`);
    await refreshData();
  };

  // Filter & Sort Logic for Array Browser
  const filteredAndSortedApps = apps
    .filter((app) => {
      // Visibility Filter
      if (visibilityFilter !== 'all' && app.visibility !== visibilityFilter) return false;
      // Search Filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        app.title.toLowerCase().includes(q) ||
        app.appSlug.toLowerCase().includes(q) ||
        app.description?.toLowerCase().includes(q) ||
        app.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'oldest') return (a.createdAt || 0) - (b.createdAt || 0);
      if (sortBy === 'stars') return b.starsCount - a.starsCount;
      if (sortBy === 'views') return (b.viewsCount || 0) - (a.viewsCount || 0);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      // Default: newest
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

  // Array Metrics Counts
  const publicCount = apps.filter((a) => a.visibility === 'public').length;
  const unlistedCount = apps.filter((a) => a.visibility === 'unlisted').length;
  const privateCount = apps.filter((a) => a.visibility === 'private').length;

  const copyAppUrl = (ownerUsername: string, appSlug: string) => {
    const url = `${window.location.origin}${LumiUrlSchema.getUserAppUrl(ownerUsername, appSlug)}`;
    navigator.clipboard.writeText(url);
    showToast('Copied Permalinks! 📋', url, 'success');
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Summary Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" />
            <span>Applications Array & Ownership Matrix</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse, filter, sort, and manage your owned application portfolio in high-density matrix views.
          </p>
        </div>

        {/* Array Summary Badges */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800/80 p-1.5 rounded-2xl text-xs font-mono">
          <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 font-bold rounded-xl border border-amber-500/30">
            Total: {apps.length}
          </span>
          <span className="px-2.5 py-1 text-emerald-400 font-semibold">Public: {publicCount}</span>
          <span className="px-2.5 py-1 text-sky-400 font-semibold">Unlisted: {unlistedCount}</span>
          <span className="px-2.5 py-1 text-rose-400 font-semibold">Private: {privateCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column: Create New App Panel */}
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-[#0f121c]/80 border border-amber-500/30 rounded-2xl p-6 space-y-4 shadow-xl shadow-amber-500/5 sticky top-24">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Create Owned App</span>
            </h3>

            {createSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-medium flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{createSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateApp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">App Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Cyberpunk Waveform Synthesizer"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Summary of application features..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Visibility Scope</label>
                <select
                  value={newVisibility}
                  onChange={(e) => setNewVisibility(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none transition-all"
                >
                  <option value="public">Public (Visible to everyone)</option>
                  <option value="unlisted">Unlisted (Accessible via direct link)</option>
                  <option value="private">Private (Visible only to you)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isCreating ? (
                  <span className="animate-pulse">Synthesizing...</span>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Create App</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Applications Array Browser */}
        <div className="lg:col-span-3 space-y-6">
          {/* Array Control Bar (Search, Filter, Sort, Layout Density) */}
          <div className="bg-[#0d1017]/90 border border-slate-800/90 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 backdrop-blur-xl">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter apps by title, slug, tag..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-all"
              />
            </div>

            {/* Visibility Filters & Sort Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Visibility Pills */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                {(['all', 'public', 'unlisted', 'private'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setVisibilityFilter(filter)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                      visibilityFilter === filter
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-xs font-bold text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="newest" className="bg-slate-900">Newest</option>
                  <option value="oldest" className="bg-slate-900">Oldest</option>
                  <option value="stars" className="bg-slate-900">Most Stars</option>
                  <option value="views" className="bg-slate-900">Most Views</option>
                  <option value="title" className="bg-slate-900">Title A-Z</option>
                </select>
              </div>

              {/* View Layout Density Toggles */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setViewMode('grid')}
                  title="Grid Matrix Array"
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'grid' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  title="Data Table Array"
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'list' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('compact')}
                  title="Compact Micro Array"
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'compact' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <Grid2X2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Array Content Display */}
          {filteredAndSortedApps.length === 0 ? (
            <div className="bg-[#0f121c]/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
              <Package className="w-8 h-8 text-slate-600 mx-auto" />
              <h4 className="text-base font-bold text-slate-300">No applications in this array view</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Try adjusting your search filter, visibility selector, or create your first application.
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            /* Mode 1: Grid Matrix Array */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredAndSortedApps.map((app) => (
                <UserAppCard key={`${app.ownerUsername}/${app.appSlug}`} app={app} onAppUpdated={refreshData} />
              ))}
            </div>
          ) : viewMode === 'list' ? (
            /* Mode 2: High Density Data Table Array */
            <div className="bg-[#0f121c]/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-3.5 px-4">App Title & Handle Slug</th>
                      <th className="py-3.5 px-3">Visibility</th>
                      <th className="py-3.5 px-3">Pass ID</th>
                      <th className="py-3.5 px-3">Stars</th>
                      <th className="py-3.5 px-3">Views</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300 font-mono">
                    {filteredAndSortedApps.map((app) => {
                      const canonicalUrl = LumiUrlSchema.getUserAppUrl(app.ownerUsername, app.appSlug);
                      return (
                        <tr key={`${app.ownerUsername}/${app.appSlug}`} className="hover:bg-slate-900/50 transition-colors">
                          <td className="py-3.5 px-4 font-sans">
                            <div className="font-bold text-slate-100 text-sm hover:text-amber-400 transition-colors">
                              <Link href={canonicalUrl}>{app.title}</Link>
                            </div>
                            <div className="text-[11px] text-amber-400/80 font-mono">
                              @{app.ownerUsername}/{app.appSlug}
                            </div>
                          </td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                app.visibility === 'public'
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                  : app.visibility === 'unlisted'
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                              }`}
                            >
                              {app.visibility}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-bold text-sky-400">Pass #{app.currentPassId}</td>
                          <td className="py-3.5 px-3 text-amber-400 font-bold flex items-center gap-1 mt-1">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>{app.starsCount}</span>
                          </td>
                          <td className="py-3.5 px-3 text-slate-300 font-semibold">{app.viewsCount || 0}</td>
                          <td className="py-3.5 px-4 text-right font-sans">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => copyAppUrl(app.ownerUsername, app.appSlug)}
                                title="Copy permalink"
                                className="p-1.5 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-lg text-slate-300 hover:text-amber-400 transition-all"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <Link
                                href={canonicalUrl}
                                title="Open App"
                                className="p-1.5 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 rounded-lg text-amber-400 font-bold text-xs transition-all flex items-center gap-1"
                              >
                                <span>Open</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Mode 3: Compact Tile Array */
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredAndSortedApps.map((app) => {
                const canonicalUrl = LumiUrlSchema.getUserAppUrl(app.ownerUsername, app.appSlug);
                return (
                  <div
                    key={`${app.ownerUsername}/${app.appSlug}`}
                    className="group bg-[#0f121c]/80 hover:bg-[#141826] border border-slate-800 hover:border-amber-500/40 rounded-2xl p-4 transition-all duration-200 flex flex-col justify-between shadow-lg"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className="text-[10px] font-mono text-amber-400 font-bold truncate">Pass #{app.currentPassId}</span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            app.visibility === 'public'
                              ? 'bg-emerald-400'
                              : app.visibility === 'unlisted'
                              ? 'bg-amber-400'
                              : 'bg-rose-400'
                          }`}
                        />
                      </div>
                      <h4 className="font-bold text-slate-100 text-xs group-hover:text-amber-400 transition-colors line-clamp-1 mb-1">
                        <Link href={canonicalUrl}>{app.title}</Link>
                      </h4>
                      <p className="text-[10px] text-slate-500 font-mono truncate">@{app.appSlug}</p>
                    </div>

                    <div className="mt-4 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span className="flex items-center gap-1 text-amber-400 font-semibold">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{app.starsCount}</span>
                      </span>
                      <Link href={canonicalUrl} className="text-xs text-slate-300 hover:text-amber-400 font-sans font-bold">
                        View ↗
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
