'use client';

import React, { useEffect, useState } from 'react';
import { 
  Zap, 
  Database, 
  Globe, 
  HardDrive, 
  Sparkles, 
  ArrowUpRight, 
  AlertTriangle,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export interface UsageLedgerState {
  monthlyBuildCount: number;
  monthlyBuildLimit: number;
  activeAppsCount: number;
  activeAppsLimit: number;
  customDomainsCount: number;
  customDomainsLimit: number;
  storageUsedBytes: number;
  storageLimitBytes: number;
}

export function SubscriptionUsageHUD() {
  const [loading, setLoading] = useState(true);
  const [planId, setPlanId] = useState<string>('starter');
  const [usage, setUsage] = useState<UsageLedgerState>({
    monthlyBuildCount: 0,
    monthlyBuildLimit: 10,
    activeAppsCount: 0,
    activeAppsLimit: 3,
    customDomainsCount: 0,
    customDomainsLimit: 0,
    storageUsedBytes: 0,
    storageLimitBytes: 524288000,
  });

  const fetchUsage = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/account/usage');
      if (res.ok) {
        const data = await res.json();
        if (data.usage) {
          setPlanId(data.planId || 'starter');
          setUsage({
            monthlyBuildCount: data.usage.monthly_build_count ?? 0,
            monthlyBuildLimit: data.usage.monthly_build_limit ?? 10,
            activeAppsCount: data.usage.active_apps_count ?? 0,
            activeAppsLimit: data.usage.active_apps_limit ?? 3,
            customDomainsCount: data.usage.custom_domains_count ?? 0,
            customDomainsLimit: data.usage.custom_domains_limit ?? 0,
            storageUsedBytes: data.usage.storage_used_bytes ?? 0,
            storageLimitBytes: data.usage.storage_limit_bytes ?? 524288000,
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch usage HUD metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsage();
  }, []);

  const buildPercent = Math.min(100, Math.round((usage.monthlyBuildCount / (usage.monthlyBuildLimit || 1)) * 100));
  const storagePercent = Math.min(100, Math.round((usage.storageUsedBytes / (usage.storageLimitBytes || 1)) * 100));
  const formatMB = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(0)}MB`;

  return (
    <div className="w-full bg-[#0d1017]/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl space-y-6 text-slate-100 relative overflow-hidden">
      {/* Glow accent */}
      <div className="absolute -top-20 -right-20 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>Subscription Usage Meter</span>
              <span className="px-2 py-0.5 text-[9px] font-mono font-extrabold uppercase rounded-md bg-amber-500 text-slate-950">
                {planId.toUpperCase()}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Live entitlement consumption and quotas</p>
          </div>
        </div>

        <button
          onClick={fetchUsage}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title="Refresh Usage"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Metrics Progress Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Metric 1: Monthly Build Credits */}
        <div className="p-4 bg-slate-950/80 border border-slate-800/80 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Monthly Build Credits</span>
            </span>
            <span className="font-mono text-slate-400">
              {usage.monthlyBuildCount} / {usage.monthlyBuildLimit}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              style={{ width: `${buildPercent}%` }}
              className={`h-full transition-all duration-500 ${
                buildPercent >= 90
                  ? 'bg-rose-500'
                  : buildPercent >= 70
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
            />
          </div>
        </div>

        {/* Metric 2: Storage Quota */}
        <div className="p-4 bg-slate-950/80 border border-slate-800/80 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-sky-400" />
              <span>Cloud Storage Quota</span>
            </span>
            <span className="font-mono text-slate-400">
              {formatMB(usage.storageUsedBytes)} / {formatMB(usage.storageLimitBytes)}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              style={{ width: `${storagePercent}%` }}
              className="h-full bg-sky-400 transition-all duration-500"
            />
          </div>
        </div>

        {/* Metric 3: Active Apps */}
        <div className="p-3.5 bg-slate-950/80 border border-slate-800/80 rounded-2xl flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-purple-400" />
            <span>Active App Slots</span>
          </span>
          <span className="text-xs font-mono font-extrabold text-amber-400">
            {usage.activeAppsCount} / {usage.activeAppsLimit}
          </span>
        </div>

        {/* Metric 4: Custom Domains */}
        <div className="p-3.5 bg-slate-950/80 border border-slate-800/80 rounded-2xl flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>Custom SSL Domains</span>
          </span>
          <span className="text-xs font-mono font-extrabold text-emerald-400">
            {usage.customDomainsCount} / {usage.customDomainsLimit}
          </span>
        </div>
      </div>

      {/* Footer Upgrade Prompt */}
      {planId === 'starter' && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs text-amber-200 font-medium">
              Upgrade to <strong>Pro Builder</strong> for 500 builds/mo & custom SSL domains!
            </span>
          </div>
          <a
            href={LumiUrlSchema.getCheckoutUrl('pro', 'annual')}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all shrink-0 flex items-center gap-1"
          >
            <span>Upgrade</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
