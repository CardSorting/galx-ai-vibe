import React from 'react';
import { Layers, Sparkles, CheckCircle2 } from 'lucide-react';

interface CumulativeFeatureLedgerProps {
  features: string[];
}

export const CumulativeFeatureLedger: React.FC<CumulativeFeatureLedgerProps> = ({ features }) => {
  if (!features || features.length === 0) return null;

  return (
    <div className="cumulative-feature-ledger p-3 rounded-xl bg-slate-900/90 border border-emerald-500/30 space-y-2 font-sans text-xs">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          Accumulated App Features Ledger ({features.length})
        </span>
        <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-400" /> Continuous Build Active
        </span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {features.map((feature, i) => (
          <span
            key={i}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-semibold"
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            {feature}
          </span>
        ))}
      </div>
    </div>
  );
};
