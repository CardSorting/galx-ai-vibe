'use client';

import React, { useState, useEffect } from 'react';
import { userOwnershipService, UserProfile, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { UserAppCard } from '@/components/Vibecoding/UserAppCard';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';

export default function UserAccountDashboardPage() {
  const { user: authUser, profile: authProfile, isConfigured } = useAuth();

  const [activeUser, setActiveUser] = useState<UserProfile>(userOwnershipService.getActiveUser());
  const [apps, setApps] = useState<AppOwnership[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  // Create App Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newVisibility, setNewVisibility] = useState<'public' | 'private' | 'unlisted'>('public');
  const [isCreating, setIsCreating] = useState(false);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  const refreshData = async () => {
    let current = userOwnershipService.getActiveUser();

    if (authProfile && authUser) {
      current = {
        id: authProfile.id,
        username: authProfile.username,
        displayName: authProfile.display_name,
        avatarUrl: authProfile.avatar_url || current.avatarUrl,
        bio: authProfile.bio || current.bio,
        website: authProfile.website || current.website,
        github: authProfile.github || current.github,
        joinedAt: new Date(authProfile.created_at).getTime(),
        stats: current.stats,
        badges: authProfile.badges || ['VIBECODER'],
      };
    }

    setActiveUser({ ...current });
    setAllUsers(userOwnershipService.getAllUsers());

    // Fetch apps from Supabase if configured
    const remoteApps = await userOwnershipService.fetchAppsFromSupabase();
    const userApps = remoteApps.filter((a) => a.ownerUsername === current.username);
    setApps(userApps.length > 0 ? userApps : userOwnershipService.getAppsByOwner(current.username, current.username));
  };

  useEffect(() => {
    refreshData();
  }, [authProfile, authUser]);

  const handleUserSwitch = (username: string) => {
    userOwnershipService.setActiveUser(username);
    refreshData();
  };

  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsCreating(true);
    const created = userOwnershipService.createOwnedApp({
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      visibility: newVisibility,
      ownerUsername: activeUser.username,
    });

    if (authUser && isConfigured) {
      await userOwnershipService.syncAppToSupabase(created, authUser.id);
    }

    setIsCreating(false);
    setNewTitle('');
    setNewDesc('');
    setCreateSuccess(`App '${created.title}' created under @${created.ownerUsername}/${created.appSlug}!`);
    await refreshData();
  };

  return (
    <div className="min-h-screen bg-[#08090C] text-slate-100 p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <span>⚙️</span> Account & Ownership Dashboard
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Manage your user profile, app ownership, visibility permissions, and transfers.
          </p>
        </div>

        {/* Demo Account Switcher */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 px-2">Account:</span>
          {allUsers.map((u) => (
            <button
              key={u.username}
              onClick={() => handleUserSwitch(u.username)}
              className={`px-3 py-1 rounded-xl text-xs font-bold font-mono transition-all ${
                u.username === activeUser.username
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              @{u.username}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Account Profile Summary & Create New App */}
        <div className="space-y-6">
          {/* Active Profile Card */}
          <div className="bg-[#0f121c]/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={activeUser.avatarUrl}
                alt={activeUser.displayName}
                className="w-16 h-16 rounded-2xl object-cover border border-amber-500/40"
              />
              <div>
                <h3 className="font-bold text-slate-100 text-lg">{activeUser.displayName}</h3>
                <span className="text-xs text-amber-400 font-mono font-semibold">@{activeUser.username}</span>
                <div className="text-[11px] text-slate-400 mt-1">Member ID: {activeUser.id}</div>
              </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">{activeUser.bio}</p>

            <div className="pt-2 flex items-center justify-between">
              <Link
                href={LumiUrlSchema.getUserProfileUrl(activeUser.username)}
                className="text-xs text-amber-400 hover:underline font-semibold flex items-center gap-1"
              >
                View Public Profile ↗
              </Link>
            </div>
          </div>

          {/* Create Owned App Form */}
          <div className="bg-[#0f121c]/80 border border-amber-500/20 rounded-2xl p-6 space-y-4 shadow-xl shadow-amber-500/5">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span>✨</span> Create New Owned App
            </h3>

            {createSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-medium">
                ✅ {createSuccess}
              </div>
            )}

            <form onSubmit={handleCreateApp} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300">App Title:</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Cyberpunk Waveform Generator"
                  className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300">Description:</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short summary of what this app does..."
                  rows={2}
                  className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300">Visibility Scope:</label>
                <select
                  value={newVisibility}
                  onChange={(e) => setNewVisibility(e.target.value as any)}
                  className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="public">Public (Visible to everyone)</option>
                  <option value="unlisted">Unlisted (Accessible via direct link)</option>
                  <option value="private">Private (Visible only to you)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:bg-amber-400 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all"
              >
                {isCreating ? 'Synthesizing...' : 'Create Owned App'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Owned Applications Catalog */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <span>📦</span>
              <span>Owned Apps ({apps.length})</span>
            </h2>
          </div>

          {apps.length === 0 ? (
            <div className="bg-[#0f121c]/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
              <div className="text-3xl">🚀</div>
              <h3 className="text-base font-bold text-slate-300">No apps owned by @{activeUser.username}</h3>
              <p className="text-xs text-slate-400">Use the form on the left to create your first application!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {apps.map((app) => (
                <UserAppCard key={`${app.ownerUsername}/${app.appSlug}`} app={app} onAppUpdated={refreshData} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
