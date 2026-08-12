'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/Vibecoding/Navbar';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';
import Link from 'next/link';
import { 
  User, 
  Sparkles, 
  Star, 
  Eye, 
  Compass, 
  Upload, 
  ShieldCheck, 
  Tag, 
  Bookmark,
  Calendar
} from 'lucide-react';

interface ProfileData {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  badges: string[] | null;
  role: string;
  created_at: string;
}

export default function UserProfileAppsPage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || 'useralpha';
  const username = rawUsername.toLowerCase().trim();
  const supabase = createClient();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const { data: pData } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (pData) {
        setProfile(pData as ProfileData);
        const { data: aData } = await supabase
          .from('apps')
          .select('*')
          .eq('owner_id', pData.id)
          .order('created_at', { ascending: false });
        if (aData) setApps(aData);
      }
      setLoading(false);
    }
    loadData();
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
          Loading curator profile...
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
            <User className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-100">User @{username} Not Found</h1>
          <p className="text-slate-400 text-xs max-w-md">
            The requested curator profile handle does not exist.
          </p>
          <Link
            href="/explore"
            className="px-6 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:brightness-110 transition-all shadow-lg"
          >
            Explore Showcase Experiments
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = profile.role === 'admin';

  return (
    <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 space-y-10 flex-1">
        {/* Profile Banner Card */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 font-black text-2xl shadow-xl shadow-amber-500/20 overflow-hidden">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.display_name} className="w-full h-full object-cover" />
                ) : (
                  profile.display_name[0].toUpperCase()
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black text-slate-100">{profile.display_name}</h1>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                    isAdmin
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}>
                    {isAdmin ? 'Official Curator' : 'Explorer'}
                  </span>
                </div>
                <div className="text-xs font-mono text-amber-400">@{profile.username}</div>
                <p className="text-xs text-slate-400 max-w-xl">{profile.bio || 'Curating native sandbox experiments and web apps.'}</p>
              </div>
            </div>

            <div className="flex items-center gap-6 border-t sm:border-t-0 sm:border-l border-slate-800/80 pt-4 sm:pt-0 sm:pl-6 text-xs text-slate-400">
              <div>
                <span className="block font-black text-lg text-slate-100">{apps.length}</span>
                <span>Shipped Apps</span>
              </div>
              <div>
                <span className="block font-black text-lg text-rose-400">
                  {apps.reduce((acc, a) => acc + (a.stars_count || 0), 0)}
                </span>
                <span>Total Stars</span>
              </div>
              <div>
                <span className="block font-black text-lg text-amber-400">
                  {apps.reduce((acc, a) => acc + (a.views_count || 0), 0)}
                </span>
                <span>Total Views</span>
              </div>
            </div>
          </div>
        </div>

        {/* Shipped Apps Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Shipped Experiments by @{profile.username} ({apps.length})</span>
            </h2>
          </div>

          {apps.length === 0 ? (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-12 text-center space-y-3">
              <Compass className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-300">No public experiments shipped yet</h3>
              <p className="text-xs text-slate-400">@{profile.username} hasn't published any public sandbox experiments.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {apps.map((app) => (
                <UserAppCard 
                  key={app.id} 
                  app={{
                    appId: app.id,
                    appSlug: app.app_slug,
                    ownerUsername: profile.username,
                    ownerDisplayName: profile.display_name,
                    ownerAvatarUrl: profile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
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
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
