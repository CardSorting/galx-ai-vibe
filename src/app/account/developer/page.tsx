'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import { 
  Key, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  Code, 
  Terminal, 
  ShieldCheck, 
  AlertTriangle,
  Upload,
  ExternalLink,
  Radio,
  RefreshCw,
  Clock,
  Activity,
  ArrowRight
} from 'lucide-react';

interface DevKey {
  id: string;
  key_name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
}

interface DevWebhook {
  id: string;
  target_url: string;
  secret_token: string;
  event_types: string[];
  is_active: boolean;
  created_at: string;
  last_triggered_at: string | null;
}

interface WebhookLog {
  id: string;
  webhook_id: string;
  event_type: string;
  target_url: string;
  payload: any;
  response_status: number | null;
  response_body: string | null;
  delivery_latency_ms: number | null;
  success: boolean;
  error_message: string | null;
  delivered_at: string;
}

export default function AccountDeveloperDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'keys' | 'webhooks'>('keys');

  // Keys State
  const [keys, setKeys] = useState<DevKey[]>([]);
  const [loadingKeys, setLoadingKeys] = useState(true);
  const [keyName, setKeyName] = useState('');
  const [generatingKey, setGeneratingKey] = useState(false);
  const [newSecretKey, setNewSecretKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  // Webhooks State
  const [webhooks, setWebhooks] = useState<DevWebhook[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [loadingWebhooks, setLoadingWebhooks] = useState(true);
  const [targetUrl, setTargetUrl] = useState('');
  const [registeringWebhook, setRegisteringWebhook] = useState(false);
  const [redeliveringId, setRedeliveringId] = useState<string | null>(null);

  const fetchKeys = async () => {
    setLoadingKeys(true);
    try {
      const res = await fetch('/api/account/developer-keys');
      const data = await res.json();
      if (data.keys) setKeys(data.keys);
    } catch (e) {}
    setLoadingKeys(false);
  };

  const fetchWebhooks = async () => {
    setLoadingWebhooks(true);
    try {
      const [wRes, lRes] = await Promise.all([
        fetch('/api/account/developer-webhooks'),
        fetch('/api/account/developer-webhooks/deliveries')
      ]);
      const wData = await wRes.json();
      const lData = await lRes.json();
      if (wData.webhooks) setWebhooks(wData.webhooks);
      if (lData.logs) setWebhookLogs(lData.logs);
    } catch (e) {}
    setLoadingWebhooks(false);
  };

  useEffect(() => {
    if (user) {
      fetchKeys();
      fetchWebhooks();
    }
  }, [user]);

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingKey(true);
    try {
      const res = await fetch('/api/account/developer-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key_name: keyName.trim() || 'CLI Shipping Key' })
      });
      const data = await res.json();
      if (data.success && data.api_key) {
        setNewSecretKey(data.api_key);
        setKeyName('');
        await fetchKeys();
      } else {
        alert(data.error || 'Failed to generate key');
      }
    } catch (err: any) {
      alert(err.message);
    }
    setGeneratingKey(false);
  };

  const handleRevokeKey = async (id: string) => {
    if (!confirm('Are you sure you want to revoke this Developer API key?')) return;
    await fetch(`/api/account/developer-keys?id=${id}`, { method: 'DELETE' });
    await fetchKeys();
  };

  const handleRegisterWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl.startsWith('http')) {
      alert('Please enter a valid HTTP/HTTPS target URL.');
      return;
    }
    setRegisteringWebhook(true);
    try {
      const res = await fetch('/api/account/developer-webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_url: targetUrl.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setTargetUrl('');
        await fetchWebhooks();
      } else {
        alert(data.error || 'Failed to register webhook');
      }
    } catch (err: any) {
      alert(err.message);
    }
    setRegisteringWebhook(false);
  };

  const handleRedeliver = async (webhookId: string) => {
    setRedeliveringId(webhookId);
    try {
      const res = await fetch('/api/account/developer-webhooks/redeliver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhook_id: webhookId })
      });
      const data = await res.json();
      if (data.success) {
        await fetchWebhooks();
      } else {
        alert(data.error || 'Redelivery failed');
      }
    } catch (e) {}
    setRedeliveringId(null);
  };

  const sampleKey = newSecretKey || 'galx_dev_YOUR_DEVELOPER_KEY';

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
            <Code className="w-5 h-5 text-amber-400" />
            <span>Developer Control Plane & Webhooks</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage Developer API Keys, SDK credentials, signed webhooks, and live HTTP delivery logs.
          </p>
        </div>

        <Link
          href="/developer"
          className="px-4 py-2 bg-amber-500 text-slate-950 font-black rounded-xl text-xs hover:brightness-110 transition-all flex items-center gap-1.5 shadow-md"
        >
          <span>Interactive Onboarding</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold font-mono">
        <button
          onClick={() => setActiveTab('keys')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'keys'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Key className="w-4 h-4" />
          <span>API Keys ({keys.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('webhooks')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'webhooks'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>Webhooks & Delivery Logs ({webhooks.length})</span>
        </button>
      </div>

      {/* TAB 1: DEVELOPER API KEYS */}
      {activeTab === 'keys' && (
        <div className="space-y-8">
          {newSecretKey && (
            <div className="p-6 rounded-3xl bg-amber-500/10 border border-amber-500/40 space-y-3 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>Save Your Developer API Key Now!</span>
              </div>
              <p className="text-xs text-slate-300">
                Copy this key and save it in your <code className="text-amber-400">.env</code> file. For security reasons, it will not be displayed again.
              </p>

              <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-2xl border border-amber-500/30 font-mono">
                <code className="text-xs text-amber-400 flex-1 break-all">{newSecretKey}</code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(newSecretKey);
                    setCopiedKey(true);
                    setTimeout(() => setCopiedKey(false), 2000);
                  }}
                  className="px-4 py-2 bg-amber-500 text-slate-950 font-black rounded-xl text-xs hover:brightness-110 transition-all flex items-center gap-1.5 shrink-0"
                >
                  {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedKey ? 'Copied!' : 'Copy Key'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 space-y-4 backdrop-blur-xl h-fit">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-400" />
                <span>Generate API Key</span>
              </h3>

              <form onSubmit={handleGenerateKey} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Key Name</label>
                  <input
                    type="text"
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                    placeholder="CLI / GitHub Action Key"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none transition-all"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={generatingKey}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{generatingKey ? 'Generating...' : 'Generate Developer Key'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-base font-bold text-slate-100">Active API Keys ({keys.length})</h3>

              {loadingKeys ? (
                <div className="p-8 text-center text-xs text-slate-500">Loading developer keys...</div>
              ) : keys.length === 0 ? (
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-10 text-center space-y-2">
                  <Key className="w-8 h-8 text-slate-600 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-300">No active Developer API keys</h4>
                </div>
              ) : (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden backdrop-blur-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                        <th className="py-3 px-4">Key Prefix</th>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Created</th>
                        <th className="py-3 px-4 text-right">Revoke</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                      {keys.map((k) => (
                        <tr key={k.id} className="hover:bg-slate-950/40 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-amber-400">{k.key_prefix}...</td>
                          <td className="py-3.5 px-4 font-sans font-semibold text-slate-200">{k.key_name}</td>
                          <td className="py-3.5 px-4 text-slate-400 text-[11px]">{new Date(k.created_at).toLocaleDateString()}</td>
                          <td className="py-3.5 px-4 text-right font-sans">
                            <button
                              onClick={() => handleRevokeKey(k.id)}
                              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-slate-950 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WEBHOOKS SUBSCRIPTIONS & DELIVERY LOGS (Stripe & GitHub Inspector Pattern) */}
      {activeTab === 'webhooks' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Register Webhook Panel */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 space-y-4 backdrop-blur-xl h-fit">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Radio className="w-4 h-4 text-amber-400" />
                <span>Register Webhook Endpoint</span>
              </h3>

              <form onSubmit={handleRegisterWebhook} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Target Webhook URL</label>
                  <input
                    type="url"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://api.mycompany.com/webhooks/galx"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none transition-all"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={registeringWebhook}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{registeringWebhook ? 'Registering...' : 'Register Webhook'}</span>
                </button>
              </form>
            </div>

            {/* Active Webhook Endpoints List */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-base font-bold text-slate-100">Registered Webhook Endpoints ({webhooks.length})</h3>

              {loadingWebhooks ? (
                <div className="p-8 text-center text-xs text-slate-500">Loading webhooks...</div>
              ) : webhooks.length === 0 ? (
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-10 text-center space-y-2">
                  <Radio className="w-8 h-8 text-slate-600 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-300">No active webhook endpoints</h4>
                  <p className="text-xs text-slate-400">Register an HTTP endpoint to receive signed events on app deployments.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {webhooks.map((w) => (
                    <div key={w.id} className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800/80 space-y-3 backdrop-blur-xl">
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            <code className="text-xs font-mono font-bold text-slate-100 break-all">{w.target_url}</code>
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">Secret: {w.secret_token}</div>
                        </div>

                        <button
                          onClick={() => handleRedeliver(w.id)}
                          disabled={redeliveringId === w.id}
                          className="px-3.5 py-1.5 bg-slate-800 border border-slate-700 hover:border-amber-500/40 rounded-xl text-xs font-bold text-amber-400 transition-all flex items-center gap-1.5 shrink-0"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${redeliveringId === w.id ? 'animate-spin' : ''}`} />
                          <span>{redeliveringId === w.id ? 'Sending...' : 'Test Redeliver'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Delivery Logs History Table */}
          <div className="space-y-4 pt-6 border-t border-slate-800">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-400" />
              <span>Recent Webhook Delivery Logs ({webhookLogs.length})</span>
            </h3>

            {webhookLogs.length === 0 ? (
              <div className="p-8 bg-slate-900/40 border border-slate-800/80 rounded-3xl text-center text-xs text-slate-500">
                No delivery logs recorded yet.
              </div>
            ) : (
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden backdrop-blur-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Event</th>
                      <th className="py-3 px-4">Target URL</th>
                      <th className="py-3 px-4">Latency</th>
                      <th className="py-3 px-4 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                    {webhookLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-950/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                            log.success
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          }`}>
                            {log.response_status || (log.success ? 200 : 500)} {log.success ? 'OK' : 'ERR'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-sans font-bold text-slate-200">{log.event_type}</td>
                        <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">{log.target_url}</td>
                        <td className="py-3.5 px-4 text-sky-400 font-bold">{log.delivery_latency_ms || 0}ms</td>
                        <td className="py-3.5 px-4 text-right text-slate-400 text-[11px]">
                          {new Date(log.delivered_at).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
