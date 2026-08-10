import React from 'react';
import { Monitor, Tablet, Smartphone, ShieldCheck } from 'lucide-react';

interface MultiDeviceMatrixProps {
  serverUrl: string;
}

export const MultiDeviceMatrix: React.FC<MultiDeviceMatrixProps> = ({ serverUrl }) => {
  return (
    <div className="flex flex-col h-full bg-slate-950 p-4 space-y-4 overflow-y-auto">
      <div className="flex items-center justify-between font-sans">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Multi-Device Live Viewport Matrix
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500">Side-by-Side Responsive Testing</span>
      </div>

      <div className="grid grid-cols-12 gap-4 flex-1 min-h-[500px]">
        {/* Desktop Viewport */}
        <div className="col-span-6 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-950 border-b border-slate-800 text-[11px] font-mono text-slate-300">
            <Monitor className="w-3.5 h-3.5 text-sky-400" />
            <span>Desktop Viewport (100%)</span>
          </div>
          <div className="flex-1 bg-black overflow-hidden">
            {serverUrl && <iframe src={serverUrl} className="w-full h-full border-0" title="Desktop View" />}
          </div>
        </div>

        {/* Tablet Viewport */}
        <div className="col-span-3 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-950 border-b border-slate-800 text-[11px] font-mono text-slate-300">
            <Tablet className="w-3.5 h-3.5 text-pink-400" />
            <span>Tablet (768px)</span>
          </div>
          <div className="flex-1 bg-black overflow-hidden">
            {serverUrl && <iframe src={serverUrl} className="w-full h-full border-0" title="Tablet View" />}
          </div>
        </div>

        {/* Mobile Viewport */}
        <div className="col-span-3 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-950 border-b border-slate-800 text-[11px] font-mono text-slate-300">
            <Smartphone className="w-3.5 h-3.5 text-purple-400" />
            <span>Mobile (390px)</span>
          </div>
          <div className="flex-1 bg-black overflow-hidden">
            {serverUrl && <iframe src={serverUrl} className="w-full h-full border-0" title="Mobile View" />}
          </div>
        </div>
      </div>
    </div>
  );
};
