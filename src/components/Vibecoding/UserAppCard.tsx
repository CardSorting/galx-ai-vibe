'use client';

import React from 'react';
import Link from 'next/link';
import { AppOwnership, userOwnershipService } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { showToast } from '@/components/Vibecoding/ToastHUD';

interface UserAppCardProps {
  app: AppOwnership;
  onAppUpdated?: () => void;
}

export function UserAppCard({ app, onAppUpdated }: UserAppCardProps) {
  const activeUser = userOwnershipService.getActiveUser();
  const isOwner = activeUser.username === app.ownerUsername;

  const appUrl = LumiUrlSchema.getUserAppUrl(app.ownerUsername, app.appSlug);
  const passUrl = LumiUrlSchema.getUserPassPermalink(app.ownerUsername, app.appSlug, app.currentPassId);

  const handleToggleStar = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Attempt Supabase RPC star
    await userOwnershipService.starAppInSupabase(app.appId);
    userOwnershipService.toggleStarApp(app.ownerUsername, app.appSlug);
    
    showToast('Starred! ★', `Added ${app.title} to your favorites`, 'success');
    if (onAppUpdated) onAppUpdated();
  };

  const handleQuickFork = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const forked = userOwnershipService.forkApp(app.ownerUsername, app.appSlug);
    if (forked) {
      showToast('App Remixed! ⌥', `Remixed under @${forked.ownerUsername}/${forked.appSlug}`, 'success');
      window.location.href = LumiUrlSchema.getUserAppUrl(forked.ownerUsername, forked.appSlug);
    }
  };

  return (
    <div className="group bg-[#0f121c]/80 hover:bg-[#141826] border border-slate-800 hover:border-amber-500/40 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between shadow-xl hover:shadow-2xl hover:shadow-amber-500/5 relative overflow-hidden">
      {/* Top Card Header */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          {/* Owner Info & App Slug */}
          <div className="flex items-center gap-2">
            <img
              src={app.ownerAvatarUrl}
              alt={app.ownerDisplayName}
              className="w-6 h-6 rounded-full border border-slate-700 object-cover"
            />
            <Link
              href={LumiUrlSchema.getUserProfileUrl(app.ownerUsername)}
              className="text-xs text-slate-400 hover:text-amber-400 font-mono transition-colors"
            >
              @{app.ownerUsername}
            </Link>
          </div>

          {/* Visibility Pill */}
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
              app.visibility === 'public'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : app.visibility === 'unlisted'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            }`}
          >
            {app.visibility}
          </span>
        </div>

        {/* Title & Link */}
        <h3 className="text-lg font-bold text-slate-100 group-hover:text-amber-400 transition-colors line-clamp-1 mb-1.5">
          <Link href={appUrl}>{app.title}</Link>
        </h3>

        <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed mb-4">{app.description}</p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {app.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Card Footer */}
      <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleStar}
            className="flex items-center gap-1 font-mono text-amber-400 hover:text-amber-300 transition-colors px-1.5 py-0.5 rounded-md hover:bg-amber-500/10"
            title="Star this app"
          >
            <span>★</span> {app.starsCount}
          </button>
          <span className="flex items-center gap-1 font-mono text-sky-400">
            <span>⌥</span> {app.forksCount}
          </span>
          <Link href={passUrl} className="hover:text-slate-200 font-mono text-[11px]">
            Pass #{app.currentPassId}
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleQuickFork}
            title="Remix & Fork this application"
            className="px-2.5 py-1.5 rounded-lg font-semibold bg-sky-500/10 text-sky-400 hover:bg-sky-500 hover:text-slate-950 border border-sky-500/30 transition-all flex items-center gap-1"
          >
            <span>⌥ Remix</span>
          </button>
          <Link
            href={appUrl}
            className="px-3 py-1.5 rounded-lg font-bold bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-slate-950 border border-amber-500/30 transition-all flex items-center gap-1"
          >
            <span>Play</span> ↗
          </Link>
        </div>
      </div>
    </div>
  );
}
