import React, { useState } from 'react';
import { Target, Check, Crosshair } from 'lucide-react';

interface PointPromptInspectorProps {
  onSelectTargetPrompt: (targetPrefix: string) => void;
}

export const PointPromptInspector: React.FC<PointPromptInspectorProps> = ({ onSelectTargetPrompt }) => {
  const [isActive, setIsActive] = useState(false);

  const handleTrigger = () => {
    setIsActive(!isActive);
    if (!isActive) {
      onSelectTargetPrompt('Modify target UI element: ');
    }
  };

  return (
    <button
      type="button"
      onClick={handleTrigger}
      className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
        isActive
          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow animate-pulse'
          : 'bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300'
      }`}
      title="Click element in live preview to auto-populate prompt target"
    >
      <Crosshair className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
      <span>{isActive ? 'Click Target Element' : 'Point & Prompt'}</span>
    </button>
  );
};
