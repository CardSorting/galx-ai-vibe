'use client';

import React, { useState } from 'react';
import { Sparkles, Mic, ArrowRight, CheckCircle2, Zap, Code2, MessageSquare, GitBranch, BookOpen } from 'lucide-react';
import { VibecodingStudio } from '@/components/Vibecoding/VibecodingStudio';

export default function VibecodingSaasLandingPage() {
  const [isStudioStarted, setIsStudioStarted] = useState(false);

  if (isStudioStarted) {
    return <VibecodingStudio />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans select-none overflow-x-hidden relative">
      {/* Dark Ambient Gradient Glow Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-tr from-purple-600/20 via-indigo-600/20 to-sky-500/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-[650px] left-1/3 w-[650px] h-[450px] bg-gradient-to-tr from-indigo-600/15 via-purple-600/15 to-pink-500/15 rounded-full blur-[160px] pointer-events-none" />

      {/* Header Navigation */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-sky-400 p-0.5 shadow-lg flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-sky-300 animate-pulse" />
              </div>
            </div>
            <span className="font-black text-lg text-slate-100 tracking-tight flex items-center gap-2">
              DreamBees <span className="text-purple-400">AI</span>
              <span className="text-[10px] bg-purple-500/20 text-purple-300 font-mono font-bold px-2 py-0.5 rounded-full border border-purple-500/30">
                VIBECODING ERA
              </span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-300">
            <a href="#features" className="hover:text-purple-300 transition">Features</a>
            <a href="#demo" className="hover:text-purple-300 transition">Interactive Demo</a>
            <a href="#pricing" className="hover:text-purple-300 transition">Pricing</a>
            <a href="https://github.com/CardSorting/dreambeesai-vibe" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-purple-300 transition">
              <GitBranch className="w-4 h-4" /> GitHub
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsStudioStarted(true)}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-500 hover:from-purple-500 hover:to-sky-400 text-white font-extrabold text-xs transition-all duration-300 shadow-lg shadow-purple-500/20 hover:scale-105 active:scale-95 flex items-center gap-1.5"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Launch Voice Studio</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-center relative z-10 space-y-8">
        {/* Micro-Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-purple-500/40 text-purple-300 text-xs font-black shadow-xl backdrop-blur-md">
          <Zap className="w-4 h-4 text-sky-400 animate-pulse" />
          <span>⚡ DREAMBEES LABS • THE NEXT-GEN VIBECODING ERA</span>
        </div>

        {/* Hero Title */}
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-black text-slate-100 tracking-tight leading-[1.1]">
            Build web apps at the <br />
            <span className="bg-gradient-to-r from-purple-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
              speed of sound.
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
            Talk to LUMI AI Co-Pilot to generate, evolve, and deploy live 60FPS web applications directly on Apple Silicon in seconds.
          </p>
        </div>

        {/* 3D Voice Orb Hero Launcher */}
        <div className="pt-4 flex flex-col items-center justify-center space-y-4">
          <button
            onClick={() => setIsStudioStarted(true)}
            className="group relative p-10 rounded-full border-4 border-purple-500/40 bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 hover:border-purple-400 hover:scale-110 transition-all duration-500 shadow-2xl shadow-purple-500/30 focus:outline-none"
          >
            <div className="w-28 h-28 rounded-full bg-slate-950/80 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-inner group-hover:bg-slate-950/60 transition">
              <Mic className="w-12 h-12 text-purple-300 group-hover:scale-110 transition-transform animate-pulse" />
            </div>
            <span className="absolute inset-0 rounded-full border-2 border-purple-400/40 animate-ping" />
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsStudioStarted(true)}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-500 hover:from-purple-500 hover:to-sky-400 text-white font-black text-sm transition-all duration-300 shadow-xl shadow-purple-500/30 hover:scale-105 flex items-center gap-2"
            >
              <span>Start Speaking Your Idea</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <span className="text-xs text-slate-500 font-mono font-medium">
            or press [Spacebar] anytime to speak out loud
          </span>
        </div>

        {/* Social Proof Metrics Bar */}
        <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl text-center space-y-1">
            <span className="block text-2xl font-black text-purple-400">0.41ms</span>
            <span className="text-xs text-slate-400 font-semibold">Monolithic VFS</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl text-center space-y-1">
            <span className="block text-2xl font-black text-sky-400">100%</span>
            <span className="text-xs text-slate-400 font-semibold">Zero-GC Substrate</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl text-center space-y-1">
            <span className="block text-2xl font-black text-emerald-400">1,500+</span>
            <span className="text-xs text-slate-400 font-semibold">Context Tokens</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl text-center space-y-1">
            <span className="block text-2xl font-black text-indigo-400">60 FPS</span>
            <span className="text-xs text-slate-400 font-semibold">Live Metal Preview</span>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl font-black text-slate-100">
            Engineered for Autonomous Agentic Speed
          </h2>
          <p className="text-sm text-slate-400 font-medium">
            Combining pure spoken voice recognition, LUMI AI Co-Pilot messenger, and microsecond SessionVfs AST code mutations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-purple-500/50 transition-all duration-300 space-y-3 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-100">Conversational Spoken Discovery</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Engage in a spoken back-and-forth dialogue with LUMI AI. Every decision accumulates specs in a living context window ledger.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all duration-300 space-y-3 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-100">LUMI Floating AI Co-Pilot</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Floating AI PM co-pilot widget featuring 1-tap suggestion chips, voice microphone input, and ⌘K global hotkey.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-sky-500/50 transition-all duration-300 space-y-3 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-300">
              <Code2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-100">AST Code Diff Inspector</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Inspect line-by-line AST code modifications in SessionVfs live via Cursor/Vercel v0 style diff modal viewers on Pass Evolution cards.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl font-black text-slate-100">
            Simple, Transparent Pricing
          </h2>
          <p className="text-sm text-slate-400 font-medium">
            Start building for free on-device. Upgrade for cloud GPU acceleration and custom domain deployment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Community Tier */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">Community</span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-100">$0</span>
                <span className="text-xs text-slate-400 font-semibold">/forever</span>
              </div>
              <p className="text-xs text-slate-400">100% On-device macOS voice vibecoding studio.</p>

              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Unlimited Spoken Intent Turns
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> LUMI Floating AI Co-Pilot Widget
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> SessionVfs Sub-ms Compilation
                </li>
              </ul>
            </div>

            <button
              onClick={() => setIsStudioStarted(true)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs transition"
            >
              Start Community Building
            </button>
          </div>

          {/* Pro Builder Tier */}
          <div className="p-6 rounded-3xl bg-gradient-to-b from-purple-950/80 via-slate-900 to-indigo-950/80 border-2 border-purple-500/60 space-y-6 flex flex-col justify-between shadow-2xl relative">
            <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-purple-600 text-white text-[10px] font-black uppercase tracking-wider shadow">
              Most Popular
            </span>

            <div className="space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-purple-300">Pro Builder</span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-white">$19</span>
                <span className="text-xs text-purple-200 font-semibold">/month</span>
              </div>
              <p className="text-xs text-purple-200/90">Full cloud synchronization & custom domain hosting.</p>

              <ul className="space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Everything in Community Tier
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Immutable Version Snapshot Permalinks
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Mobile Wi-Fi Local QR Pairing
                </li>
              </ul>
            </div>

            <button
              onClick={() => setIsStudioStarted(true)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-500 hover:from-purple-500 hover:to-sky-400 text-white font-black text-xs transition shadow-lg"
            >
              Launch Pro Studio
            </button>
          </div>

          {/* Sovereign Enterprise Tier */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">Enterprise</span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-100">Custom</span>
              </div>
              <p className="text-xs text-slate-400">Sovereign agentic deployment for organizations.</p>

              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Dedicated Metal GPU Clusters
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> On-Premises BroccoliDB Substrate
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 24/7 SLA Engineering Support
                </li>
              </ul>
            </div>

            <button
              onClick={() => setIsStudioStarted(true)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs transition"
            >
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-10 px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 space-y-4">
        <div className="flex items-center justify-center gap-6 font-semibold">
          <a href="https://github.com/CardSorting/dreambeesai-vibe" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition flex items-center gap-1">
            <GitBranch className="w-4 h-4" /> GitHub Repository
          </a>
          <a href="https://github.com/CardSorting/dreambeesai-vibe/tree/main/.wiki" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition flex items-center gap-1">
            <BookOpen className="w-4 h-4" /> Wiki Knowledge Substrate
          </a>
        </div>
        <p>© 2026 DreamBees AI. Built for macOS Apple Silicon. MIT Licensed.</p>
      </footer>
    </div>
  );
}
