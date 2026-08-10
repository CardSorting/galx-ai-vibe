'use client';

import React, { useState } from 'react';
import { AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

interface EmbedWidgetModalProps {
  app: AppOwnership;
  isOpen: boolean;
  onClose: () => void;
}

export function EmbedWidgetModal({ app, isOpen, onClose }: EmbedWidgetModalProps) {
  const [embedType, setEmbedType] = useState<'iframe' | 'webcomponent'>('iframe');
  const [width, setWidth] = useState('100%');
  const [height, setHeight] = useState('600px');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const embedUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://galx.ai'}${LumiUrlSchema.getUserEmbedUrl(
    app.ownerUsername,
    app.appSlug
  )}`;

  const iframeSnippet = `<iframe
  src="${embedUrl}"
  width="${width}"
  height="${height}"
  style="border: none; border-radius: 16px; overflow: hidden; shadow: 0 20px 40px rgba(0,0,0,0.5);"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  allowfullscreen
></iframe>`;

  const webComponentSnippet = `<!-- GALX.AI Web Component Embed -->
<script type="module" src="https://galx.ai/widget/galx-app.js"></script>
<galx-app username="${app.ownerUsername}" slug="${app.appSlug}" width="${width}" height="${height}"></galx-app>`;

  const activeSnippet = embedType === 'iframe' ? iframeSnippet : webComponentSnippet;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0f121c] border border-amber-500/30 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚡</span>
            <h2 className="text-lg font-bold text-slate-100">Embed galx.ai App Widget</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-lg font-bold w-7 h-7 rounded-full flex items-center justify-center hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Embed <strong className="text-amber-400 font-mono">@{app.ownerUsername}/{app.appSlug}</strong> cleanly into your portfolio, blog, Notion, or Webflow site.
        </p>

        {/* Format Selector */}
        <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setEmbedType('iframe')}
            className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
              embedType === 'iframe' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            HTML &lt;iframe&gt;
          </button>
          <button
            onClick={() => setEmbedType('webcomponent')}
            className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
              embedType === 'webcomponent' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Web Component &lt;galx-app&gt;
          </button>
        </div>

        {/* Dimension Controls */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-semibold text-slate-300">Width:</label>
            <input
              type="text"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-100 font-mono"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-300">Height:</label>
            <input
              type="text"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-100 font-mono"
            />
          </div>
        </div>

        {/* Code Snippet Display */}
        <div className="relative">
          <textarea
            readOnly
            value={activeSnippet}
            rows={5}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-amber-300 font-mono focus:outline-none resize-none leading-relaxed"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleCopy}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5"
          >
            <span>{copied ? '✓ Copied to Clipboard!' : 'Copy Embed Code'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
