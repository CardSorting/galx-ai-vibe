'use client';

import React, { useState } from 'react';
import { AppOwnership, userOwnershipService, UserProfile } from '@/lib/lumi/user-ownership';

interface CollaboratorsModalProps {
  app: AppOwnership;
  isOpen: boolean;
  onClose: () => void;
  onAppUpdated: (updatedApp: AppOwnership) => void;
}

export function CollaboratorsModal({ app, isOpen, onClose, onAppUpdated }: CollaboratorsModalProps) {
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedRole, setSelectedRole] = useState<'editor' | 'viewer'>('editor');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const allUsers = userOwnershipService.getAllUsers();
  const availableUsers = allUsers.filter(
    (u) => u.username !== app.ownerUsername && !(app.collaborators || []).some((c) => c.username === u.username)
  );

  const handleAddCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedUser) {
      setError('Please select a user to add as collaborator.');
      return;
    }

    if (app.appId) {
      await userOwnershipService.addCollaboratorInSupabase(app.appId, selectedUser, selectedRole);
    }
    const updated = userOwnershipService.addCollaborator(app.ownerUsername, app.appSlug, selectedUser, selectedRole);
    if (updated) {
      onAppUpdated(updated);
      setSelectedUser('');
    } else {
      setError('Failed to add collaborator.');
    }
  };

  const handleRemoveCollaborator = async (username: string) => {
    if (app.appId) {
      await userOwnershipService.removeCollaboratorInSupabase(app.appId, username);
    }
    const updated = userOwnershipService.removeCollaborator(app.ownerUsername, app.appSlug, username);
    if (updated) {
      onAppUpdated(updated);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0f121c] border border-amber-500/30 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">👥</span>
            <h2 className="text-lg font-bold text-slate-100">App Collaborators & Co-Creators</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-lg font-bold w-7 h-7 rounded-full flex items-center justify-center hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Manage co-creators who have edit or view access to <strong className="text-amber-400 font-mono">@{app.ownerUsername}/{app.appSlug}</strong>.
        </p>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* Existing Collaborators List */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Collaborators</h4>
          {(!app.collaborators || app.collaborators.length === 0) ? (
            <div className="text-xs text-slate-500 italic bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              No co-creators added yet. Use the form below to invite team members.
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {app.collaborators.map((c) => (
                <div
                  key={c.username}
                  className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <img src={c.avatarUrl} alt={c.displayName} className="w-7 h-7 rounded-full object-cover border border-slate-700" />
                    <div>
                      <div className="font-bold text-slate-200">{c.displayName}</div>
                      <div className="text-[11px] text-amber-400 font-mono">@{c.username}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/30">
                      {c.role}
                    </span>
                    <button
                      onClick={() => handleRemoveCollaborator(c.username)}
                      className="text-rose-400 hover:text-rose-300 px-2 py-1 hover:bg-rose-500/10 rounded transition-colors font-bold"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Collaborator Form */}
        <form onSubmit={handleAddCollaborator} className="border-t border-slate-800 pt-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Invite Co-Creator</h4>

          <div className="grid grid-cols-3 gap-2">
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="col-span-2 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            >
              <option value="">Select User Handle...</option>
              {availableUsers.map((u) => (
                <option key={u.username} value={u.username}>
                  @{u.username} ({u.displayName})
                </option>
              ))}
            </select>

            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as any)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            >
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Done
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-all"
            >
              + Add Collaborator
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
