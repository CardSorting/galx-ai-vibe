'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Mic, 
  MicOff,
  ArrowRight, 
  Check, 
  Zap, 
  Code2, 
  MessageSquare, 
  GitBranch, 
  BookOpen, 
  Cpu, 
  Layers, 
  Sliders, 
  Play, 
  Radio, 
  Terminal,
  Activity,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  Star,
  HelpCircle,
  ArrowUpRight,
  Copy,
  CheckCircle2,
  Lock,
  Workflow,
  Clock,
  Globe,
  Download,
  Share2,
  ExternalLink,
  Laptop,
  Maximize2,
  Monitor,
  RefreshCw,
  Search,
  Send,
  Wand2
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { VibecodingStudio } from '@/components/Vibecoding/VibecodingStudio';
import { ToastHUD } from '@/components/Vibecoding/ToastHUD';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

function VibecodingSaasLandingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isListening, setIsListening] = useState(false);
  const [inputPrompt, setInputPrompt] = useState(searchParams?.get('prompt') || '');
  const [activeStack, setActiveStack] = useState<'react' | 'next' | 'tailwind'>('react');
  const [compilationStatus, setCompilationStatus] = useState<'IDLE' | 'COMPILING' | 'READY'>('READY');
  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'vfs'>('preview');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [copiedCommand, setCopiedCommand] = useState(false);

  const samplePrompts = [
    { text: "Build a sleek Web Audio synthesizer with VU meters & glass dials", type: "voice" },
    { text: "Create an AI SaaS landing page with dark mode and pricing matrix", type: "text" },
    { text: "Build a real-time analytics dashboard with WebSockets updates", type: "voice" },
    { text: "Generate an e-commerce store with animated cart drawer & checkout", type: "text" }
  ];

  const handlePromptSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const promptToUse = inputPrompt.trim() || "Create a Web Audio synthesizer with animated spectrum meters";
    setCompilationStatus('COMPILING');
    const sessionId = LumiUrlSchema.generateLegibleSessionSlug(promptToUse);
    setTimeout(() => {
      router.push(LumiUrlSchema.getStudioSessionUrl(sessionId, { prompt: promptToUse }));
    }, 400);
  };

  const handleSelectSample = (promptText: string) => {
    setInputPrompt(promptText);
    setIsListening(true);
    setCompilationStatus('COMPILING');

    setTimeout(() => {
      setCompilationStatus('READY');
      setIsListening(false);
      const sessionId = LumiUrlSchema.generateLegibleSessionSlug(promptText);
      router.push(LumiUrlSchema.getStudioSessionUrl(sessionId, { prompt: promptText }));
    }, 600);
  };

  const toggleVoiceMode = () => {
    setIsListening(!isListening);
    if (!isListening) {
      const defaultVoicePrompt = "Create a minimalist dark Web Audio synthesizer with animated spectrum meters...";
      setInputPrompt(defaultVoicePrompt);
      setCompilationStatus('COMPILING');
      setTimeout(() => {
        setCompilationStatus('READY');
        const sessionId = LumiUrlSchema.generateLegibleSessionSlug(defaultVoicePrompt);
        router.push(LumiUrlSchema.getStudioSessionUrl(sessionId, { prompt: defaultVoicePrompt }));
      }, 700);
    }
  };

  // Spacebar hotkey toggle for voice trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
        e.preventDefault();
        const sample = samplePrompts[Math.floor(Math.random() * samplePrompts.length)];
        handleSelectSample(sample.text);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const faqs = [
    {
      q: "How does voice-to-app generation work in GALX AI?",
      a: "Simply speak your prompt or feature request out loud. LUMI AI parses your spoken intent into precise React & TypeScript AST mutations in real time, updating the live WebContainer browser preview instantly."
    },
    {
      q: "Is GALX AI a web application or desktop software?",
      a: "GALX AI is a 100% web-based application hosted in the cloud. You can open it in any modern browser (Chrome, Safari, Edge, Arc) without downloading or installing any local files."
    },
    {
      q: "Can I use GALX without speaking out loud?",
      a: "Yes! You can type text prompts just like in bolt.new or v0.dev, or toggle the microphone whenever you want to speak your directives hands-free."
    },
    {
      q: "What frameworks and libraries are supported?",
      a: "GALX natively generates React, Next.js (App Router), Vite, Tailwind CSS, Lucide icons, Framer Motion, and TypeScript full-stack applications with WebContainer Node.js execution."
    },
    {
      q: "Can I export or deploy my generated web applications?",
      a: "Yes. You can deploy your app live to a .galx.app URL with 1 click, connect custom domains, export standalone clean ZIP source code, or push directly to GitHub."
    }
  ];

  const webSiteJsonLd = LumiUrlSchema.getWebSiteJsonLd();
  const softwareJsonLd = LumiUrlSchema.getSoftwareApplicationJsonLd();

  return (
    <div className="min-h-screen bg-[#07080B] text-slate-100 font-sans select-none overflow-x-hidden relative bg-grid-pattern">
      {/* SEO JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />

      <ToastHUD />
      {/* Background Lighting Vignettes */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[650px] bg-gradient-to-b from-amber-500/15 via-amber-500/5 to-transparent blur-[160px] pointer-events-none" />
      <div className="absolute top-[900px] left-0 w-[500px] h-[500px] bg-sky-500/5 blur-[180px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#07080B]/85 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 p-[1px] shadow-lg shadow-amber-500/10 flex items-center justify-center">
              <div className="w-full h-full bg-[#090A0F] rounded-[7px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-400" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-white">
                GALX <span className="text-amber-400 font-mono">AI</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                INSTANT WEBCONTAINER V2.4
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-slate-300">
            <a href="#hero-console" className="hover:text-amber-400 transition-colors">Prompt Studio</a>
            <a href="#features" className="hover:text-amber-400 transition-colors">Platform Capabilities</a>
            <a href="#comparison" className="hover:text-amber-400 transition-colors">Comparison</a>
            <a href="#pricing" className="hover:text-amber-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-amber-400 transition-colors">FAQ</a>
            <a href="https://github.com/CardSorting/dreambeesai-vibe" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors font-mono">
              <GitBranch className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                router.push(LumiUrlSchema.getStudioSessionUrl(sessionId));
              }}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition shadow-md shadow-amber-500/20 flex items-center gap-2"
            >
              <span>Start Building Free</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Bolt.new / Lovable Style Hero Section */}
      <section id="hero-console" className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center relative z-10 space-y-8">
        {/* Micro-Badge */}
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#0E1017] border border-amber-500/30 text-amber-300 text-xs font-mono shadow-xl backdrop-blur-md">
          <Wand2 className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>GALX 2.0 • VOICE-POWERED INSTANT WEB APP GENERATOR</span>
        </div>

        {/* Hero Title */}
        <div className="space-y-3 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            What do you want to <br />
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent">
              speak into existence?
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
            Prompt by voice or text. Watch full-stack web applications build, evolve, and deploy live in your browser in seconds.
          </p>
        </div>

        {/* Bolt.new Style Interactive Hero Prompt & Voice Input Box */}
        <div className="max-w-3xl mx-auto pt-2">
          <form onSubmit={handlePromptSubmit} className="glass-panel rounded-2xl border border-white/15 p-4 sm:p-5 space-y-4 shadow-2xl relative overflow-hidden text-left">
            {/* Top Bar Tech Selector Pills */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">STACK:</span>
                <div className="flex items-center gap-1 bg-[#050608] p-1 rounded-md border border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setActiveStack('react')}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition ${activeStack === 'react' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                  >
                    React + Vite
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStack('next')}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition ${activeStack === 'next' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                  >
                    Next.js 16
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  compilationStatus === 'COMPILING' 
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse' 
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {compilationStatus === 'COMPILING' ? '⚡ COMPILING VFS...' : '✓ ENGINE READY'}
                </span>
              </div>
            </div>

            {/* Main Prompt Textarea & Voice Button Box */}
            <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <textarea
                  rows={2}
                  value={inputPrompt}
                  onChange={(e) => setInputPrompt(e.target.value)}
                  placeholder="Describe the web app you want to build or speak out loud..."
                  className="w-full bg-[#050608] text-white placeholder-slate-500 text-sm p-3.5 rounded-xl border border-white/[0.1] focus:border-amber-400/60 focus:outline-none focus:ring-1 focus:ring-amber-400/40 resize-none font-sans leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0 justify-end">
                {/* Voice Orb Trigger Button */}
                <button
                  type="button"
                  onClick={toggleVoiceMode}
                  className={`p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-center ${
                    isListening 
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/30 animate-pulse' 
                      : 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 border-white/[0.1]'
                  }`}
                  title="Toggle Voice Input (or press Space)"
                >
                  <Mic className={`w-5 h-5 ${isListening ? 'animate-bounce' : ''}`} />
                </button>

                {/* Generate Button */}
                <button
                  type="submit"
                  className="px-5 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition shadow-lg shadow-amber-500/20 flex items-center gap-2"
                >
                  <span>Generate App</span>
                  <Zap className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Audio Wave Bar Indicator when Voice Active */}
            {isListening && (
              <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg text-xs font-mono text-amber-300">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 animate-pulse text-amber-400" />
                  <span>STREAMING SPOKEN INTENT: "Building Web Audio Synthesizer..."</span>
                </div>
                <div className="flex items-end gap-1 h-4">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className={`w-1 bg-amber-400 rounded-t animate-wave-${(i % 5) + 1}`} />
                  ))}
                </div>
              </div>
            )}

            {/* Quick Starter Prompt Chips */}
            <div className="space-y-2 pt-1 border-t border-white/[0.06]">
              <span className="text-[11px] font-mono text-slate-400">TRY THESE POPULAR SPOKEN PROMPTS:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {samplePrompts.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSample(item.text)}
                    className="text-left px-3 py-2 rounded-lg bg-white/[0.03] hover:bg-amber-500/10 border border-white/[0.06] hover:border-amber-500/30 text-xs text-slate-300 hover:text-amber-200 transition-all font-medium flex items-center justify-between group"
                  >
                    <span className="truncate pr-2">{item.text}</span>
                    {item.type === 'voice' ? (
                      <Mic className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>

        {/* Bolt.new / Replit Style Interactive Browser Workbench Preview Mockup */}
        <div className="pt-6 max-w-4xl mx-auto">
          <div className="rounded-2xl border border-white/10 bg-[#0A0C12] overflow-hidden shadow-2xl text-left">
            {/* Browser Top Window Bar */}
            <div className="bg-[#0D0F17] px-4 py-3 border-b border-white/[0.08] flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span className="text-slate-500 ml-2">galx.app/studio/demo-app</span>
              </div>

              {/* View Switcher Tabs */}
              <div className="flex items-center gap-1 bg-[#050608] p-1 rounded-md border border-white/[0.06]">
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition ${activeTab === 'preview' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Live Preview</span>
                </button>
                <button
                  onClick={() => setActiveTab('code')}
                  className={`px-3 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition ${activeTab === 'code' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Code Diff</span>
                </button>
                <button
                  onClick={() => setActiveTab('vfs')}
                  className={`px-3 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition ${activeTab === 'vfs' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>WebContainer</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-emerald-400 text-[11px] font-mono flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> 60 FPS
                </span>
              </div>
            </div>

            {/* Tab Content Display */}
            <div className="p-6 h-72 bg-[#050608] flex items-center justify-center relative">
              {activeTab === 'preview' && (
                <div className="w-full h-full rounded-xl border border-white/[0.08] bg-[#0A0C14] p-6 flex flex-col justify-between relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-amber-400" />
                      <span className="font-bold text-sm text-white">AudioSynth Studio v2.4</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                      GENERATED IN 1.2s
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 my-2">
                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 block">OSCILLATOR 1</span>
                      <span className="text-amber-400 font-mono font-bold text-sm">SAWTOOTH 440Hz</span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 block">FILTER CUTOFF</span>
                      <span className="text-sky-400 font-mono font-bold text-sm">2.4 kHz</span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 block">REVERB MIX</span>
                      <span className="text-emerald-400 font-mono font-bold text-sm">45% DECAY</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2 border-t border-white/[0.06]">
                    <span>[SPOKEN DIRECTIVE APPLIED]: "Added glass dials and frequency response curve"</span>
                    <button 
                      onClick={() => {
                        const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                        router.push(LumiUrlSchema.getStudioSessionUrl(sessionId));
                      }}
                      className="text-amber-400 font-bold hover:underline flex items-center gap-1"
                    >
                      Open Full App <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'code' && (
                <div className="w-full h-full rounded-xl border border-white/[0.08] bg-[#050608] p-4 font-mono text-xs text-slate-300 space-y-2 overflow-y-auto text-left">
                  <div className="text-slate-500 border-b border-white/[0.06] pb-2">// Generated React + TypeScript Component (SessionVfs Node #0412)</div>
                  <div className="text-emerald-400">+ import React, &#123; useState, useEffect &#125; from 'react';</div>
                  <div className="text-emerald-400">+ import &#123; WebAudioEngine &#125; from './audioEngine';</div>
                  <div className="text-amber-300">export function AudioSynth() &#123;</div>
                  <div className="pl-4 text-slate-200">  const [cutoff, setCutoff] = useState(2400);</div>
                  <div className="pl-4 text-emerald-400">+ return &lt;SynthCanvas cutoff=&#123;cutoff&#125; theme="obsidian" /&gt;;</div>
                  <div className="text-amber-300">&#125;</div>
                </div>
              )}

              {activeTab === 'vfs' && (
                <div className="w-full h-full rounded-xl border border-white/[0.08] bg-[#050608] p-4 font-mono text-xs text-slate-300 space-y-2 text-left">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-white/[0.06] pb-2">
                    <span>WebContainer Terminal Stream</span>
                    <span className="text-emerald-400">Node v20.11.0</span>
                  </div>
                  <div className="text-slate-400">&gt; vite dev --port 3000</div>
                  <div className="text-emerald-400">  ✓ VFS AST compilation ready in 0.41ms</div>
                  <div className="text-sky-400">  ➜ Local: http://localhost:3000/</div>
                  <div className="text-amber-400">  ⚡ Continuous LUMI voice websocket connected (44.1kHz audio stream)</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Platform Telemetry Metrics */}
        <div id="benchmarks" className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="p-4 rounded-xl glass-card text-center space-y-1">
            <span className="block text-2xl font-mono font-bold text-amber-400">0.41 ms</span>
            <span className="text-xs text-slate-400 font-medium">AST Code Mutation Latency</span>
          </div>

          <div className="p-4 rounded-xl glass-card text-center space-y-1">
            <span className="block text-2xl font-mono font-bold text-sky-400">100%</span>
            <span className="text-xs text-slate-400 font-medium">Browser WebContainer Native</span>
          </div>

          <div className="p-4 rounded-xl glass-card text-center space-y-1">
            <span className="block text-2xl font-mono font-bold text-emerald-400">1-Click</span>
            <span className="text-xs text-slate-400 font-medium">Cloud Permalinks & Deploy</span>
          </div>

          <div className="p-4 rounded-xl glass-card text-center space-y-1">
            <span className="block text-2xl font-mono font-bold text-indigo-400">ZIP / Git</span>
            <span className="text-xs text-slate-400 font-medium">Clean Source Code Export</span>
          </div>
        </div>
      </section>

      {/* Lovable & bolt.new Platform Capability Showcase */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-wider text-amber-400">PLATFORM CAPABILITIES</span>
          <h2 className="text-3xl font-extrabold text-white">
            Built for Spoken Full-Stack Web Development
          </h2>
          <p className="text-sm text-slate-400 font-normal">
            A complete web application studio that evolves continuously as you speak.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 rounded-2xl glass-card space-y-4">
            <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Continuous Spoken Dialogue</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              Speak feature additions naturally. LUMI updates the React UI, state hooks, and API endpoints without breaking existing context.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-card space-y-4">
            <div className="w-10 h-10 rounded-xl bg-sky-400/10 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Sub-Millisecond Code AST Diffing</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              Instead of slow full-page cloud re-renders, SessionVfs applies line-by-line AST node mutations directly in memory.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-card space-y-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Instant 1-Click Deployment</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              Publish your web application live with a custom subdomain URL, mobile QR code pairing, or export clean standalone ZIP source code.
            </p>
          </div>
        </div>
      </section>

      {/* Comparison Section: GALX vs Other AI Builders */}
      <section id="comparison" className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto relative z-10 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-wider text-amber-400">THE GALX ADVANTAGE</span>
          <h2 className="text-3xl font-extrabold text-white">
            How GALX Compares
          </h2>
          <p className="text-sm text-slate-400 font-normal">
            Combining the speed of WebContainers with real-time spoken voice orchestration.
          </p>
        </div>

        <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse text-xs font-sans">
            <thead>
              <tr className="bg-[#0D0F17] border-b border-white/[0.08] text-slate-400 font-mono">
                <th className="p-4 font-medium">CAPABILITY</th>
                <th className="p-4 font-bold text-amber-400">GALX AI</th>
                <th className="p-4 font-medium">BOLT.NEW / LOVABLE</th>
                <th className="p-4 font-medium">TRADITIONAL PROMPTING</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-slate-300">
              <tr>
                <td className="p-4 font-bold text-white">Voice-First Orchestration</td>
                <td className="p-4 text-emerald-400 font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" /> Native 44.1kHz Voice Engine
                </td>
                <td className="p-4 text-slate-400">Text Prompt Only</td>
                <td className="p-4 text-slate-400">Text Prompt Only</td>
              </tr>
              <tr>
                <td className="p-4 font-bold text-white">AST Code Mutation Speed</td>
                <td className="p-4 text-emerald-400 font-bold">0.41ms Sub-ms AST Diffing</td>
                <td className="p-4 text-slate-400">3-10 Seconds Per Build</td>
                <td className="p-4 text-slate-400">10-25 Seconds Per Build</td>
              </tr>
              <tr>
                <td className="p-4 font-bold text-white">In-Browser Live Preview</td>
                <td className="p-4 text-emerald-400 font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" /> 60 FPS WebContainer
                </td>
                <td className="p-4 text-slate-300">WebContainer Preview</td>
                <td className="p-4 text-slate-400">Static Sandbox Preview</td>
              </tr>
              <tr>
                <td className="p-4 font-bold text-white">Clean Source Code Export</td>
                <td className="p-4 text-emerald-400 font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" /> Standalone ZIP & GitHub
                </td>
                <td className="p-4 text-slate-300">GitHub Sync</td>
                <td className="p-4 text-slate-400">Copy/Paste Code Only</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing Matrix (Bolt / Lovable SaaS Tiers) */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl font-extrabold text-white">
            Simple, Transparent Pricing
          </h2>
          <p className="text-sm text-slate-400 font-normal">
            Start building for free in your browser. Upgrade for cloud GPU acceleration and custom domain hosting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto text-left">
          {/* Free Starter */}
          <div className="p-6 rounded-2xl glass-card space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Starter</span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-white">$0</span>
                <span className="text-xs text-slate-400 font-medium">/ forever</span>
              </div>
              <p className="text-xs text-slate-400">Unlimited web app building in browser.</p>

              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Unlimited Spoken Intent Turns
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" /> WebContainer 60FPS Live Preview
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Clean ZIP & GitHub Code Export
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                router.push(LumiUrlSchema.getStudioSessionUrl(sessionId));
              }}
              className="w-full py-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-100 font-bold text-xs transition border border-white/[0.08]"
            >
              Start Free Building
            </button>
          </div>

          {/* Pro Plan */}
          <div className="p-6 rounded-2xl glass-panel-amber space-y-6 flex flex-col justify-between relative shadow-2xl">
            <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-mono font-bold uppercase tracking-wider shadow">
              RECOMMENDED
            </span>

            <div className="space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-300">Pro Builder</span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-white">$19</span>
                <span className="text-xs text-amber-200/80 font-medium">/ month</span>
              </div>
              <p className="text-xs text-amber-100/70">Persistent cloud hosting & custom domains.</p>

              <ul className="space-y-2.5 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" /> Everything in Starter Plan
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" /> Custom Domain & Subdomain Hosting
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" /> Mobile Wi-Fi QR Preview Pairing
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                router.push(LumiUrlSchema.getStudioSessionUrl(sessionId));
              }}
              className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition shadow-lg shadow-amber-500/20"
            >
              Launch Pro Studio
            </button>
          </div>

          {/* Team / Enterprise */}
          <div className="p-6 rounded-2xl glass-card space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Enterprise</span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-white">Custom</span>
              </div>
              <p className="text-xs text-slate-400">Team collaboration & dedicated containers.</p>

              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Dedicated Cloud GPU Clusters
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Custom LLM & Model Fine-Tuning
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" /> 24/7 SLA Engineering Support
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                router.push(LumiUrlSchema.getStudioSessionUrl(sessionId));
              }}
              className="w-full py-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-100 font-bold text-xs transition border border-white/[0.08]"
            >
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative z-10 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-wider text-amber-400">FREQUENTLY ASKED QUESTIONS</span>
          <h2 className="text-3xl font-extrabold text-white">
            Everything You Need to Know
          </h2>
        </div>

        <div className="space-y-4 text-left">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div 
                key={idx} 
                className="glass-card rounded-xl border border-white/[0.08] overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-white hover:text-amber-300 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-amber-400' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-300 leading-relaxed border-t border-white/[0.04]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* High-Converting Bottom CTA Lead Banner */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto relative z-10">
        <div className="glass-panel-amber rounded-3xl border border-amber-500/30 p-8 sm:p-12 text-center space-y-8 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-mono font-bold border border-amber-400/30">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>THE INSTANT VOICE WEB APP BUILDER</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Build Your Next Web App at the Speed of Sound.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base font-normal leading-relaxed">
              No software installation required. Open your browser and start speaking.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <button
              onClick={() => {
                const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                router.push(LumiUrlSchema.getStudioSessionUrl(sessionId));
              }}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition shadow-xl shadow-amber-500/30 flex items-center justify-center gap-2 group"
            >
              <Mic className="w-4 h-4" />
              <span>Start Building Free</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-mono pt-4 border-t border-white/[0.08]">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 100% Free Starter Plan</span>
            <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-amber-400" /> In-Browser WebContainer</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> Standalone Code Export</span>
          </div>
        </div>
      </section>

      {/* Expansive Studio Footer Navigation */}
      <footer className="border-t border-white/[0.08] bg-[#040507] pt-16 pb-12 px-4 sm:px-6 lg:px-8 relative z-10 text-left">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand & Status Column */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 p-[1px] shadow-lg shadow-amber-500/10 flex items-center justify-center">
                <div className="w-full h-full bg-[#090A0F] rounded-[7px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
              </div>
              <span className="font-bold text-lg tracking-tight text-white">
                GALX <span className="text-amber-400 font-mono">AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              The instant voice-powered web application builder. Generate, evolve, and deploy React & Next.js apps live in your browser.
            </p>
            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-mono text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>ALL SYSTEMS OPERATIONAL • WEBCONTAINER v2.4</span>
              </div>
            </div>
          </div>

          {/* Column 2: Product & Studio */}
          <div className="md:col-span-2 space-y-3">
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider block">PRODUCT</span>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#hero-console" className="hover:text-amber-400 transition">Prompt Studio</a></li>
              <li><a href="#features" className="hover:text-amber-400 transition">Voice Engine</a></li>
              <li><a href="#benchmarks" className="hover:text-amber-400 transition">SessionVfs Compiler</a></li>
              <li><a href="#comparison" className="hover:text-amber-400 transition">WebContainer Runtime</a></li>
              <li><a href="#pricing" className="hover:text-amber-400 transition">Studio Pricing</a></li>
            </ul>
          </div>

          {/* Column 3: Stacks & Frameworks */}
          <div className="md:col-span-3 space-y-3">
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider block">STACKS & TEMPLATES</span>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><span className="hover:text-amber-400 cursor-pointer transition">React 19 + Vite Studio</span></li>
              <li><span className="hover:text-amber-400 cursor-pointer transition">Next.js 16 App Router</span></li>
              <li><span className="hover:text-amber-400 cursor-pointer transition">Tailwind CSS Component Kits</span></li>
              <li><span className="hover:text-amber-400 cursor-pointer transition">Web Audio Synthesizer Apps</span></li>
              <li><span className="hover:text-amber-400 cursor-pointer transition">Real-time Analytics Dashboards</span></li>
            </ul>
          </div>

          {/* Column 4: Resources & Code */}
          <div className="md:col-span-3 space-y-3">
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider block">RESOURCES & CODE</span>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <a href="https://github.com/CardSorting/dreambeesai-vibe" target="_blank" rel="noreferrer" className="hover:text-amber-400 transition flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-amber-400" />
                  <span>GitHub Repository</span>
                </a>
              </li>
              <li>
                <a href="https://github.com/CardSorting/dreambeesai-vibe/tree/main/.wiki" target="_blank" rel="noreferrer" className="hover:text-amber-400 transition flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                  <span>Wiki & Architecture Guide</span>
                </a>
              </li>
              <li><a href="#faq" className="hover:text-amber-400 transition">Frequently Asked Questions</a></li>
              <li><span className="hover:text-amber-400 cursor-pointer transition">Changelog & Release Notes</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <p>© 2026 GALX AI. Instant Spoken Web Application Studio. MIT Licensed.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-300 cursor-pointer transition">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer transition">Terms of Service</span>
            <span className="hover:text-slate-300 cursor-pointer transition">Security & Trust</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function VibecodingSaasLandingPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#07080B]" />}>
      <VibecodingSaasLandingPageContent />
    </React.Suspense>
  );
}



