import React from 'react';
import { CardSelectionState } from '@/lib/lumi/card-sorting-engine';
import { Layers, Sparkles } from 'lucide-react';

interface AppSpecInventoryTrayProps {
  selections: CardSelectionState['selections'];
}

export const AppSpecInventoryTray: React.FC<AppSpecInventoryTrayProps> = ({ selections }) => {
  const items = [
    selections.concept,
    selections.theme,
    selections.action,
    selections.superpower,
  ].filter(Boolean);

  if (items.length === 0) return null;

  return (
    <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-4 py-2 rounded-full shadow-2xl backdrop-blur-xl max-w-xl mx-auto">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 shrink-0">
        <Layers className="w-3.5 h-3.5 text-purple-400" />
        <span className="text-[11px] uppercase tracking-wider">Collected App Spec:</span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {items.map((item, idx) => (
          <span
            key={idx}
            className="px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold shrink-0 animate-fade-in"
          >
            {item?.title}
          </span>
        ))}
      </div>
    </div>
  );
};
