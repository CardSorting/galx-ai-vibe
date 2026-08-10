import React from 'react';
import { PlusCircle, LayoutGrid, Search, PlayCircle, BarChart3, Image } from 'lucide-react';

interface ComponentBlockPaletteProps {
  onAddBlock: (blockPrompt: string) => void;
  disabled?: boolean;
}

export const ComponentBlockPalette: React.FC<ComponentBlockPaletteProps> = ({ onAddBlock, disabled }) => {
  const blocks = [
    { label: '+ Add Stats Card', prompt: 'Add a new interactive telemetry stats card with microsecond metrics', icon: <BarChart3 className="w-3 h-3 text-sky-400" /> },
    { label: '+ Add Audio Player', prompt: 'Add a dark mode audio visualizer wave player section with play/pause button', icon: <PlayCircle className="w-3 h-3 text-pink-400" /> },
    { label: '+ Add Search Bar', prompt: 'Add a live search filter input bar to the top header', icon: <Search className="w-3 h-3 text-purple-400" /> },
    { label: '+ Add Image Gallery', prompt: 'Add an interactive AI image gallery grid to the main layout', icon: <Image className="w-3 h-3 text-emerald-400" /> },
  ];

  return (
    <div className="component-block-palette space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 px-1">
        <span className="flex items-center gap-1">
          <LayoutGrid className="w-3 h-3 text-purple-400" />
          Component Building Blocks
        </span>
        <span className="text-[10px] text-slate-500 font-normal">One-Click Assembly</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {blocks.map((block) => (
          <button
            key={block.label}
            onClick={() => onAddBlock(block.prompt)}
            disabled={disabled}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/40 text-slate-300 text-[11px] font-medium transition text-left disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {block.icon}
            <span className="truncate">{block.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
