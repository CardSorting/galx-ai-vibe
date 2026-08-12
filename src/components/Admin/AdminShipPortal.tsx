'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { useRouter } from 'next/navigation';
import { 
  Upload, 
  Sparkles, 
  Eye, 
  Globe, 
  Star, 
  Tag, 
  CheckCircle2, 
  ShieldAlert, 
  Trash2, 
  Edit3, 
  Plus, 
  Layers, 
  Code, 
  ExternalLink,
  RefreshCw,
  Search
} from 'lucide-react';

interface AppItem {
  id: string;
  app_slug: string;
  title: string;
  description: string | null;
  category: string;
  sandbox_url: string;
  sandbox_type: string;
  cover_image_url: string | null;
  html_content: string | null;
  is_featured: boolean;
  visibility: string;
  stars_count: number;
  views_count: number;
  tags: string[] | null;
  created_at: string;
}

const CATEGORIES = ['Sound & Audio', 'AI Tools', 'Games', 'Data Viz', 'Interactive Art', 'Utility', 'General'];

export function AdminShipPortal() {
  const { user, profile, isLoading: authLoading } = useAuth();
  const supabase = createClient();
  const router = useRouter();

  const [apps, setApps] = useState<AppItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [appSlug, setAppSlug] = useState('');
  const [category, setCategory] = useState('AI Tools');
  const [sandboxType, setSandboxType] = useState<'iframe_url' | 'html_bundle'>('iframe_url');
  const [sandboxUrl, setSandboxUrl] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [visibility, setVisibility] = useState('public');

  const isAdmin = profile?.role === 'admin' || user?.user_metadata?.role === 'admin';

  // Auto-generate slug from title
  useEffect(() => {
    if (title && !appSlug) {
      const generated = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setAppSlug(generated);
    }
  }, [title]);

  // Load shipped apps
  const fetchApps = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('apps')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setApps(data as AppItem[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleShipApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim() || !appSlug.trim()) return;

    setSubmitting(true);
    const username = profile?.username || user.email?.split('@')[0] || 'admin';
    const tagsArray = tagsInput.split(',').map(t => t.trim()).filter(Boolean);

    const newApp = {
      app_slug: appSlug.trim(),
      owner_id: user.id,
      owner_username: username,
      title: title.trim(),
      description: description.trim(),
      category,
      sandbox_type: sandboxType,
      sandbox_url: sandboxUrl.trim(),
      html_content: htmlContent.trim(),
      cover_image_url: coverImageUrl.trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      is_featured: isFeatured,
      visibility,
      tags: tagsArray.length > 0 ? tagsArray : ['Experiment'],
    };

    const { data, error } = await supabase.from('apps').insert(newApp).select().single();

    if (error) {
      alert(`Failed to ship app: ${error.message}`);
    } else if (data) {
      alert('Experiment successfully shipped to sandboxes!');
      // Reset Form
      setTitle('');
      setAppSlug('');
      setSandboxUrl('');
      setHtmlContent('');
      setDescription('');
      setCoverImageUrl('');
      setTagsInput('');
      setIsFeatured(false);
      fetchApps();
    }
    setSubmitting(false);
  };

  const handleToggleFeatured = async (appId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('apps')
      .update({ is_featured: !currentStatus })
      .eq('id', appId);

    if (!error) {
      setApps(prev => prev.map(a => a.id === appId ? { ...a, is_featured: !currentStatus } : a));
    }
  };

  const handleDeleteApp = async (appId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    const { error } = await supabase.from('apps').delete().eq('id', appId);
    if (!error) {
      setApps(prev => prev.filter(a => a.id !== appId));
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#08090c] flex items-center justify-center text-slate-400 text-xs">
        Verifying admin privileges...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 bg-slate-900/80 border border-slate-800 rounded-3xl text-center space-y-4 backdrop-blur-xl">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-slate-100">Admin Ship Portal Access Restricted</h2>
        <p className="text-xs text-slate-400">
          This portal is reserved for administrators to ship experiments to the sandboxes. Please sign in with an admin account or request curator access.
        </p>
      </div>
    );
  }

  const filteredApps = apps.filter(a => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-10">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-black uppercase tracking-wider">
              Admin Portal
            </span>
            <span className="text-xs text-slate-500">v2.0 Sandbox Dispatch</span>
          </div>
          <h1 className="text-3xl font-black text-slate-100 tracking-tight mt-1">
            Ship Experiments & Apps
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Upload sandbox bundles or register preview URLs for standard users to experience as native inline pages.
          </p>
        </div>
      </div>

      {/* Main Grid: Form + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Form */}
        <form onSubmit={handleShipApp} className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6 backdrop-blur-xl">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Upload className="w-5 h-5 text-amber-400" />
            <span>Ship New Sandbox App</span>
          </h2>

          <div className="space-y-4 text-xs">
            {/* Title & Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">App Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 3D WebGL Shader Visualizer"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">App Slug *</label>
                <input
                  type="text"
                  required
                  value={appSlug}
                  onChange={(e) => setAppSlug(e.target.value)}
                  placeholder="3d-webgl-shader-visualizer"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>

            {/* Category & Sandbox Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500/50"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Sandbox Integration Type</label>
                <select
                  value={sandboxType}
                  onChange={(e) => setSandboxType(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500/50"
                >
                  <option value="iframe_url">External Iframe / Sandbox URL</option>
                  <option value="html_bundle">Direct HTML/JS Bundle Code</option>
                </select>
              </div>
            </div>

            {/* Sandbox Source Input */}
            {sandboxType === 'iframe_url' ? (
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Sandbox URL (Iframe Source)</label>
                <input
                  type="url"
                  value={sandboxUrl}
                  onChange={(e) => setSandboxUrl(e.target.value)}
                  placeholder="https://threejs.org/examples/webgl_geometry_cube.html"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono focus:outline-none focus:border-amber-500/50"
                />
              </div>
            ) : (
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">HTML/JS Bundle Code</label>
                <textarea
                  rows={5}
                  value={htmlContent}
                  onChange={(e) => setHtmlContent(e.target.value)}
                  placeholder="<!DOCTYPE html><html><body><h1>Hello Sandbox</h1></body></html>"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-[11px] focus:outline-none focus:border-amber-500/50"
                />
              </div>
            )}

            {/* Description */}
            <div>
              <label className="block text-slate-300 font-bold mb-1.5">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the experiment features, interactions, and controls..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500/50"
              />
            </div>

            {/* Cover Image & Tags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Cover Image URL</label>
                <input
                  type="url"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="WebGL, ThreeJS, Audio"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-950 border-slate-800 text-amber-500 focus:ring-amber-500"
                />
                <span className="font-bold text-slate-200">Feature on Showcase Homepage</span>
              </label>

              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-semibold"
              >
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !title.trim() || !appSlug.trim()}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4 stroke-[3]" />
            <span>{submitting ? 'Shipping to Sandboxes...' : 'Publish & Ship Experiment'}</span>
          </button>
        </form>

        {/* Right Column: Live Sandbox Preview */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 flex flex-col space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-amber-400" />
              <span>Real-Time Live Sandbox Preview</span>
            </h3>
            <span className="text-[10px] text-slate-500">Inline Frame</span>
          </div>

          <div className="w-full flex-1 min-h-[400px] bg-black rounded-2xl border border-slate-800/80 overflow-hidden relative">
            {sandboxType === 'html_bundle' && htmlContent ? (
              <iframe
                srcDoc={htmlContent}
                className="w-full h-full border-0"
                title="Live Sandbox Preview"
              />
            ) : sandboxUrl ? (
              <iframe
                src={sandboxUrl}
                className="w-full h-full border-0"
                title="Live Sandbox Preview"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-500 space-y-2">
                <Code className="w-8 h-8 text-slate-700" />
                <p className="text-xs">Enter a valid Sandbox URL or HTML bundle to preview the live inline native experience.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Shipped Experiments Management Table */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-100">Shipped Experiments ({apps.length})</h2>
            <p className="text-xs text-slate-400">Manage published apps, feature statuses, and sandbox destinations.</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search shipped apps..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500">Loading shipped experiments...</div>
        ) : filteredApps.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-500">No shipped apps found.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredApps.map((app) => (
              <div key={app.id} className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4 hover:border-slate-700 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">{app.category}</span>
                    <h3 className="text-base font-bold text-slate-100 truncate">{app.title}</h3>
                  </div>
                  <button
                    onClick={() => handleToggleFeatured(app.id, app.is_featured)}
                    className={`p-1.5 rounded-lg border text-xs font-bold transition-all ${
                      app.is_featured 
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                        : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}
                    title={app.is_featured ? 'Featured on Homepage' : 'Click to Feature'}
                  >
                    <Star className={`w-3.5 h-3.5 ${app.is_featured ? 'fill-amber-400' : ''}`} />
                  </button>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2">{app.description || 'No description provided.'}</p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                  <span>Views: <strong className="text-slate-200">{app.views_count}</strong></span>
                  <span>Stars: <strong className="text-rose-400">{app.stars_count}</strong></span>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <a
                    href={`/v/${app.app_slug}`}
                    target="_blank"
                    className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs text-center flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Inline</span>
                  </a>
                  <button
                    onClick={() => handleDeleteApp(app.id, app.title)}
                    className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 border border-slate-800 hover:border-rose-500/40 transition-colors"
                    title="Delete Experiment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
