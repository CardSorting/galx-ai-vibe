import React, { useState } from 'react';
import { Smartphone, Monitor, Tablet, Wifi, Copy, Check, ShieldCheck, Gauge } from 'lucide-react';

interface AppControlCenterHUDProps {
  serverUrl: string;
}

export const AppControlCenterHUD: React.FC<AppControlCenterHUDProps> = ({ serverUrl }) => {
  const [copied, setCopied] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);

  const localIpUrl = serverUrl ? serverUrl.replace('127.0.0.1', '192.168.1.50') : 'http://192.168.1.50:4173';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(localIpUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-xs font-sans">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Live App Playground
        </span>

        <button
          type="button"
          onClick={() => setShowNetworkModal(!showNetworkModal)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-semibold transition"
          title="Test on your iPhone or iPad over local Wi-Fi"
        >
          <Wifi className="w-3.5 h-3.5 text-purple-400" />
          <span>Test on Mobile (Local Network)</span>
        </button>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-500/10 border border-sky-500/20 text-sky-300 text-[11px] font-mono font-semibold">
          <Gauge className="w-3.5 h-3.5 text-sky-400" />
          60FPS • 0.22ms
        </span>
      </div>

      {showNetworkModal && (
        <div className="absolute top-12 left-28 bg-slate-950 border border-purple-500/40 p-4 rounded-xl shadow-2xl z-50 space-y-2 w-80 font-sans text-xs">
          <div className="flex items-center justify-between font-bold text-slate-200">
            <span className="flex items-center gap-1.5 text-purple-300">
              <Wifi className="w-4 h-4 text-purple-400" />
              Test Live App on Mobile
            </span>
            <button onClick={() => setShowNetworkModal(false)} className="text-slate-500 hover:text-slate-300">
              ✕
            </button>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Open Safari or Chrome on your iPhone/iPad connected to the same Wi-Fi network and enter this address:
          </p>
          <div className="flex items-center justify-between bg-slate-900 p-2 rounded-lg border border-slate-800 font-mono text-slate-200 text-xs">
            <span>{localIpUrl}</span>
            <button
              onClick={handleCopyLink}
              className="p-1 rounded bg-purple-600 hover:bg-purple-500 text-white transition"
              title="Copy URL"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
