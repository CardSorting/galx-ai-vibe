import React, { useState, useRef } from 'react';
import { RotateCw, Monitor, Smartphone, Tablet, ExternalLink } from 'lucide-react';
import { AppControlCenterHUD } from './AppControlCenterHUD';

interface LiveAppPreviewProps {
  serverUrl: string;
}

export const LiveAppPreview: React.FC<LiveAppPreviewProps> = ({ serverUrl }) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [key, setKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleRefresh = () => {
    setKey((prev) => prev + 1);
  };

  const getViewportWidth = () => {
    switch (viewport) {
      case 'mobile': return '390px';
      case 'tablet': return '768px';
      default: return '100%';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Top Floating App Control Center HUD */}
      <AppControlCenterHUD serverUrl={serverUrl} />

      {/* Toolbar & Viewport Controls */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-mono text-slate-400">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
            {serverUrl || 'http://127.0.0.1:4173'}
          </span>
        </div>

        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded transition ${viewport === 'desktop' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-500 hover:text-slate-300'}`}
            title="Desktop Viewport"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewport('tablet')}
            className={`p-1.5 rounded transition ${viewport === 'tablet' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-500 hover:text-slate-300'}`}
            title="Tablet Viewport"
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded transition ${viewport === 'mobile' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-500 hover:text-slate-300'}`}
            title="Mobile Viewport"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            <RotateCw className="w-3 h-3" />
            Refresh
          </button>
          {serverUrl && (
            <a
              href={serverUrl}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition"
              title="Open in Browser"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Main Preview Container */}
      <div className="flex-1 bg-slate-950 flex justify-center items-center overflow-hidden p-4">
        <div
          style={{ width: getViewportWidth() }}
          className="h-full bg-black rounded-lg overflow-hidden border border-slate-800 shadow-2xl transition-all duration-300"
        >
          {serverUrl ? (
            <iframe
              key={key}
              ref={iframeRef}
              src={serverUrl}
              className="w-full h-full border-0 bg-slate-950"
              title="Live App Sandbox"
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2">
              <RotateCw className="w-6 h-6 animate-spin text-sky-400" />
              <p className="text-sm">Starting Local Dev Server...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
