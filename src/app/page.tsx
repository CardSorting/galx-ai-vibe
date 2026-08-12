'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/Vibecoding/Navbar';
import { useAuth } from '@/components/auth/AuthProvider';
import { 
  Sparkles, 
  Compass, 
  Bookmark, 
  Upload, 
  ShieldCheck, 
  Zap, 
  Layers, 
  ExternalLink,
  ArrowRight,
  Star,
  Play,
  Flame,
  TrendingUp,
  Search,
  Eye,
  Check,
  Grid,
  Radio
} from 'lucide-react';

interface CuratedApp {
  id: string;
  app_slug: string;
  owner_id: string;
  owner_username: string;
  title: string;
  description: string | null;
  category: string;
  cover_image_url: string | null;
  sandbox_url: string;
  is_featured: boolean;
  stars_count: number;
  views_count: number;
  tags: string[] | null;
  created_at: string;
}

const CATEGORIES = ['All', 'Sound & Audio', 'AI Tools', 'Games', 'Data Viz', 'Interactive Art', 'Utility'];

export default function GalxAppStoreHomePage() {
  const { user, profile } = useAuth();
  const supabase = createClient();
  const isAdmin = profile?.role === 'admin' || user?.user_metadata?.role === 'admin';

  const [apps, setApps] = useState<CuratedApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [userBookmarks, setUserBookmarks] = useState<Set<string>>(new Set());
  const [userStars, setUserStars] = useState<Set<string>>(new Set());

  const fetchApps = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('apps')
      .select('*')
      .eq('visibility', 'public')
      .order('is_featured', { ascending: false })
      .order('stars_count', { ascending: false });

    if (data) setApps(data as CuratedApp[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchApps();
  }, []);

  useEffect(() => {
    if (!user) return;
    async function loadUserSaved() {
      const [{ data: bData }, { data: sData }] = await Promise.all([
        supabase.from('app_bookmarks').select('app_id').eq('user_id', user!.id),
        supabase.from('app_stars').select('app_id').eq('user_id', user!.id)
      ]);
      if (bData) setUserBookmarks(new Set(bData.map(b => b.app_id)));
      if (sData) setUserStars(new Set(sData.map(s => s.app_id)));
    }
    loadUserSaved();
  }, [user]);

  const handleToggleBookmark = async (appId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) {
      alert('Please sign in to bookmark experiments.');
      return;
    }

    const isBookmarked = userBookmarks.has(appId);
    const nextSet = new Set(userBookmarks);
    if (isBookmarked) nextSet.delete(appId);
    else nextSet.add(appId);
    setUserBookmarks(nextSet);

    await supabase.rpc('toggle_app_bookmark', { p_app_id: appId });
  };

  const handleToggleStar = async (appId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) {
      alert('Please sign in to favorite experiments.');
      return;
    }

    const isStarred = userStars.has(appId);
    const nextSet = new Set(userStars);
    if (isStarred) {
      nextSet.delete(appId);
      setApps(prev => prev.map(a => a.id === appId ? { ...a, stars_count: Math.max(0, a.stars_count - 1) } : a));
      await supabase.rpc('unstar_app', { p_app_id: appId });
    } else {
      nextSet.add(appId);
      setApps(prev => prev.map(a => a.id === appId ? { ...a, stars_count: a.stars_count + 1 } : a));
      await supabase.rpc('star_app', { p_app_id: appId });
    }
    setUserStars(nextSet);
  };

  // Spotlights and Categories Filtering
  const featuredHeroApp = apps.find(a => a.is_featured) || apps[0];
  const filteredApps = apps.filter((a) => {
    const matchesCategory = selectedCategory === 'All' || a.category === selectedCategory;
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch = !q || 
      a.title.toLowerCase().includes(q) || 
      (a.description && a.description.toLowerCase().includes(q)) || 
      a.owner_username.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  const trendingApps = [...apps].sort((a, b) => b.stars_count - a.stars_count).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col font-sans">
      <Navbar />

      {/* Ticker & App Store Header */}
      <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-sky-500/10 border-b border-slate-800/80 px-4 py-2 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex items-center justify-between font-mono">
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-black uppercase text-[10px] tracking-wider flex items-center gap-1">
              <Radio className="w-3 h-3 animate-pulse" /> Live Showcase
            </span>
            <span className="hidden sm:inline text-slate-300">Curated Web Apps & Sandbox Experiments</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>Total Experiments: <strong className="text-amber-400">{apps.length}</strong></span>
            <span className="hidden md:inline">Curators: <strong className="text-slate-200">Admin Team</strong></span>
          </div>
        </div>
      </div>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-12 flex-1">

        {/* 1. App Store Spotlight Featured Hero Card */}
        {featuredHeroApp && (
          <section className="relative rounded-3xl overflow-hidden border border-slate-800/90 bg-slate-950 shadow-2xl group">
            <div className="relative h-[380px] sm:h-[450px] w-full overflow-hidden">
              <img 
                src={featuredHeroApp.cover_image_url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80'} 
                alt={featuredHeroApp.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090c] via-[#08090c]/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#08090c] via-[#08090c]/40 to-transparent" />

              {/* Hero Content Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 space-y-4 max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg">
                    Spotlight Experiment
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-800 text-amber-400 text-xs font-bold">
                    {featuredHeroApp.category}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight leading-none group-hover:text-amber-400 transition-colors">
                  {featuredHeroApp.title}
                </h1>

                <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed max-w-xl">
                  {featuredHeroApp.description || 'Native interactive sandbox experiment.'}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={`/v/${featuredHeroApp.app_slug}`}
                    className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-slate-950" />
                    <span>Launch Experiment</span>
                  </Link>

                  <button
                    onClick={(e) => handleToggleBookmark(featuredHeroApp.id, e)}
                    className={`px-6 py-3.5 rounded-2xl border text-xs font-bold backdrop-blur-md transition-all flex items-center gap-2 ${
                      userBookmarks.has(featuredHeroApp.id)
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-amber-400'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${userBookmarks.has(featuredHeroApp.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                    <span>{userBookmarks.has(featuredHeroApp.id) ? 'Bookmarked' : 'Save to Library'}</span>
                  </button>

                  <div className="flex items-center gap-2 text-xs text-slate-400 font-mono pl-2">
                    <span className="flex items-center gap-1 text-rose-400 font-bold">
                      <Star className="w-3.5 h-3.5 fill-rose-400" />
                      {featuredHeroApp.stars_count}
                    </span>
                    <span>•</span>
                    <span>Curator: @{featuredHeroApp.owner_username}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 2. Category Navigation & Search Control Bar */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-6 h-6 text-amber-400" />
              <h2 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">Experiment Gallery</h2>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title, tag, or curator..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* 3. App Store Experiments Showcase Grid */}
        <section className="space-y-6">
          {loading ? (
            <div className="text-center py-20 text-xs text-slate-500">Loading App Store Showcase...</div>
          ) : filteredApps.length === 0 ? (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-12 text-center space-y-3">
              <Compass className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-300">No experiments found in this category</h3>
              <p className="text-xs text-slate-400">Select another category or clear your search term.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredApps.map((app) => {
                const isBookmarked = userBookmarks.has(app.id);
                const isStarred = userStars.has(app.id);

                return (
                  <div 
                    key={app.id}
                    className="group bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden hover:border-amber-500/40 hover:shadow-2xl hover:shadow-amber-500/5 transition-all flex flex-col backdrop-blur-xl"
                  >
                    {/* App Cover Art */}
                    <div className="h-48 w-full bg-slate-950 relative overflow-hidden">
                      <img 
                        src={app.cover_image_url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'} 
                        alt={app.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                      {/* Top Category Badge */}
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md border border-slate-800 text-[10px] font-black text-amber-400 uppercase tracking-wider">
                          {app.category}
                        </span>
                        {app.is_featured && (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 backdrop-blur-md border border-amber-500/40 text-[10px] font-black text-amber-400 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            Featured
                          </span>
                        )}
                      </div>

                      {/* Quick Toggles */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <button
                          onClick={(e) => handleToggleStar(app.id, e)}
                          className={`p-2 rounded-xl backdrop-blur-md border text-xs font-bold transition-all ${
                            isStarred
                              ? 'bg-rose-500/30 text-rose-400 border-rose-500/50'
                              : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-rose-400'
                          }`}
                          title={isStarred ? 'Favorited' : 'Favorite App'}
                        >
                          <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-rose-400 text-rose-400' : ''}`} />
                        </button>

                        <button
                          onClick={(e) => handleToggleBookmark(app.id, e)}
                          className={`p-2 rounded-xl backdrop-blur-md border text-xs font-bold transition-all ${
                            isBookmarked
                              ? 'bg-amber-500/30 text-amber-400 border-amber-500/50'
                              : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-amber-400'
                          }`}
                          title={isBookmarked ? 'Bookmarked' : 'Bookmark App'}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h3 className="text-lg font-black text-slate-100 group-hover:text-amber-400 transition-colors tracking-tight">
                          {app.title}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {app.description || 'Native sandbox experiment shipped by curator.'}
                        </p>
                      </div>

                      {/* Footer Actions */}
                      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span className="font-semibold text-slate-300">
                            @{app.owner_username}
                          </span>
                          <span className="flex items-center gap-1 text-[11px]">
                            <Star className="w-3 h-3 text-rose-400 fill-rose-400" />
                            {app.stars_count}
                          </span>
                        </div>

                        <Link
                          href={`/v/${app.app_slug}`}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/10"
                        >
                          <Play className="w-3.5 h-3.5 fill-slate-950" />
                          <span>Launch</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 4. Trending Experiments Section */}
        {trendingApps.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-slate-800/80">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-sky-400" />
              <h2 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">Top Rated Experiments</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {trendingApps.map((app, idx) => (
                <div key={app.id} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between backdrop-blur-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-black text-xs flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-200 text-xs line-clamp-1">{app.title}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">@{app.owner_username}</p>
                    </div>
                  </div>
                  <Link href={`/v/${app.app_slug}`} className="p-2 rounded-xl bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-slate-950 transition-all">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Curator Shipping Callout Banner */}
        <section className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-sky-500/10 border border-slate-800/80 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
              Ship Experiments Programmatically via API
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Use our REST API, CLI bundler (<code className="text-amber-400">npx tsx scripts/ship-app.ts</code>), or Admin Portal to publish sandbox web apps instantly.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin ? (
              <Link
                href="/admin/ship"
                className="px-6 py-3 rounded-2xl bg-amber-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all shadow-lg flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Go to Admin Ship Portal</span>
              </Link>
            ) : (
              <Link
                href="/explore"
                className="px-6 py-3 rounded-2xl bg-slate-800 text-slate-200 font-bold text-xs hover:bg-slate-700 transition-all flex items-center gap-2"
              >
                <Compass className="w-4 h-4" />
                <span>Explore All Sandboxes</span>
              </Link>
            )}
          </div>
        </section>
      </main>

      {/* App Store Footer */}
      <footer className="w-full bg-[#050608] border-t border-slate-800/80 py-8 px-4 sm:px-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">galx.ai</span>
            <span>— App Store Curated Sandbox Platform</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/explore" className="hover:text-slate-300">Explore</Link>
            <Link href="/bookmarks" className="hover:text-slate-300">Bookmarks</Link>
            <Link href="/admin/ship" className="hover:text-slate-300">Admin Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
