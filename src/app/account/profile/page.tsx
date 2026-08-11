'use client';

import React, { useState, useEffect } from 'react';
import { userOwnershipService, UserProfile } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { useAuth } from '@/components/auth/AuthProvider';
import { VerifiedBadge } from '@/components/Vibecoding/VerifiedBadge';
import { User, AtSign, Globe, CheckCircle2, Save, Sparkles, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function AccountProfilePage() {
  const { user: authUser, profile: authProfile } = useAuth();
  const [activeUser, setActiveUser] = useState<UserProfile>(userOwnershipService.getActiveUser());

  const [displayName, setDisplayName] = useState(activeUser.displayName);
  const [username, setUsername] = useState(activeUser.username);
  const [bio, setBio] = useState(activeUser.bio);
  const [avatarUrl, setAvatarUrl] = useState(activeUser.avatarUrl);
  const [website, setWebsite] = useState(activeUser.website || '');
  const [github, setGithub] = useState(activeUser.github || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (authProfile || authUser) {
      const fallbackName = authUser?.user_metadata?.full_name || authUser?.email?.split('@')[0] || '';
      const fallbackHandle = authUser?.user_metadata?.username || authUser?.email?.split('@')[0] || '';
      const fallbackAvatar = authUser?.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80';

      setDisplayName(authProfile?.display_name || fallbackName);
      setUsername(authProfile?.username || fallbackHandle);
      setBio(authProfile?.bio || '');
      setAvatarUrl(authProfile?.avatar_url || fallbackAvatar);
      setWebsite(authProfile?.website || '');
      setGithub(authProfile?.github || '');
    }
  }, [authProfile, authUser]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHandle = LumiUrlSchema.normalizeUsername(username);

    const updatedProfile: UserProfile = {
      ...activeUser,
      displayName: displayName.trim() || cleanHandle,
      username: cleanHandle,
      bio: bio.trim(),
      avatarUrl: avatarUrl.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      website: website.trim() || undefined,
      github: github.trim() || undefined,
    };

    userOwnershipService.setActiveUser(cleanHandle);
    setActiveUser(updatedProfile);

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <User className="w-5 h-5 text-amber-400" />
          <span>User Profile & Identity</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Customize how your profile, vanity handle, and badges appear on public application pages.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Profile changes saved successfully!</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="md:col-span-2 bg-[#0f121c]/80 border border-slate-800 rounded-2xl p-6 space-y-6">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Alex Chen"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Username Handle</label>
              <div className="relative">
                <AtSign className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alex_dev"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-100 focus:outline-none font-mono transition-all"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1 font-mono">
                Canonical URL: {LumiUrlSchema.getUserProfileUrl(username)}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Full-stack AI developer building real-time audio apps..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Avatar Image URL</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none transition-all font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Website</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://alex.dev"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">GitHub Username</label>
                <input
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="alexchen-dev"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none font-mono transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              className="py-3 px-6 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-4"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile Changes</span>
            </button>
          </form>
        </div>

        {/* Profile Card Preview Column */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Card Preview</h3>
          <div className="bg-[#0f121c]/80 border border-amber-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-4">
              <img
                src={avatarUrl || activeUser.avatarUrl}
                alt={displayName}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-500/40"
              />
              <div>
                <h4 className="font-bold text-slate-100 text-base flex items-center gap-1.5">
                  <span>{displayName || 'Display Name'}</span>
                  <VerifiedBadge username={username} badges={activeUser.badges} size="sm" />
                </h4>
                <span className="text-xs text-amber-400 font-mono font-semibold">@{username || 'handle'}</span>
              </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">{bio || 'No bio specified yet.'}</p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeUser.badges.map((b) => (
                <span key={b} className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] font-bold rounded uppercase">
                  {b}
                </span>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800/80">
              <Link
                href={LumiUrlSchema.getUserProfileUrl(username)}
                className="text-xs text-amber-400 hover:underline font-semibold flex items-center gap-1"
              >
                <span>Preview Public Profile Page</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
