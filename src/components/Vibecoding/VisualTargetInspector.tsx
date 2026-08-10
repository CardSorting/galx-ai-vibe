import React, { useState } from 'react';
import { Target, Check, MousePointer, X } from 'lucide-react';

interface VisualTargetInspectorProps {
  onSelectTarget: (targetSelector: string) => void;
  isInspectMode: boolean;
  onToggleInspectMode: (active: boolean) => void;
}

export const VisualTargetInspector: React.FC<VisualTargetInspectorProps> = ({
  onSelectTarget,
  isInspectMode,
  onToggleInspectMode,
}) => {
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);

  const targets = [
    { label: 'Header Title', selector: 'header h2' },
    { label: 'Action Button', selector: '#btnSpeed' },
    { label: 'Stage Canvas', selector: '#stage' },
    { label: 'Card Container', selector: '.app-card' },
  ];

  const handlePickTarget = (selector: string, label: string) => {
    setSelectedTarget(label);
    onSelectTarget(`Targeting [${label}]: `);
    onToggleInspectMode(false);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onToggleInspectMode(!isInspectMode)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition border ${
          isInspectMode
            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm animate-pulse'
            : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-800'
        }`}
        title="Click to inspect and target elements for prompt modification"
      >
        <Target className="w-3.5 h-3.5 text-amber-400" />
        <span>{isInspectMode ? 'Inspecting...' : 'Inspect Element'}</span>
      </button>

      {isInspectMode && (
        <div className="flex items-center gap-1 bg-slate-900 border border-amber-500/30 px-2 py-1 rounded-md text-xs text-amber-300 font-medium">
          <MousePointer className="w-3 h-3 text-amber-400 animate-bounce" />
          <span>Click target:</span>
          {targets.map((t) => (
            <button
              key={t.selector}
              onClick={() => handlePickTarget(t.selector, t.label)}
              className="px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border border-amber-500/30 text-[10px] transition"
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {selectedTarget && !isInspectMode && (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px]">
          Target: {selectedTarget}
          <button onClick={() => setSelectedTarget(null)} className="hover:text-amber-100">
            <X className="w-3 h-3" />
          </button>
        </span>
      )}
    </div>
  );
};
