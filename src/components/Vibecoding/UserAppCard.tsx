'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { Star, Bookmark, Play, Eye } from 'lucide-react';

interface UserAppCardProps {
  app: AppOwnership;
  onAppUpdated?: () => void;
}

export function UserAppCard({ app, onAppUpdated }: UserAppCardProps) {
  const { user } = useAuth();
  const supabase = createClient();

  const [isStarred, setIsStarred] = useState(false);
  const [starsCount, setStarsCount] = useState(app.starsCount || 0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const appUrl = `/v/${app.appSlug}`;
  const profileUrl = LumiUrlSchema.getUserProfileUrl(app.ownerUsername);

  const handleToggleStar = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please sign in to favorite this app.');
      return;
    }

    if (isStarred) {
      setIsStarred(false);
      setStarsCount(prev => Math.max(0, prev - 1));
      await supabase.rpc('unstar_app', { p_app_id: app.appId });
    } else {
      setIsStarred(true);
      setStarsCount(prev => prev + 1);
      await supabase.rpc('star_app', { p_app_id: app.appId });
    }
    if (onAppUpdated) onAppUpdated();
  };

  const handleToggleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please sign in to bookmark this app.');
      return;
    }

    setIsBookmarked(!isBookmarked);
    await supabase.rpc('toggle_app_bookmark', { p_app_id: app.appId });
    if (onAppUpdated) onAppUpdated();
  };

  return (
    <div className="group bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden hover:border-amber-500/40 hover:shadow-2xl hover:shadow-amber-500/5 transition-all flex flex-col backdrop-blur-xl">
      {/* Top Media Cover */}
      <div className="h-44 w-full bg-slate-950 relative overflow-hidden">
        <img
          src={app.coverImageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'}
          alt={app.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md border border-slate-800 text-[10px] font-black text-amber-400 uppercase tracking-wider">
          {app.category || 'General'}
        </span>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            onClick={handleToggleStar}
            className={`p-2 rounded-xl backdrop-blur-md border text-xs font-bold transition-all ${
              isStarred
                ? 'bg-rose-500/30 text-rose-400 border-rose-500/50'
                : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-rose-400'
            }`}
            title="Favorite App"
          >
            <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-rose-400 text-rose-400' : ''}`} />
          </button>

          <button
            onClick={handleToggleBookmark}
            className={`p-2 rounded-xl backdrop-blur-md border text-xs font-bold transition-all ${
              isBookmarked
                ? 'bg-amber-500/30 text-amber-400 border-amber-500/50'
                : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-amber-400'
            }`}
            title="Bookmark App"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <h3 className="text-base font-black text-slate-100 group-hover:text-amber-400 transition-colors">
            <Link href={appUrl}>{app.title}</Link>
          </h3>
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{app.description || 'Curated sandbox experiment.'}</p>
        </div>

        {/* Footer info */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <img
              src={app.ownerAvatarUrl}
              alt={app.ownerDisplayName}
              className="w-5 h-5 rounded-full border border-slate-700 object-cover"
            />
            <Link href={profileUrl} className="font-bold text-slate-300 hover:text-amber-400 transition-colors text-[11px]">
              @{app.ownerUsername}
            </Link>
          </div>

          <Link
            href={appUrl}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all flex items-center gap-1 shadow-md"
          >
            <Play className="w-3 h-3 fill-slate-950" />
            <span>Launch</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

