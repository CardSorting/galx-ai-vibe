'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import { 
  Compass, 
  Sparkles, 
  Star, 
  Bookmark, 
  Play, 
  Search, 
  Eye, 
  Upload, 
  Tag, 
  Check, 
  Share2,
  TrendingUp,
  Flame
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
  shipped_via?: string | null;
  created_at: string;
}

const CATEGORIES = ['All', 'Sound & Audio', 'AI Tools', 'Games', 'Data Viz', 'Interactive Art', 'Utility'];

export function CuratedShowcaseGrid({ title = "Curated Experiments Showcase", subtitle = "Handcrafted native applications & sandboxes shipped directly by curators." }: { title?: string; subtitle?: string }) {
  const { user } = useAuth();
  const supabase = createClient();

  const [apps, setApps] = useState<CuratedApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [userBookmarks, setUserBookmarks] = useState<Set<string>>(new Set());
  const [userStars, setUserStars] = useState<Set<string>>(new Set());

  const fetchShowcaseApps = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('apps')
      .select('*')
      .eq('visibility', 'public')
      .order('is_featured', { ascending: false })
      .order('stars_count', { ascending: false });

    if (!error && data) {
      setApps(data as CuratedApp[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchShowcaseApps();
  }, []);

  // Fetch logged in user's saved bookmarks & stars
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
      alert('Please sign in to bookmark apps.');
      return;
    }

    const isBookmarked = userBookmarks.has(appId);
    const nextSet = new Set(userBookmarks);
    if (isBookmarked) {
      nextSet.delete(appId);
    } else {
      nextSet.add(appId);
    }
    setUserBookmarks(nextSet);

    const { error } = await supabase.rpc('toggle_app_bookmark', { p_app_id: appId });
    if (error) console.error('Bookmark error:', error);
  };

  const handleToggleStar = async (appId: string, currentStars: number, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) {
      alert('Please sign in to favorite apps.');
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

  const filtered = apps.filter((a) => {
    const matchesCategory = selectedCategory === 'All' || a.category === selectedCategory;
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch = !q || 
      a.title.toLowerCase().includes(q) || 
      (a.description && a.description.toLowerCase().includes(q)) || 
      a.owner_username.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Header Title Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight flex items-center gap-2">
              <Flame className="w-6 h-6 text-amber-400" />
              <span>{title}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search experiments..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50"
            />
          </div>
        </div>

        {/* Category Selector Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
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
      </div>

      {/* Grid of Curated App Cards */}
      {loading ? (
        <div className="text-center py-20 text-xs text-slate-500">Loading curated experiments...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-12 text-center space-y-3">
          <Compass className="w-8 h-8 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">No experiments found</h3>
          <p className="text-xs text-slate-400">Try choosing another category or clearing your search filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((app) => {
            const isBookmarked = userBookmarks.has(app.id);
            const isStarred = userStars.has(app.id);

            return (
              <div 
                key={app.id} 
                className="group bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden hover:border-amber-500/40 hover:shadow-2xl hover:shadow-amber-500/5 transition-all flex flex-col backdrop-blur-xl"
              >
                {/* Image Cover Preview */}
                <div className="h-48 w-full bg-slate-950 relative overflow-hidden">
                  <img 
                    src={app.cover_image_url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'} 
                    alt={app.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                  {/* Top Badges */}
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
                    {app.shipped_via === 'developer_sdk' && (
                      <span className="px-2.5 py-1 rounded-lg bg-sky-500/20 backdrop-blur-md border border-sky-500/40 text-[10px] font-black text-sky-400 flex items-center gap-1">
                        SDK Verified
                      </span>
                    )}
                  </div>

                  {/* Top Right Quick Actions */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {/* Star Favorite Toggle */}
                    <button
                      onClick={(e) => handleToggleStar(app.id, app.stars_count, e)}
                      className={`p-2 rounded-xl backdrop-blur-md border text-xs font-bold transition-all ${
                        isStarred
                          ? 'bg-rose-500/30 text-rose-400 border-rose-500/50'
                          : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-rose-400'
                      }`}
                      title={isStarred ? 'Favorited' : 'Favorite App'}
                    >
                      <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-rose-400 text-rose-400' : ''}`} />
                    </button>

                    {/* Bookmark Toggle */}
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

                {/* Card Content Body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-black text-slate-100 group-hover:text-amber-400 transition-colors tracking-tight">
                      {app.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {app.description || 'Native sandbox experiment shipped by curator.'}
                    </p>
                  </div>

                  {app.tags && app.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {app.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-400">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Footer Bar */}
                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1 font-semibold text-slate-300">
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
                      <span>Launch App</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
