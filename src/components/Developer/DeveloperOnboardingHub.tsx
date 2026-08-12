'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import { 
  Code, 
  Terminal, 
  Key, 
  Play, 
  Copy, 
  Check, 
  Zap, 
  ShieldCheck, 
  ArrowRight, 
  ExternalLink,
  Sparkles,
  GitBranch,
  Cpu,
  FileCode,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export function DeveloperOnboardingHub() {
  const { user, profile } = useAuth();

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [keyName, setKeyName] = useState('My CLI Key');
  const [generatingKey, setGeneratingKey] = useState(false);
  const [secretApiKey, setSecretApiKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  // Test Sandbox Dispatcher state
  const [testTitle, setTestTitle] = useState('3D Interactive Canvas Shader');
  const [testCategory, setTestCategory] = useState('Interactive Art');
  const [testHtml, setTestHtml] = useState(`<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; background: #08090c; color: #f59e0b; font-family: monospace; display: flex; flex-direction: column; align-items: center; justify-content: center; min-h-screen; text-align: center; height: 100vh; }
    h1 { font-size: 2rem; margin-bottom: 0.5rem; text-shadow: 0 0 20px rgba(245, 158, 11, 0.4); }
    p { color: #94a3b8; max-width: 400px; font-size: 0.9rem; }
    .badge { background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.4); padding: 6px 14px; border-radius: 20px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="badge">SDK VERIFIED DEMO</div>
  <h1>Shipped via Developer SDK!</h1>
  <p>This native inline experiment was shipped programmatically using the Developer API Key.</p>
</body>
</html>`);
  
  const [shippingTest, setShippingTest] = useState(false);
  const [shipResult, setShipResult] = useState<any | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<'cli' | 'typescript' | 'python' | 'github'>('cli');
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const handleGenerateKey = async () => {
    if (!user) {
      alert('Please sign in to generate a Developer API key.');
      return;
    }
    setGeneratingKey(true);
    try {
      const res = await fetch('/api/account/developer-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key_name: keyName || 'My CLI Key' })
      });
      const data = await res.json();
      if (data.success && data.api_key) {
        setSecretApiKey(data.api_key);
        setActiveStep(2);
      } else {
        alert(data.error || 'Failed to generate key');
      }
    } catch (err: any) {
      alert(err.message);
    }
    setGeneratingKey(false);
  };

  const handleTestShip = async () => {
    setShippingTest(true);
    setShipResult(null);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (secretApiKey) {
        headers['x-developer-api-key'] = secretApiKey;
      }

      const res = await fetch('/api/admin/ship', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: testTitle,
          category: testCategory,
          sandbox_type: 'html_bundle',
          html_content: testHtml,
          description: 'Developer SDK test experiment shipped from inline onboarding hub.',
          is_featured: false,
          visibility: 'public'
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setShipResult(data);
        setActiveStep(4);
      } else {
        alert(data.error || 'Failed to ship experiment');
      }
    } catch (err: any) {
      alert(err.message);
    }
    setShippingTest(false);
  };

  const currentApiKey = secretApiKey || 'galx_dev_YOUR_API_KEY';

  const snippets = {
    cli: `npx tsx scripts/ship-app.ts \\
  --title "${testTitle}" \\
  --dir "./dist" \\
  --category "${testCategory}" \\
  --api-key "${currentApiKey}"`,

    typescript: `import { AdminShipClient } from '@galx/ship-sdk';

const client = new AdminShipClient({
  baseUrl: '${typeof window !== 'undefined' ? window.location.origin : 'https://galx.ai'}',
  apiKey: '${currentApiKey}'
});

const result = await client.shipVfsBundle('${testTitle}', {
  'index.html': \`<!DOCTYPE html><html><body><h1>Hello World</h1></body></html>\`
}, {
  category: '${testCategory}'
});

console.log('Shipped inline URL:', result.inline_url);`,

    python: `import requests

API_KEY = "${currentApiKey}"
URL = "${typeof window !== 'undefined' ? window.location.origin : 'https://galx.ai'}/api/admin/ship"

payload = {
    "title": "${testTitle}",
    "category": "${testCategory}",
    "sandbox_type": "html_bundle",
    "html_content": "<!DOCTYPE html><html><body><h1>Python Shipped</h1></body></html>"
}

res = requests.post(URL, json=payload, headers={"x-developer-api-key": API_KEY})
print("Inline URL:", res.json()["inline_url"])`,

    github: `name: Ship Sandbox Experiment
on:
  push:
    branches: [main]

jobs:
  ship:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci && npm run build
      - name: Ship to galx.ai App Store
        run: npx tsx scripts/ship-app.ts --title "${testTitle}" --dir "./dist" --api-key \${{ secrets.GALX_DEV_API_KEY }}`
  };

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      {/* Onboarding Banner Header */}
      <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-sky-500/10 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-4 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
            <Code className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight">Developer SDK & CLI Onboarding</h1>
            <p className="text-xs text-slate-400 mt-1">
              To ensure platform quality, experiments are published exclusively via Developer API Keys and SDKs.
            </p>
          </div>
        </div>

        {/* Step Progression Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800/80 font-mono text-xs">
          {[
            { num: 1, label: '1. Get API Key' },
            { num: 2, label: '2. Live Test Ship' },
            { num: 3, label: '3. Copy SDK Snippet' },
            { num: 4, label: '4. Launch Inline' }
          ].map(s => (
            <button
              key={s.num}
              onClick={() => setActiveStep(s.num as any)}
              className={`p-3 rounded-2xl border text-left transition-all ${
                activeStep === s.num
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-lg shadow-amber-500/10 font-bold'
                  : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* STEP 1: Generate Developer API Key */}
      {activeStep === 1 && (
        <section className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6 backdrop-blur-xl">
          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
              <Key className="w-5 h-5 text-amber-400" />
              <span>Step 1: Generate Personal Developer API Key</span>
            </h2>
            <p className="text-xs text-slate-400">
              Developer API Keys (<code className="text-amber-400">galx_dev_...</code>) authorize your local terminal scripts, Node.js applications, and CI/CD pipelines to ship sandboxes directly to your account handle.
            </p>
          </div>

          {secretApiKey ? (
            <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/40 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Developer API Key Ready!</span>
              </div>

              <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-2xl border border-amber-500/30 font-mono">
                <code className="text-xs text-amber-400 flex-1 break-all">{secretApiKey}</code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(secretApiKey);
                    setCopiedKey(true);
                    setTimeout(() => setCopiedKey(false), 2000);
                  }}
                  className="px-4 py-2 bg-amber-500 text-slate-950 font-black rounded-xl text-xs hover:brightness-110 transition-all flex items-center gap-1.5 shrink-0"
                >
                  {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedKey ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>

              <button
                onClick={() => setActiveStep(2)}
                className="px-6 py-3 bg-amber-500 text-slate-950 font-black rounded-xl text-xs hover:brightness-110 transition-all flex items-center gap-2"
              >
                <span>Proceed to Live Test Ship</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Key Name / Description</label>
                <input
                  type="text"
                  value={keyName}
                  onChange={(e) => setKeyName(e.target.value)}
                  placeholder="My CLI Shipping Key"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                onClick={handleGenerateKey}
                disabled={generatingKey}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/10 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Key className="w-4 h-4" />
                <span>{generatingKey ? 'Generating...' : 'Generate Developer Key'}</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* STEP 2: Interactive Live Test Ship */}
      {activeStep === 2 && (
        <section className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6 backdrop-blur-xl">
          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <span>Step 2: Test Ship a Live Sandbox Experiment</span>
            </h2>
            <p className="text-xs text-slate-400">
              Edit the sample HTML source code below and hit <strong>"Ship Test Experiment"</strong> to dispatch it programmatically!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Experiment Title</label>
                <input
                  type="text"
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Category</label>
                <select
                  value={testCategory}
                  onChange={(e) => setTestCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="Interactive Art">Interactive Art</option>
                  <option value="Sound & Audio">Sound & Audio</option>
                  <option value="Games">Games</option>
                  <option value="AI Tools">AI Tools</option>
                  <option value="Data Viz">Data Viz</option>
                </select>
              </div>

              <button
                onClick={handleTestShip}
                disabled={shippingTest}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-xl shadow-amber-500/20 hover:brightness-110 transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>{shippingTest ? 'Dispatching via API...' : 'Ship Test Experiment via Developer Key'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300">HTML Source Code</label>
              <textarea
                value={testHtml}
                onChange={(e) => setTestHtml(e.target.value)}
                rows={10}
                className="w-full bg-slate-950 border border-slate-800 font-mono text-xs text-amber-400/90 rounded-2xl p-4 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </section>
      )}

      {/* STEP 3: SDK & CLI Code Snippet Generator */}
      {(activeStep === 3 || activeStep === 2) && (
        <section className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6 backdrop-blur-xl">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
                <FileCode className="w-5 h-5 text-sky-400" />
                <span>Step 3: Integration Code Snippet Generator</span>
              </h2>
              <p className="text-xs text-slate-400">Copy pre-configured code for CLI terminal, Node SDK, Python, or GitHub Actions.</p>
            </div>

            <button
              onClick={() => {
                navigator.clipboard.writeText(snippets[activeCodeTab]);
                setCopiedSnippet(true);
                setTimeout(() => setCopiedSnippet(false), 2000);
              }}
              className="px-4 py-2 bg-amber-500 text-slate-950 font-black rounded-xl text-xs hover:brightness-110 transition-all flex items-center gap-1.5"
            >
              {copiedSnippet ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedSnippet ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>

          {/* Snippet Language Selector */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold font-mono">
            {[
              { id: 'cli', label: '🐚 CLI Terminal' },
              { id: 'typescript', label: '⚡ TypeScript SDK' },
              { id: 'python', label: '🐍 Python SDK' },
              { id: 'github', label: '⚙️ GitHub Actions CI/CD' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setActiveCodeTab(t.id as any)}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeCodeTab === t.id
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto">
            {snippets[activeCodeTab]}
          </pre>
        </section>
      )}

      {/* STEP 4: Success & Live Inline Preview */}
      {shipResult && (
        <section className="bg-emerald-500/10 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 space-y-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-100">Experiment Shipped Successfully!</h3>
              <p className="text-xs text-slate-300 mt-0.5">Your sandbox experiment is now live on the platform showcase!</p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Link
              href={shipResult.inline_url || `/v/${shipResult.app?.app_slug}`}
              className="px-6 py-3 bg-amber-500 text-slate-950 font-black rounded-xl text-xs hover:brightness-110 transition-all flex items-center gap-2 shadow-lg"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>Launch Live Inline Viewer</span>
            </Link>

            <Link
              href="/"
              className="px-6 py-3 bg-slate-900 border border-slate-700 text-slate-200 font-bold rounded-xl text-xs hover:bg-slate-800 transition-all"
            >
              View on App Store Showcase
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
