'use client';

import React, { useState } from 'react';
import { 
  Check, 
  Sparkles, 
  Zap, 
  ShieldCheck, 
  Globe, 
  Download, 
  ArrowRight, 
  HelpCircle, 
  ChevronDown,
  Layers,
  Cpu,
  Flame,
  CheckCircle2,
  X
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

interface InteractivePricingMatrixProps {
  onSelectPlan?: (planId: string) => void;
}

export function InteractivePricingMatrix({ onSelectPlan }: InteractivePricingMatrixProps) {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [showComparisonTable, setShowComparisonTable] = useState(false);

  const handlePlanClick = (planId: string) => {
    if (onSelectPlan) {
      onSelectPlan(planId);
    }
    router.push(LumiUrlSchema.getCheckoutUrl(planId, billingCycle));
  };

  const featureComparison = [
    {
      category: 'Core AI & Vibecoding Engine',
      features: [
        { name: 'Voice & Text Prompting', starter: 'Unlimited', pro: 'Unlimited', enterprise: 'Unlimited + Custom DSL' },
        { name: 'AST Code Mutation Speed', starter: 'Standard (300ms)', pro: 'Priority (&lt;100ms)', enterprise: 'Dedicated GPU (&lt;50ms)' },
        { name: 'WebContainer Browser Preview', starter: '60FPS Node VFS', pro: '60FPS Node VFS', enterprise: 'High-Concurrency Nodes' },
        { name: 'Multi-Turn Buildspec Ledger', starter: 'Last 10 turns', pro: 'Unlimited history', enterprise: 'Unlimited + Version Control' },
      ],
    },
    {
      category: 'Database & Security',
      features: [
        { name: 'Supabase Postgres Integration', starter: 'Community Sandbox', pro: 'Full Live Sync', enterprise: 'Dedicated DB Instances' },
        { name: 'Row Level Security (RLS)', starter: 'Standard Policies', pro: 'Paranoid Auto-RLS', enterprise: 'Custom Enterprise RLS' },
        { name: 'TypeScript Database Auto-Typing', starter: 'Manual sync', pro: '1-Click Auto-Gen', enterprise: 'CI/CD Automated Sync' },
      ],
    },
    {
      category: 'Hosting & Deployment',
      features: [
        { name: 'Global CDN ETag Caching', starter: 'Sub-50ms', pro: 'Sub-20ms Zero-Egress', enterprise: 'Custom Edge Routing' },
        { name: 'Custom Subdomains (*.galx.app)', starter: 'Random Slug', pro: 'Custom Handle Slug', enterprise: 'Unlimited Subdomains' },
        { name: 'Custom Apex Domain & SSL', starter: '❌', pro: 'Included (1 Domain)', enterprise: 'Unlimited Domains' },
        { name: 'Mobile QR Code Pairing', starter: 'Basic View', pro: 'Live Wi-Fi Sync', enterprise: 'Multi-Device Matrix' },
      ],
    },
    {
      category: 'Export & Code Ownership',
      features: [
        { name: 'Standalone Source Code ZIP Export', starter: 'Standard Export', pro: 'Clean Modular Bundle', enterprise: 'Custom Monorepo Export' },
        { name: 'GitHub Direct Repository Sync', starter: 'Manual Push', pro: 'Automated 1-Click Sync', enterprise: 'Enterprise GitHub / GitLab' },
        { name: 'No Vendor Lock-in', starter: '✅ 100%', pro: '✅ 100%', enterprise: '✅ 100%' },
      ],
    },
  ];

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 space-y-12">
      {/* Header & Section Title */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>TRANSPARENT PRICING</span>
        </span>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
          Simple Plans for Builders & Teams
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed">
          Start building web applications for free. Upgrade whenever you're ready to ship to production with custom domains & live database sync.
        </p>

        {/* Interactive Billing Toggle */}
        <div className="pt-2">
          <div className="inline-flex items-center p-1.5 bg-[#0d1017] border border-slate-800 rounded-2xl shadow-xl relative">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                billingCycle === 'annual'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Annual Billing</span>
              <span className="px-2 py-0.5 text-[9px] font-mono font-extrabold rounded-full bg-slate-950 text-amber-400 border border-amber-500/30">
                SAVE 20%
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        {/* Tier 1: Starter Free */}
        <div className="bg-[#0d1017]/90 border border-slate-800/90 rounded-3xl p-8 space-y-6 flex flex-col justify-between backdrop-blur-xl hover:border-slate-700 transition-all text-left">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-400">Starter Free</span>
              <span className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 font-bold">
                PROTOTYPE
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-black text-slate-100 tracking-tight">$0</span>
                <span className="text-xs text-slate-400 font-medium">/ forever</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Perfect for hobbyists, side projects, and experimenting with AI voice prompts.
              </p>
            </div>

            <ul className="space-y-3 text-xs text-slate-300 pt-4 border-t border-slate-800/80">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Unlimited Voice & Text Prompting</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>WebContainer 60FPS Browser Preview</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>React 19 + Next.js App Router Export</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>1 Active Sandbox Session</span>
              </li>
              <li className="flex items-start gap-2.5 text-slate-500">
                <X className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                <span>Custom SSL Domains</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handlePlanClick('starter')}
            className="w-full py-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-800/90 text-slate-200 hover:text-amber-400 font-bold text-xs transition-all shadow-md"
          >
            Start Free Building
          </button>
        </div>

        {/* Tier 2: Pro Builder (Featured / Recommended) */}
        <div className="bg-gradient-to-b from-[#141824] via-[#0d1017] to-[#0d1017] border-2 border-amber-500/70 rounded-3xl p-8 space-y-6 flex flex-col justify-between shadow-2xl shadow-amber-500/10 relative text-left group">
          {/* Recommended Badge */}
          <span className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 text-[10px] font-mono font-black uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center gap-1">
            <Sparkles className="w-3 h-3 fill-slate-950" />
            <span>MOST POPULAR</span>
          </span>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-amber-400">Pro Builder</span>
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-300 font-bold">
                PRODUCTION
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-5xl font-black text-slate-100 tracking-tight">
                  {billingCycle === 'monthly' ? '$19' : '$15'}
                </span>
                <span className="text-xs text-slate-400 font-medium">/ month</span>
              </div>
              <p className="text-xs text-amber-200/80 font-mono">
                {billingCycle === 'annual' ? 'Billed annually ($180/year) — Save $48!' : 'Billed monthly. Switch to annual to save 20%.'}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                For creators & developers shipping live apps with custom domains & Supabase DB sync.
              </p>
            </div>

            <ul className="space-y-3 text-xs text-slate-200 pt-4 border-t border-slate-800/80">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="font-semibold text-slate-100">Everything in Starter Free</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Custom Subdomains & Custom SSL Domain Links</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Supabase Live Auth & Postgres DB Integration</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Mobile Wi-Fi QR Code Live Preview Pairing</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Priority AST Compilation Queue (&lt;100ms)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Standalone Clean ZIP Export & GitHub Sync</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handlePlanClick('pro')}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs tracking-wider shadow-xl shadow-amber-500/25 transition-all flex items-center justify-center gap-2 group-hover:scale-[1.02]"
          >
            <span>Launch Pro Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Tier 3: Enterprise */}
        <div className="bg-[#0d1017]/90 border border-slate-800/90 rounded-3xl p-8 space-y-6 flex flex-col justify-between backdrop-blur-xl hover:border-slate-700 transition-all text-left">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-400">Enterprise</span>
              <span className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-mono text-cyan-400 font-bold">
                SCALE
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-black text-slate-100 tracking-tight">Custom</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Dedicated cloud clusters, custom LLM fine-tuning, and enterprise SLA support.
              </p>
            </div>

            <ul className="space-y-3 text-xs text-slate-300 pt-4 border-t border-slate-800/80">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span className="font-semibold text-slate-100">Everything in Pro Builder</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Dedicated Cloud GPU AST Inference Nodes</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Custom LLM Fine-Tuning & Prompt DSL</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>SSO / SAML Auth & Team Permissions</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>24/7 SLA Engineering Support</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handlePlanClick('enterprise')}
            className="w-full py-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-200 font-bold text-xs transition-all shadow-md"
          >
            Contact Sales
          </button>
        </div>
      </div>

      {/* Feature Comparison Matrix Toggle */}
      <div className="pt-4 text-center">
        <button
          onClick={() => setShowComparisonTable(!showComparisonTable)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 text-xs font-bold text-slate-300 hover:text-amber-400 transition-all shadow-lg"
        >
          <span>{showComparisonTable ? 'Hide Detailed Feature Comparison' : 'Compare All Features & Limits'}</span>
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showComparisonTable ? 'rotate-180 text-amber-400' : ''}`} />
        </button>
      </div>

      {/* Expandable Comparison Table */}
      {showComparisonTable && (
        <div className="bg-[#0b0e14] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8 animate-in fade-in duration-200 text-left overflow-x-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-100">Detailed Plan Comparison</h3>
              <p className="text-xs text-slate-400">Complete breakdown of engine capabilities, hosting, and backend integrations.</p>
            </div>
            <span className="text-xs font-mono text-amber-400 font-bold hidden sm:inline">GALX 2.0 Spec Matrix</span>
          </div>

          <div className="space-y-8 min-w-[600px]">
            {featureComparison.map((cat, idx) => (
              <div key={idx} className="space-y-3">
                <h4 className="text-xs font-mono font-extrabold uppercase tracking-widest text-amber-400 border-b border-slate-800/80 pb-2">
                  {cat.category}
                </h4>
                <div className="divide-y divide-slate-800/40">
                  {cat.features.map((feat, fIdx) => (
                    <div key={fIdx} className="grid grid-cols-4 py-2.5 text-xs">
                      <span className="text-slate-300 font-medium">{feat.name}</span>
                      <span className="text-slate-400 font-mono text-center">{feat.starter}</span>
                      <span className="text-amber-300 font-mono text-center font-bold">{feat.pro}</span>
                      <span className="text-cyan-400 font-mono text-center">{feat.enterprise}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
