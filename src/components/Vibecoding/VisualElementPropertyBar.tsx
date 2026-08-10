import React from 'react';
import { Type, Palette, AlignLeft, AlignCenter, AlignRight, Sparkles, Sliders } from 'lucide-react';

interface VisualElementPropertyBarProps {
  onPropertyChange: (property: string, value: string) => void;
}

export const VisualElementPropertyBar: React.FC<VisualElementPropertyBarProps> = ({ onPropertyChange }) => {
  return (
    <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-xs font-sans">
      <div className="flex items-center gap-1.5 font-semibold text-slate-300">
        <Sliders className="w-3.5 h-3.5 text-sky-400" />
        <span>Direct Visual Tweaks:</span>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto scrollbar-none">
        {/* Font Size Selector */}
        <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
          <Type className="w-3 h-3 text-slate-400" />
          <button onClick={() => onPropertyChange('font-size', '0.85rem')} className="px-1.5 py-0.5 rounded hover:bg-slate-800 text-slate-300 text-[10px]">S</button>
          <button onClick={() => onPropertyChange('font-size', '1.1rem')} className="px-1.5 py-0.5 rounded hover:bg-slate-800 text-slate-300 text-[10px]">M</button>
          <button onClick={() => onPropertyChange('font-size', '1.4rem')} className="px-1.5 py-0.5 rounded hover:bg-slate-800 text-slate-300 text-[10px]">L</button>
          <button onClick={() => onPropertyChange('font-size', '2rem')} className="px-1.5 py-0.5 rounded hover:bg-slate-800 text-slate-300 font-bold text-[10px]">XL</button>
        </div>

        {/* Color Chips */}
        <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
          <Palette className="w-3 h-3 text-slate-400" />
          <button onClick={() => onPropertyChange('color', '#38bdf8')} className="w-3.5 h-3.5 rounded-full bg-sky-400 border border-white/20" title="Sky Blue" />
          <button onClick={() => onPropertyChange('color', '#f472b6')} className="w-3.5 h-3.5 rounded-full bg-pink-400 border border-white/20" title="Neon Pink" />
          <button onClick={() => onPropertyChange('color', '#34d399')} className="w-3.5 h-3.5 rounded-full bg-emerald-400 border border-white/20" title="Emerald Green" />
          <button onClick={() => onPropertyChange('color', '#c084fc')} className="w-3.5 h-3.5 rounded-full bg-purple-400 border border-white/20" title="Purple Glow" />
        </div>

        {/* Alignment */}
        <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
          <button onClick={() => onPropertyChange('text-align', 'left')} className="p-1 rounded hover:bg-slate-800 text-slate-400" title="Align Left"><AlignLeft className="w-3 h-3" /></button>
          <button onClick={() => onPropertyChange('text-align', 'center')} className="p-1 rounded hover:bg-slate-800 text-slate-400" title="Align Center"><AlignCenter className="w-3 h-3" /></button>
          <button onClick={() => onPropertyChange('text-align', 'right')} className="p-1 rounded hover:bg-slate-800 text-slate-400" title="Align Right"><AlignRight className="w-3 h-3" /></button>
        </div>
      </div>
    </div>
  );
};
