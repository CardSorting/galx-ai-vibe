'use client';

import React, { useState } from 'react';
import { AppOwnership, userOwnershipService } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

interface TransferOwnershipModalProps {
  app: AppOwnership;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (transferredApp: AppOwnership) => void;
}

export function TransferOwnershipModal({ app, isOpen, onClose, onSuccess }: TransferOwnershipModalProps) {
  const [targetUsername, setTargetUsername] = useState('');
  const [confirmSlug, setConfirmSlug] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (confirmSlug.trim().toLowerCase() !== app.appSlug.trim().toLowerCase()) {
      setError(`Please type '${app.appSlug}' exactly to confirm transfer.`);
      return;
    }

    const validation = LumiUrlSchema.validateUsername(targetUsername);
    if (!validation.valid) {
      setError(validation.error || 'Invalid target username handle.');
      return;
    }

    setIsSubmitting(true);

    if (app.appId) {
      await userOwnershipService.transferAppInSupabase(app.appId, targetUsername);
    }
    const res = userOwnershipService.transferOwnership(app.appSlug, app.ownerUsername, targetUsername);

    setIsSubmitting(false);

    if (!res.success || !res.app) {
      setError(res.error || 'Failed to transfer app ownership.');
      return;
    }

    onSuccess(res.app);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0f121c] border border-amber-500/30 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Title */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">⇄</span>
            <h2 className="text-lg font-bold text-slate-100">Transfer App Ownership</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-lg font-bold w-7 h-7 rounded-full flex items-center justify-center hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Transferring <strong className="text-amber-400 font-mono">@{app.ownerUsername}/{app.appSlug}</strong> will move app ownership, URL scope, and author credentials to the specified user account.
        </p>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs font-medium">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleTransfer} className="space-y-4">
          {/* Target Handle Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              New Owner Handle (e.g. <span className="text-amber-400 font-mono">@sara_vibes</span> or <span className="text-amber-400 font-mono">@lumi_official</span>):
            </label>
            <input
              type="text"
              value={targetUsername}
              onChange={(e) => setTargetUsername(e.target.value)}
              placeholder="e.g. sara_vibes"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors font-mono"
              required
            />
          </div>

          {/* Confirmation Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              To confirm, type <span className="text-amber-400 font-mono font-bold">{app.appSlug}</span> below:
            </label>
            <input
              type="text"
              value={confirmSlug}
              onChange={(e) => setConfirmSlug(e.target.value)}
              placeholder={app.appSlug}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors font-mono"
              required
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all"
            >
              {isSubmitting ? 'Transferring...' : 'Confirm Ownership Transfer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
