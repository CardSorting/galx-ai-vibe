'use client';

import React, { useState } from 'react';
import { Wifi, Copy, Check, X, QrCode, Smartphone } from 'lucide-react';

interface QrShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverUrl: string;
}

export const QrShareModal: React.FC<QrShareModalProps> = ({ isOpen, onClose, serverUrl }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const localIpUrl = serverUrl ? serverUrl.replace('127.0.0.1', '192.168.1.50') : 'http://192.168.1.50:4173';

  const handleCopy = () => {
    navigator.clipboard.writeText(localIpUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-950 border border-purple-500/40 rounded-2xl overflow-hidden shadow-2xl p-6 space-y-4 font-sans text-center animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
            <Wifi className="w-4 h-4 text-purple-400" />
            <span>Mobile Wi-Fi Testing</span>
          </div>
          <button onClick={onClose} className="p-1 rounded bg-slate-900 text-slate-400 hover:text-slate-200 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Visual Simulated QR Code Box */}
        <div className="mx-auto w-44 h-44 bg-white p-3 rounded-xl border-4 border-purple-500/30 flex flex-col items-center justify-center space-y-2 shadow-inner">
          <QrCode className="w-32 h-32 text-slate-950" />
          <span className="text-[9px] font-mono text-slate-600 font-bold">SCAN WITH IPHONE / IPAD</span>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-200 flex items-center justify-center gap-1">
            <Smartphone className="w-3.5 h-3.5 text-sky-400" />
            Instant Mobile Testing
          </p>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Point your mobile camera at the screen or visit this local Wi-Fi address on your phone:
          </p>
        </div>

        <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800 font-mono text-xs text-slate-200">
          <span className="truncate">{localIpUrl}</span>
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold transition shrink-0 ml-2"
            title="Copy URL"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
