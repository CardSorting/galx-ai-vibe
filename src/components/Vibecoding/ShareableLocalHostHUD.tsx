import React, { useState } from 'react';
import { Wifi, Copy, Check } from 'lucide-react';

interface ShareableLocalHostHUDProps {
  serverUrl: string;
}

export const ShareableLocalHostHUD: React.FC<ShareableLocalHostHUDProps> = ({ serverUrl }) => {
  const [copied, setCopied] = useState(false);

  const localIpUrl = serverUrl ? serverUrl.replace('127.0.0.1', '192.168.1.50') : 'http://192.168.1.50:4173';

  const handleCopy = () => {
    navigator.clipboard.writeText(localIpUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-semibold font-mono transition"
      title="Copy public local Wi-Fi link for iPhone/iPad testing"
    >
      <Wifi className="w-3.5 h-3.5 text-purple-400" />
      <span>{copied ? 'Copied Wi-Fi Link!' : 'Copy Wi-Fi Link'}</span>
      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-purple-400" />}
    </button>
  );
};
