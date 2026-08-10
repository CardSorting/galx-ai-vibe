'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { userOwnershipService, AppOwnership } from '@/lib/lumi/user-ownership';
import { TransferOwnershipModal } from '@/components/Vibecoding/TransferOwnershipModal';
import { CollaboratorsModal } from '@/components/Vibecoding/CollaboratorsModal';
import { ForkLineageModal } from '@/components/Vibecoding/ForkLineageModal';
import { EmbedWidgetModal } from '@/components/Vibecoding/EmbedWidgetModal';
import { showToast } from '@/components/Vibecoding/ToastHUD';

interface UserOwnershipHeaderProps {
  app: AppOwnership;
  onAppUpdated?: (app: AppOwnership) => void;
}

export function UserOwnershipHeader({ app: initialApp, onAppUpdated }: UserOwnershipHeaderProps) {
  const [app, setApp] = useState<AppOwnership>(initialApp);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isCollabModalOpen, setIsCollabModalOpen] = useState(false);
  const [isLineageModalOpen, setIsLineageModalOpen] = useState(false);
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState(false);
  const [copiedVanity, setCopiedVanity] = useState(false);
  const [stars, setStars] = useState(initialApp.starsCount);
  const [hasStarred, setHasStarred] = useState(false);
  const [forks, setForks] = useState(initialApp.forksCount);
  const activeUser = userOwnershipService.getActiveUser();
  const isOwner = activeUser.username === app.ownerUsername;

  const handleStar = () => {
    const updated = userOwnershipService.toggleStarApp(app.ownerUsername, app.appSlug);
    if (updated) {
      setApp(updated);
      setStars(updated.starsCount);
      setHasStarred(true);
      showToast('App Starred! ★', `Starred @${app.ownerUsername}/${app.appSlug}`, 'success');
      if (onAppUpdated) onAppUpdated(updated);
    }
  };

  const handleFork = () => {
    const forked = userOwnershipService.forkApp(app.ownerUsername, app.appSlug);
    if (forked) {
      setForks(forks + 1);
      showToast('App Remixed! ⌥', `Forked under @${forked.ownerUsername}/${forked.appSlug}`, 'success');
      window.location.href = LumiUrlSchema.getUserAppUrl(forked.ownerUsername, forked.appSlug);
    }
  };

  const handleVisibilityToggle = () => {
    if (!isOwner) return;
    const nextVis = app.visibility === 'public' ? 'unlisted' : app.visibility === 'unlisted' ? 'private' : 'public';
    const updated = userOwnershipService.updateVisibility(app.ownerUsername, app.appSlug, nextVis);
    if (updated) {
      setApp(updated);
      showToast('Visibility Updated', `App is now ${nextVis.toUpperCase()}`, 'info');
      if (onAppUpdated) onAppUpdated(updated);
    }
  };

  const handleCopyVanityUrl = () => {
    const vanity = `${window.location.origin}${LumiUrlSchema.getVanityAppUrl(app.ownerUsername, app.appSlug)}`;
    navigator.clipboard.writeText(vanity);
    setCopiedVanity(true);
    showToast('Vanity Link Copied! ⚡', `Copied /@${app.ownerUsername}/${app.appSlug} to clipboard`, 'info');
    setTimeout(() => setCopiedVanity(false), 2000);
  };

  return (
    <>
      <div className="w-full bg-[#0d0f17]/90 backdrop-blur-xl border-b border-amber-500/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm z-30 sticky top-0">
        {/* Left: User Ownership Breadcrumb */}
        <div className="flex items-center gap-3">
          <Link
            href={LumiUrlSchema.getUserProfileUrl(app.ownerUsername)}
            className="flex items-center gap-2 group hover:opacity-95 transition-opacity"
          >
            <img
              src={app.ownerAvatarUrl}
              alt={app.ownerDisplayName}
              className="w-7 h-7 rounded-full border border-amber-500/40 object-cover group-hover:scale-105 transition-transform"
            />
            <span className="font-semibold text-slate-200 group-hover:text-amber-400 transition-colors">
              @{app.ownerUsername}
            </span>
          </Link>

          <span className="text-slate-600 font-mono">/</span>

          <Link
            href={LumiUrlSchema.getUserAppUrl(app.ownerUsername, app.appSlug)}
            className="font-bold text-amber-400 hover:underline tracking-wide"
          >
            {app.appSlug}
          </Link>

          {/* Copy Vanity Link Button */}
          <button
            onClick={handleCopyVanityUrl}
            title="Copy @username vanity URL link"
            className="px-2 py-0.5 rounded bg-slate-800/80 text-amber-400 hover:bg-slate-800 text-[11px] font-mono border border-amber-500/20 transition-all"
          >
            {copiedVanity ? '✓ Copied @' : `/@${app.ownerUsername}/${app.appSlug}`}
          </button>

          {/* Visibility Pill */}
          <button
            onClick={handleVisibilityToggle}
            disabled={!isOwner}
            title={isOwner ? 'Click to toggle app visibility' : `Visibility: ${app.visibility}`}
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1 border transition-all ${
              app.visibility === 'public'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                : app.visibility === 'unlisted'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            {app.visibility}
          </button>

          {app.forkedFrom && (
            <span className="text-xs text-slate-400 flex items-center gap-1 bg-slate-800/80 px-2 py-0.5 rounded">
              <span>⌥ forked from</span>
              <Link
                href={LumiUrlSchema.getUserAppUrl(app.forkedFrom.ownerUsername, app.forkedFrom.appSlug)}
                className="text-amber-400 hover:underline"
              >
                @{app.forkedFrom.ownerUsername}/{app.forkedFrom.appSlug}
              </Link>
            </span>
          )}
        </div>

        {/* Right Actions: Stars, Fork, Collaborators, Ownership Transfer */}
        <div className="flex items-center gap-2">
          {/* Lineage Tree Button */}
          <button
            onClick={() => setIsLineageModalOpen(true)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/80 text-emerald-300 border border-emerald-500/30 hover:bg-slate-800 flex items-center gap-1 transition-all"
            title="Inspect visual fork provenance tree"
          >
            <span>🌳 Lineage</span>
          </button>

          {/* Collaborators Pill */}
          <button
            onClick={() => setIsCollabModalOpen(true)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/80 text-slate-300 border border-slate-700/80 hover:bg-slate-800 flex items-center gap-1.5 transition-all"
          >
            <span>👥 Team</span>
            <span className="bg-slate-800 px-1.5 py-0.5 rounded text-[11px] font-mono text-amber-400 font-bold">
              {(app.collaborators || []).length}
            </span>
          </button>

          {/* Star Button */}
          <button
            onClick={handleStar}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              hasStarred
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900/80 text-amber-300 border-amber-500/30 hover:bg-slate-800 hover:border-amber-400'
            }`}
          >
            <span>{hasStarred ? '★ Starred' : '☆ Star'}</span>
            <span className="bg-slate-950/40 px-1.5 py-0.5 rounded text-[11px] font-mono">{stars}</span>
          </button>

          {/* Fork Button */}
          <button
            onClick={handleFork}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/80 text-sky-300 border border-sky-500/30 hover:bg-slate-800 hover:border-sky-400 flex items-center gap-1.5 transition-all"
          >
            <span>⌥ Remix & Fork</span>
            <span className="bg-slate-950/40 px-1.5 py-0.5 rounded text-[11px] font-mono">{forks}</span>
          </button>

          {/* Sub-route Quick Links */}
          <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsEmbedModalOpen(true)}
              className="px-2.5 py-1 rounded text-xs font-medium text-amber-400 hover:text-amber-300 hover:bg-slate-800/60 transition-colors"
            >
              Embed ⚡
            </button>
            <button
              onClick={async () => {
                const html = `<!DOCTYPE html><html><head><title>${app.title}</title></head><body><h1>${app.title}</h1><p>${app.description}</p></body></html>`;
                const blob = new Blob([html], { type: 'text/html' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${app.appSlug}_bundle.html`;
                link.click();
                URL.revokeObjectURL(url);
                showToast('Source Code Downloaded! 📥', `Exported ${app.appSlug}_bundle.html`, 'success');
              }}
              className="px-2.5 py-1 rounded text-xs font-medium text-sky-400 hover:text-sky-300 hover:bg-slate-800/60 transition-colors"
              title="Download standalone HTML source bundle"
            >
              Export 📥
            </button>
            <Link
              href={LumiUrlSchema.getUserDiffUrl(app.ownerUsername, app.appSlug)}
              className="px-2.5 py-1 rounded text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            >
              Diff
            </Link>
            <Link
              href={LumiUrlSchema.getUserQrUrl(app.ownerUsername, app.appSlug)}
              className="px-2.5 py-1 rounded text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            >
              QR
            </Link>
          </div>

          {/* Transfer Ownership Button for Owner */}
          {isOwner && (
            <button
              onClick={() => setIsTransferModalOpen(true)}
              className="ml-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition-all flex items-center gap-1"
            >
              <span>⇄ Transfer</span>
            </button>
          )}
        </div>
      </div>

      {/* Embed Code Synthesizer Modal */}
      {isEmbedModalOpen && (
        <EmbedWidgetModal
          app={app}
          isOpen={isEmbedModalOpen}
          onClose={() => setIsEmbedModalOpen(false)}
        />
      )}

      {/* Lineage Provenance Tree Modal */}
      {isLineageModalOpen && (
        <ForkLineageModal
          app={app}
          isOpen={isLineageModalOpen}
          onClose={() => setIsLineageModalOpen(false)}
        />
      )}

      {/* Collaborators Modal */}
      {isCollabModalOpen && (
        <CollaboratorsModal
          app={app}
          isOpen={isCollabModalOpen}
          onClose={() => setIsCollabModalOpen(false)}
          onAppUpdated={(updatedApp) => {
            setApp(updatedApp);
            if (onAppUpdated) onAppUpdated(updatedApp);
          }}
        />
      )}

      {/* Transfer Ownership Modal */}
      {isTransferModalOpen && (
        <TransferOwnershipModal
          app={app}
          isOpen={isTransferModalOpen}
          onClose={() => setIsTransferModalOpen(false)}
          onSuccess={(transferredApp: AppOwnership) => {
            setApp(transferredApp);
            setIsTransferModalOpen(false);
            if (onAppUpdated) onAppUpdated(transferredApp);
            window.location.href = LumiUrlSchema.getUserAppUrl(transferredApp.ownerUsername, transferredApp.appSlug);
          }}
        />
      )}
    </>
  );
}
