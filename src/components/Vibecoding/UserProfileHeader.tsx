'use client';

import React from 'react';
import Link from 'next/link';
import { UserProfile, userOwnershipService } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { VerifiedBadge } from '@/components/Vibecoding/VerifiedBadge';

interface UserProfileHeaderProps {
  profile: UserProfile;
  activeTab: 'apps' | 'stars' | 'forks' | 'activity';
  onTabChange?: (tab: 'apps' | 'stars' | 'forks' | 'activity') => void;
}

export function UserProfileHeader({ profile, activeTab, onTabChange }: UserProfileHeaderProps) {
  const activeUser = userOwnershipService.getActiveUser();
  const isSelf = activeUser.username === profile.username;

  const tabs: { key: 'apps' | 'stars' | 'forks' | 'activity'; label: string; href: string }[] = [
    {
      key: 'apps',
      label: `Created Apps (${profile.stats.totalApps})`,
      href: LumiUrlSchema.getUserProfileTabUrl(profile.username, 'apps'),
    },
    {
      key: 'stars',
      label: `Starred Apps`,
      href: LumiUrlSchema.getUserProfileTabUrl(profile.username, 'stars'),
    },
    {
      key: 'forks',
      label: `Remixes & Forks (${profile.stats.totalForks})`,
      href: LumiUrlSchema.getUserProfileTabUrl(profile.username, 'forks'),
    },
    {
      key: 'activity',
      label: `Activity Timeline`,
      href: LumiUrlSchema.getUserProfileTabUrl(profile.username, 'activity'),
    },
  ];

  return (
    <div className="w-full bg-[#0d0f17]/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden shadow-2xl">
      {/* Background Decorative Gradient Blobs */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left Avatar & User Bio Info */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative">
            <img
              src={profile.avatarUrl}
              alt={profile.displayName}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-amber-500/40 shadow-xl shadow-amber-500/10"
            />
            <div className="absolute -bottom-1 -right-1">
              <VerifiedBadge username={profile.username} badges={profile.badges} size="md" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
                <span>{profile.displayName}</span>
                <VerifiedBadge username={profile.username} badges={profile.badges} size="md" />
              </h1>
              <span className="text-sm font-semibold font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-0.5 rounded-full">
                @{profile.username}
              </span>
            </div>

            <p className="text-slate-300 text-sm max-w-xl leading-relaxed">{profile.bio}</p>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {profile.badges.map((badge) => (
                <span
                  key={badge}
                  className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-slate-800 text-slate-300 border border-slate-700"
                >
                  {badge}
                </span>
              ))}
            </div>

            {/* User Links */}
            <div className="flex items-center gap-4 pt-2 text-xs text-slate-400">
              {profile.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-amber-400 flex items-center gap-1 transition-colors"
                >
                  <span>🌐</span> {profile.website.replace('https://', '')}
                </a>
              )}
              {profile.github && (
                <a
                  href={`https://github.com/${profile.github}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-sky-400 flex items-center gap-1 transition-colors"
                >
                  <span>🐙</span> {profile.github}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right Stats & Quick Actions */}
        <div className="flex flex-col items-end gap-4 w-full md:w-auto">
          {/* Stats Bar */}
          <div className="grid grid-cols-4 gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-xl w-full md:w-auto text-center">
            <div>
              <div className="text-lg font-bold text-amber-400 font-mono">{profile.stats.totalApps}</div>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Apps</div>
            </div>
            <div>
              <div className="text-lg font-bold text-amber-400 font-mono">{profile.stats.totalStars}</div>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Stars</div>
            </div>
            <div>
              <div className="text-lg font-bold text-sky-400 font-mono">{profile.stats.totalForks}</div>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Forks</div>
            </div>
            <div>
              <div className="text-lg font-bold text-emerald-400 font-mono">
                {profile.stats.totalViews >= 1000 ? `${(profile.stats.totalViews / 1000).toFixed(1)}k` : profile.stats.totalViews}
              </div>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Views</div>
            </div>
          </div>

          {/* Account Edit / Settings Action */}
          {isSelf ? (
            <Link
              href={LumiUrlSchema.getUserAccountUrl()}
              className="w-full md:w-auto text-center px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-all"
            >
              Manage Account & Apps
            </Link>
          ) : (
            <button
              onClick={() => {
                userOwnershipService.setActiveUser(profile.username);
                window.location.reload();
              }}
              className="w-full md:w-auto text-center px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
            >
              Switch Active Session to @{profile.username}
            </button>
          )}
        </div>
      </div>

      {/* Profile Navigation Tabs */}
      <div className="mt-8 border-t border-slate-800/80 pt-4 flex items-center gap-2 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Link
              key={tab.key}
              href={tab.href}
              onClick={() => onTabChange?.(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
