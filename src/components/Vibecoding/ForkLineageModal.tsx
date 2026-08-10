'use client';

import React from 'react';
import Link from 'next/link';
import { AppOwnership, userOwnershipService } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

interface ForkLineageModalProps {
  app: AppOwnership;
  isOpen: boolean;
  onClose: () => void;
}

export function ForkLineageModal({ app, isOpen, onClose }: ForkLineageModalProps) {
  if (!isOpen) return null;

  const lineage = userOwnershipService.getForkTree(app.ownerUsername, app.appSlug);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0f121c] border border-amber-500/30 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🌳</span>
            <h2 className="text-lg font-bold text-slate-100">App Fork Lineage & Provenance Tree</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-lg font-bold w-7 h-7 rounded-full flex items-center justify-center hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Lineage provenance tree for <strong className="text-amber-400 font-mono">@{app.ownerUsername}/{app.appSlug}</strong>.
        </p>

        {/* Provenance Tree Nodes */}
        <div className="space-y-4 relative before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-800">
          {/* Parent Node */}
          {lineage?.parent ? (
            <div className="relative z-10 flex items-center gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-xl ml-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-amber-500/40 flex items-center justify-center text-xs">
                ⬆️
              </div>
              <div className="flex-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Parent Origin</div>
                <Link
                  href={LumiUrlSchema.getUserAppUrl(lineage.parent.ownerUsername, lineage.parent.appSlug)}
                  className="font-bold text-slate-200 hover:text-amber-300 text-sm"
                >
                  {lineage.parent.title}
                </Link>
                <div className="text-xs text-slate-400 font-mono">@{lineage.parent.ownerUsername}/{lineage.parent.appSlug}</div>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl ml-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs text-emerald-400 font-bold">
                🌱
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Original Root App</div>
                <div className="text-xs text-slate-300">This application was synthesized as an original root project.</div>
              </div>
            </div>
          )}

          {/* Current Node */}
          <div className="relative z-10 flex items-center gap-3 bg-amber-500/10 border border-amber-500/40 p-3.5 rounded-xl ml-2 shadow-lg shadow-amber-500/10">
            <img src={app.ownerAvatarUrl} alt={app.ownerDisplayName} className="w-9 h-9 rounded-full object-cover border border-amber-400" />
            <div className="flex-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Active Stage (You are viewing)</div>
              <div className="font-extrabold text-slate-100 text-sm">{app.title}</div>
              <div className="text-xs text-amber-300 font-mono">@{app.ownerUsername}/{app.appSlug}</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950 uppercase">Current</span>
          </div>

          {/* Children Remixes Nodes */}
          <div className="ml-6 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Child Remix Forks ({lineage?.children.length || 0})</div>

            {(!lineage?.children || lineage.children.length === 0) ? (
              <div className="text-xs text-slate-500 italic bg-slate-900/40 p-3 rounded-xl border border-slate-800/80">
                No descendant remixes created yet. Use the 'Remix & Fork' button to create a child fork!
              </div>
            ) : (
              lineage.children.map((child) => (
                <div key={child.appId} className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-xs">
                  <div className="flex items-center gap-2.5">
                    <img src={child.ownerAvatarUrl} alt={child.ownerDisplayName} className="w-6 h-6 rounded-full object-cover border border-slate-700" />
                    <div>
                      <Link href={LumiUrlSchema.getUserAppUrl(child.ownerUsername, child.appSlug)} className="font-bold text-slate-200 hover:text-amber-400">
                        {child.title}
                      </Link>
                      <div className="text-[11px] text-slate-400 font-mono">@{child.ownerUsername}/{child.appSlug}</div>
                    </div>
                  </div>

                  <Link href={LumiUrlSchema.getUserAppUrl(child.ownerUsername, child.appSlug)} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold">
                    View ↗
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors">
            Close Provenance View
          </button>
        </div>
      </div>
    </div>
  );
}
