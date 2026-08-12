'use client';

import React, { useState, useEffect, Suspense } from 'react';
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
  Wand2,
  CheckSquare,
  Flame,
  Layers3,
  Server,
  Database
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ToastHUD } from '@/components/Vibecoding/ToastHUD';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';
import { useAuth } from '@/components/auth/AuthProvider';
import { InteractivePricingMatrix } from '@/components/Vibecoding/InteractivePricingMatrix';

function VibecodingSaasLandingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [isListening, setIsListening] = useState(false);
  const [inputPrompt, setInputPrompt] = useState(searchParams?.get('prompt') || '');
  const [compilationStatus, setCompilationStatus] = useState<'IDLE' | 'COMPILING' | 'READY'>('READY');
  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'vfs'>('preview');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [copiedCommand, setCopiedCommand] = useState(false);

  const samplePrompts = [
    { text: "Build a sleek Web Audio synthesizer with VU meters & glass dials", icon: "🎵" },
    { text: "Create an AI SaaS landing page with dark mode and pricing matrix", icon: "⚡" },
    { text: "Build a real-time analytics dashboard with WebSockets updates", icon: "📊" },
    { text: "Generate an e-commerce store with animated cart drawer & checkout", icon: "🛍️" }
  ];

  const launchStudio = (targetUrl: string) => {
    if (!user) {
      router.push(LumiUrlSchema.getSignupUrl(targetUrl));
    } else {
      router.push(targetUrl);
    }
  };

  const handlePromptSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const promptToUse = inputPrompt.trim() || "Create a Web Audio synthesizer with animated spectrum meters";
    setCompilationStatus('COMPILING');
    const sessionId = LumiUrlSchema.generateLegibleSessionSlug(promptToUse);
    const targetUrl = LumiUrlSchema.getStudioSessionUrl(sessionId, { prompt: promptToUse });
    setTimeout(() => {
      launchStudio(targetUrl);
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
      const targetUrl = LumiUrlSchema.getStudioSessionUrl(sessionId, { prompt: promptText });
      launchStudio(targetUrl);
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
        const targetUrl = LumiUrlSchema.getStudioSessionUrl(sessionId, { prompt: defaultVoicePrompt });
        launchStudio(targetUrl);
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

  return (
    <div className="min-h-screen bg-[#08090C] text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950 overflow-x-hidden relative">
      {/* Toast HUD notifications */}
      <ToastHUD />

      {/* Ambient background glow accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-gradient-to-b from-amber-500/15 via-orange-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-96 left-10 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-[1400px] right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370c_1px,transparent_1px),linear-gradient(to_bottom,#1f29370c_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none -z-10" />

      {/* 1. HERO SECTION */}
      <section className="pt-16 sm:pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-center relative z-10 space-y-8">
        {/* Announcement Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 text-amber-400 text-xs font-semibold shadow-lg shadow-amber-500/10 hover:border-amber-500/60 transition-all cursor-pointer">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <span className="font-mono uppercase tracking-widest text-[11px] font-extrabold text-amber-300">GALX 2.0 RELEASE</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-200">Instant Voice & Multimodal Vibecoding Engine</span>
          <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
        </div>

        {/* H1 Main Headline */}
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-100 tracking-tight leading-[1.1]">
            Build Full-Stack Web Apps <br />
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-orange-400 bg-clip-text text-transparent">
              at the Speed of Sound
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Describe your app idea out loud or in text. GALX AI orchestrates React, Next.js, Supabase, and WebContainers in real time with sub-second AST code mutations.
          </p>
        </div>

        {/* Hero Interactive Prompt Console Box */}
        <div className="max-w-2xl mx-auto w-full">
          <form onSubmit={handlePromptSubmit} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 rounded-3xl blur-md opacity-25 group-hover:opacity-40 transition duration-300" />
            <div className="relative bg-[#0d1017]/95 border border-slate-800 rounded-3xl p-3 sm:p-4 shadow-2xl backdrop-blur-2xl flex flex-col gap-3">
              <div className="flex items-center gap-3 px-2">
                <button
                  type="button"
                  onClick={toggleVoiceMode}
                  className={`p-3 rounded-2xl transition-all flex items-center justify-center ${
                    isListening
                      ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 animate-pulse'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20'
                  }`}
                  title={isListening ? "Listening... click to pause" : "Click to speak prompt"}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                <input
                  type="text"
                  value={inputPrompt}
                  onChange={(e) => setInputPrompt(e.target.value)}
                  placeholder="e.g. Build a Web Audio synth with spectrum analyzer & dark neon controls..."
                  className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none font-medium"
                />

                <button
                  type="submit"
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 shrink-0"
                >
                  <span>Vibecode</span>
                  <Wand2 className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Prompt Tags */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80 px-2">
                <span className="text-[11px] font-mono text-slate-500 uppercase font-bold">Try Prompt:</span>
                {samplePrompts.slice(0, 3).map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSample(sample.text)}
                    className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 hover:text-amber-300 hover:border-amber-500/30 transition-all truncate max-w-[220px]"
                  >
                    <span>{sample.icon}</span> <span className="truncate">{sample.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>

        {/* Primary / Secondary CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={() => {
              const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
              launchStudio(LumiUrlSchema.getStudioSessionUrl(sessionId));
            }}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-extrabold text-xs tracking-wide shadow-xl shadow-amber-500/20 transition-all flex items-center gap-2.5 group"
          >
            <span>Start Building Free</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <a
            href="#demo"
            className="px-6 py-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-100 font-bold text-xs transition-all flex items-center gap-2"
          >
            <Play className="w-4 h-4 text-amber-400 fill-amber-400/20" />
            <span>Watch 2-Min Demo</span>
          </a>
        </div>
      </section>

      {/* 2. ECOSYSTEM & SOCIAL PROOF LOGO WALL */}
      <section className="py-10 border-y border-slate-800/60 bg-[#06070a]/60 relative z-10">
        <div className="max-w-6xl mx-auto px-4 text-center space-y-4">
          <p className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-widest">
            POWERED BY PRODUCTION-GRADE OPEN STANDARDS & CLOUD ARCHITECTURE
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-75 grayscale hover:grayscale-0 transition-all">
            <span className="flex items-center gap-2 text-xs font-mono font-extrabold text-slate-300">
              <Zap className="w-4 h-4 text-amber-400" /> Next.js 16
            </span>
            <span className="flex items-center gap-2 text-xs font-mono font-extrabold text-slate-300">
              <Database className="w-4 h-4 text-emerald-400" /> Supabase
            </span>
            <span className="flex items-center gap-2 text-xs font-mono font-extrabold text-slate-300">
              <Flame className="w-4 h-4 text-orange-400" /> Cloudflare
            </span>
            <span className="flex items-center gap-2 text-xs font-mono font-extrabold text-slate-300">
              <Code2 className="w-4 h-4 text-sky-400" /> React 19
            </span>
            <span className="flex items-center gap-2 text-xs font-mono font-extrabold text-slate-300">
              <Cpu className="w-4 h-4 text-purple-400" /> WebContainers
            </span>
            <span className="flex items-center gap-2 text-xs font-mono font-extrabold text-slate-300">
              <Sliders className="w-4 h-4 text-cyan-400" /> Tailwind CSS
            </span>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE PRODUCT SHOWCASE / DEMO MOCKUP */}
      <section id="demo" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 space-y-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">THE VIBECODING EXPERIENCE</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
            See LUMI AI Mutate Code Live in Your Browser
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            No local setup or dev servers needed. Your app updates instantly inside a real WebContainer node.
          </p>
        </div>

        {/* Browser Showcase Mockup */}
        <div className="bg-[#0b0e14] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl shadow-amber-500/5">
          {/* Header Bar */}
          <div className="bg-[#08090c] border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono text-slate-400 ml-2 hidden sm:inline">app.galx.app/demo/audio-synth</span>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'preview' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Live Preview
              </button>
              <button
                onClick={() => setActiveTab('code')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'code' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                React AST Code
              </button>
              <button
                onClick={() => setActiveTab('vfs')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'vfs' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                WebContainer VFS
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-bold hidden md:inline">60FPS Active</span>
            </div>
          </div>

          {/* Canvas Window Content */}
          <div className="p-6 sm:p-10 min-h-[420px] flex items-center justify-center bg-[#07080b]">
            {activeTab === 'preview' && (
              <div className="w-full max-w-xl bg-slate-950 border border-amber-500/30 rounded-2xl p-6 shadow-2xl space-y-6 text-center relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Radio className="w-5 h-5 text-amber-400 animate-pulse" />
                    <span className="font-extrabold text-sm text-slate-100 font-mono">Web Audio Synthesizer V2</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                    AST ACTIVE
                  </span>
                </div>

                {/* Animated Spectrum Meter Visualizer */}
                <div className="h-28 bg-slate-900/90 rounded-xl border border-slate-800 p-4 flex items-end justify-between gap-1.5">
                  {[40, 70, 95, 60, 85, 30, 75, 90, 50, 65, 80, 100, 45, 85, 60, 90].map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className="w-full bg-gradient-to-t from-amber-500 to-orange-400 rounded-t transition-all duration-300"
                    />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-mono font-bold block mb-1">RESONANCE</span>
                    <span className="text-sm font-extrabold text-amber-400">8.4 kHz</span>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-mono font-bold block mb-1">PULSE WIDTH</span>
                    <span className="text-sm font-extrabold text-sky-400">64%</span>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-mono font-bold block mb-1">MASTER GAIN</span>
                    <span className="text-sm font-extrabold text-emerald-400">+3.2 dB</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'code' && (
              <div className="w-full h-full font-mono text-xs text-slate-300 space-y-2 overflow-x-auto text-left bg-slate-950 p-6 rounded-2xl border border-slate-800">
                <div className="text-slate-500 border-b border-slate-800 pb-2">// Generated React + TypeScript Component (AST Node #0412)</div>
                <div className="text-purple-400">export function <span className="text-amber-400">AudioSynthesizer</span>() &#123;</div>
                <div className="pl-4 text-slate-400">const [frequency, setFrequency] = useState(440);</div>
                <div className="pl-4 text-slate-400">const [waveType, setWaveType] = useState&lt;'sine' | 'square'&gt;('sine');</div>
                <div className="pl-4 text-slate-400">const audioCtx = useMemo(() =&gt; new AudioContext(), []);</div>
                <div className="pl-4 text-emerald-400">// LUMI AST Mutation applied in 180ms</div>
                <div className="pl-4 text-sky-400">return (</div>
                <div className="pl-8 text-slate-200">&lt;<span className="text-rose-400">div</span> className="synth-container"&gt;</div>
                <div className="pl-12 text-slate-300">&lt;<span className="text-rose-400">SpectrumVisualizer</span> freq=&#123;frequency&#125; /&gt;</div>
                <div className="pl-8 text-slate-200">&lt;/<span className="text-rose-400">div</span>&gt;</div>
                <div className="pl-4 text-sky-400">);</div>
                <div className="text-purple-400">&#125;</div>
              </div>
            )}

            {activeTab === 'vfs' && (
              <div className="w-full h-full font-mono text-xs text-slate-300 space-y-2 text-left bg-slate-950 p-6 rounded-2xl border border-slate-800">
                <div className="text-amber-400 font-bold border-b border-slate-800 pb-2 flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> WebContainer Node VFS Tree (/app)
                </div>
                <div className="text-slate-400">📁 src/</div>
                <div className="pl-4 text-slate-300">├── 📄 App.tsx</div>
                <div className="pl-4 text-slate-300">├── 📄 AudioEngine.ts</div>
                <div className="pl-4 text-slate-300">└── 📄 index.css</div>
                <div className="text-slate-400">📁 package.json</div>
                <div className="text-emerald-400 font-bold pt-2">⚡ Status: WebSockets sync online (0 latency)</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. VALUE PILLARS / FEATURE GRID */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">BUILT FOR HIGH-VELOCITY BUILDERS</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
            Everything You Need to Ship Ideas in Minutes
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Engineered with deep mechanical sympathy for modern web development standards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-[#0d1017]/80 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-amber-500/40 transition-all group backdrop-blur-xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Voice-Native Orchestration</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Speak your directives hands-free. GALX translates voice audio streams directly into AST node replacements without breaking flow.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-[#0d1017]/80 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-sky-500/40 transition-all group backdrop-blur-xl">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Sub-Second AST Code Mutations</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              No slow string regex rewrites. Code is parsed, transformed, and updated safely via Babel & TypeScript AST parsing.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-[#0d1017]/80 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-emerald-500/40 transition-all group backdrop-blur-xl">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Supabase Zero-Trust Security</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automated Row Level Security (RLS), Postgres migrations, atomic transactions, and automated TypeScript database types.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-[#0d1017]/80 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-purple-500/40 transition-all group backdrop-blur-xl">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">1-Click Global Deployment</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Deploy your web application globally to custom domains with zero bandwidth egress cost and sub-20ms loading speeds.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bg-[#0d1017]/80 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-orange-500/40 transition-all group backdrop-blur-xl">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Multi-Turn Refinement</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Refine your application across multiple conversational passes while preserving buildspec history and decision ledgers.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bg-[#0d1017]/80 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-cyan-500/40 transition-all group backdrop-blur-xl">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              <Download className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Clean Source Code Export</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Zero vendor lock-in. Download a complete standalone ZIP bundle or sync directly to GitHub at any time.
            </p>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS 3-STEP WORKFLOW */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 border-t border-slate-800/60 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">SIMPLE 3-STEP WORKFLOW</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
            From Idea to Live Web App in 3 Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          <div className="bg-[#0d1017]/90 border border-slate-800 rounded-3xl p-8 space-y-4 text-center relative z-10">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black text-sm flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
              01
            </div>
            <h3 className="text-base font-bold text-slate-100">Speak or Type Your Vision</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Describe your feature, layout, or complete application concept out loud or in text.
            </p>
          </div>

          <div className="bg-[#0d1017]/90 border border-slate-800 rounded-3xl p-8 space-y-4 text-center relative z-10">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black text-sm flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
              02
            </div>
            <h3 className="text-base font-bold text-slate-100">AI Mutates Code & Database</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              LUMI AI generates React UI, Tailwind styles, and Supabase database schemas automatically.
            </p>
          </div>

          <div className="bg-[#0d1017]/90 border border-slate-800 rounded-3xl p-8 space-y-4 text-center relative z-10">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black text-sm flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
              03
            </div>
            <h3 className="text-base font-bold text-slate-100">Test & Deploy 1-Click</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Test your app live in WebContainers and publish immediately to a live domain url.
            </p>
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE PRICING MATRIX */}
      <InteractivePricingMatrix
        onSelectPlan={(planId) => {
          const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
          launchStudio(LumiUrlSchema.getStudioSessionUrl(sessionId));
        }}
      />

      {/* 7. CUSTOMER TESTIMONIALS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative z-10 border-t border-slate-800/60 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">LOVED BY CREATORS</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
            What Builders Are Saying
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#0d1017]/90 border border-slate-800 rounded-3xl p-6 space-y-4 text-left">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              "Being able to dictate UI layout tweaks while watching the React code update live is like magic. I built an entire audio SaaS MVP in one afternoon."
            </p>
            <div className="flex items-center gap-3 pt-2">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                alt="Elena R."
                className="w-9 h-9 rounded-xl object-cover border border-amber-500/30"
              />
              <div>
                <h4 className="text-xs font-bold text-slate-100">Elena Rostova</h4>
                <p className="text-[10px] text-slate-500 font-mono">Founding Engineer @ VibeTech</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0d1017]/90 border border-slate-800 rounded-3xl p-6 space-y-4 text-left">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              "The automated Supabase RLS integration and clean TypeScript ZIP exports set GALX far apart from other AI code generators."
            </p>
            <div className="flex items-center gap-3 pt-2">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
                alt="Marcus K."
                className="w-9 h-9 rounded-xl object-cover border border-amber-500/30"
              />
              <div>
                <h4 className="text-xs font-bold text-slate-100">Marcus Chen</h4>
                <p className="text-[10px] text-slate-500 font-mono">Principal Architect @ CloudLabs</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0d1017]/90 border border-slate-800 rounded-3xl p-6 space-y-4 text-left">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              "Hands-free voice prompting in noisy environments actually works cleanly. The real-time WebContainer feedback cycle is unbeatable."
            </p>
            <div className="flex items-center gap-3 pt-2">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
                alt="Sarah L."
                className="w-9 h-9 rounded-xl object-cover border border-amber-500/30"
              />
              <div>
                <h4 className="text-xs font-bold text-slate-100">Sarah Jenkins</h4>
                <p className="text-[10px] text-slate-500 font-mono">Product Lead @ NextGen AI</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative z-10 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">FREQUENTLY ASKED QUESTIONS</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
            Everything You Need to Know
          </h2>
        </div>

        <div className="space-y-4 text-left">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div 
                key={idx} 
                className="bg-[#0d1017]/90 rounded-2xl border border-slate-800 overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-100 hover:text-amber-400 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-amber-400' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. BOTTOM CTA LEAD BANNER */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto relative z-10">
        <div className="bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 rounded-3xl border border-amber-500/30 p-8 sm:p-12 text-center space-y-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-mono font-bold border border-amber-400/30">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>THE INSTANT VOICE WEB APP BUILDER</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
              Ready to Build Your Next Web App?
            </h2>
            <p className="text-slate-300 text-xs sm:text-base font-normal leading-relaxed">
              No software installation required. Open your browser, speak your vision, and deploy in seconds.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <button
              onClick={() => {
                const sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                launchStudio(LumiUrlSchema.getStudioSessionUrl(sessionId));
              }}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-xl shadow-amber-500/30 flex items-center justify-center gap-2 group transition-all"
            >
              <Mic className="w-4 h-4" />
              <span>Start Building Free</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* 10. SAAS FOOTER */}
      <footer className="border-t border-slate-800/80 bg-[#040507] py-12 px-4 sm:px-6 lg:px-8 relative z-10 text-xs text-slate-400">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-500 to-sky-500 flex items-center justify-center text-slate-950 font-black text-xs">
                ⚡
              </div>
              <span className="text-base font-black text-slate-100 tracking-tight font-mono">galx.ai</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              The instant voice-native AI web app builder powered by React 19, Next.js 16, Supabase, and WebContainers.
            </p>
            <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
          </div>

          {/* Links Col 1 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase font-mono tracking-wider">Product</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#hero-console" className="hover:text-amber-400 transition-colors">Vibecoding Studio</a></li>
              <li><a href="#demo" className="hover:text-amber-400 transition-colors">Live AST Engine</a></li>
              <li><a href="/explore" className="hover:text-amber-400 transition-colors">App Showcase</a></li>
              <li><a href="#pricing" className="hover:text-amber-400 transition-colors">Pricing Plans</a></li>
            </ul>
          </div>

          {/* Links Col 2 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase font-mono tracking-wider">Resources</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#faq" className="hover:text-amber-400 transition-colors">Documentation</a></li>
              <li><a href="#faq" className="hover:text-amber-400 transition-colors">Supabase Guide</a></li>
              <li><a href="#faq" className="hover:text-amber-400 transition-colors">WebContainers API</a></li>
              <li><a href="#faq" className="hover:text-amber-400 transition-colors">Community Discord</a></li>
            </ul>
          </div>

          {/* Links Col 3 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase font-mono tracking-wider">Legal</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-amber-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Security Audit</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-[11px] text-slate-500 font-mono">
            &copy; {new Date().getFullYear()} GALX AI Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono">
            <span>Built with React 19 & Next.js</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function VibecodingSaasLandingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#08090C] flex items-center justify-center text-slate-400 font-mono text-xs">Loading GALX AI Studio...</div>}>
      <VibecodingSaasLandingPageContent />
    </Suspense>
  );
}
