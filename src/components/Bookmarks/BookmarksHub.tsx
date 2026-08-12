'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import { 
  Bookmark, 
  Star, 
  Eye, 
  Compass, 
  Trash2, 
  Play, 
  Search, 
  Sparkles,
  ExternalLink,
  Tag
} from 'lucide-react';

interface BookmarkedApp {
  bookmark_id: string;
  notes: string | null;
  bookmarked_at: string;
  app: {
    id: string;
    app_slug: string;
    owner_username: string;
    title: string;
    description: string | null;
    category: string;
    cover_image_url: string | null;
    stars_count: number;
    views_count: number;
    tags: string[] | null;
  };
}

export function BookmarksHub() {
  const { user, isLoading: authLoading } = useAuth();
  const supabase = createClient();

  const [activeTab, setActiveTab] = useState<'bookmarks' | 'stars'>('bookmarks');
  const [bookmarks, setBookmarks] = useState<BookmarkedApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchSavedApps = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);

    if (activeTab === 'bookmarks') {
      const { data, error } = await supabase
        .from('app_bookmarks')
        .select(`
          id,
          notes,
          created_at,
          apps (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        const formatted = data
          .filter(item => item.apps !== null)
          .map(item => ({
            bookmark_id: item.id,
            notes: item.notes,
            bookmarked_at: item.created_at,
            app: item.apps as any,
          }));
        setBookmarks(formatted);
      }
    } else {
      const { data, error } = await supabase
        .from('app_stars')
        .select(`
          id,
          created_at,
          apps (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        const formatted = data
          .filter(item => item.apps !== null)
          .map(item => ({
            bookmark_id: item.id,
            notes: null,
            bookmarked_at: item.created_at,
            app: item.apps as any,
          }));
        setBookmarks(formatted);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSavedApps();
  }, [user, activeTab]);

  const handleRemoveBookmark = async (bookmarkId: string, appId: string) => {
    if (activeTab === 'bookmarks') {
      const { error } = await supabase.from('app_bookmarks').delete().eq('id', bookmarkId);
      if (!error) {
        setBookmarks(prev => prev.filter(b => b.bookmark_id !== bookmarkId));
      }
    } else {
      const { error } = await supabase.rpc('unstar_app', { p_app_id: appId });
      if (!error) {
        setBookmarks(prev => prev.filter(b => b.bookmark_id !== bookmarkId));
      }
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-slate-400 text-xs">
        Loading saved collection...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 bg-slate-900/80 border border-slate-800 rounded-3xl text-center space-y-4 backdrop-blur-xl">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <Bookmark className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-slate-100">Sign in to view your Bookmarks</h2>
        <p className="text-xs text-slate-400">
          Save your favorite curated experiments and sandbox apps into your personal library.
        </p>
        <Link
          href="/login"
          className="inline-block px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:brightness-110 transition-all"
        >
          Sign In Now
        </Link>
      </div>
    );
  }

  const filtered = bookmarks.filter(b => 
    b.app.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.app.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-black uppercase tracking-wider">
              Saved Collection
            </span>
          </div>
          <h1 className="text-3xl font-black text-slate-100 tracking-tight mt-1">
            My Saved Experiments
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Instant access to all apps you have bookmarked and favorited for native inline testing.
          </p>
        </div>

        {/* Tab & Search Switchers */}
        <div className="flex items-center gap-3">
          <div className="p-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1">
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'bookmarks'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Bookmarks</span>
            </button>
            <button
              onClick={() => setActiveTab('stars')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'stars'
                  ? 'bg-rose-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>Favorited</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search saved apps..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Saved Apps Cards Grid */}
      {loading ? (
        <div className="text-center py-16 text-xs text-slate-500">Loading your saved collection...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-200">No {activeTab} yet</h3>
          <p className="text-xs text-slate-400">
            You haven't {activeTab === 'bookmarks' ? 'bookmarked' : 'favorited'} any experiments. Explore the showcase to find apps to save!
          </p>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all shadow-lg shadow-amber-500/20"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Showcase</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div 
              key={item.bookmark_id} 
              className="group bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden hover:border-amber-500/40 transition-all flex flex-col backdrop-blur-xl"
            >
              {/* Cover Header */}
              <div className="h-44 w-full bg-slate-950 relative overflow-hidden">
                <img 
                  src={item.app.cover_image_url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'} 
                  alt={item.app.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md border border-slate-800 text-[10px] font-black text-amber-400 uppercase tracking-wider">
                  {item.app.category}
                </span>

                <button
                  onClick={() => handleRemoveBookmark(item.bookmark_id, item.app.id)}
                  className="absolute top-3 right-3 p-2 rounded-lg bg-slate-950/80 backdrop-blur-md border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors"
                  title="Remove"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-100 group-hover:text-amber-400 transition-colors">
                    {item.app.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {item.app.description || 'Curated sandbox experiment.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-semibold">
                    by <strong className="text-slate-300">@{item.app.owner_username}</strong>
                  </span>

                  <Link
                    href={`/v/${item.app.app_slug}`}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/10"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Experience Inline</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
