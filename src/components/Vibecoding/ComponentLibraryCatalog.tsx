import React from 'react';
import { LayoutGrid, BarChart2, Music, ShoppingCart, FileText, UserCheck, Gamepad2, X, Plus } from 'lucide-react';

interface ComponentItem {
  id: string;
  title: string;
  category: string;
  desc: string;
  prompt: string;
  icon: React.ReactNode;
}

interface ComponentLibraryCatalogProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertComponent: (promptText: string) => void;
}

export const ComponentLibraryCatalog: React.FC<ComponentLibraryCatalogProps> = ({
  isOpen,
  onClose,
  onInsertComponent,
}) => {
  if (!isOpen) return null;

  const components: ComponentItem[] = [
    {
      id: 'stats',
      title: 'Telemetry Stats Grid',
      category: 'Analytics',
      desc: 'Interactive microsecond latency and snapshot metrics cards',
      prompt: 'Add an interactive telemetry stats grid card section with microsecond timing badges',
      icon: <BarChart2 className="w-5 h-5 text-sky-400" />,
    },
    {
      id: 'audio',
      title: 'Audio Synth Waveform',
      category: 'Media',
      desc: 'Neon dark mode audio player with frequency sliders and sound effects',
      prompt: 'Add a dark mode audio visualizer wave player section with frequency controls and sound effects',
      icon: <Music className="w-5 h-5 text-pink-400" />,
    },
    {
      id: 'store',
      title: 'E-Commerce Product Grid',
      category: 'Commerce',
      desc: 'Interactive store grid with visual cards and cart counter',
      prompt: 'Add an interactive e-commerce product card grid with add-to-cart buttons and cart counter',
      icon: <ShoppingCart className="w-5 h-5 text-amber-400" />,
    },
    {
      id: 'markdown',
      title: 'Markdown Notebook',
      category: 'Productivity',
      desc: 'Rich text markdown notebook with live word count stats',
      prompt: 'Add a rich text markdown notebook component with word stats and preview',
      icon: <FileText className="w-5 h-5 text-emerald-400" />,
    },
    {
      id: 'auth',
      title: 'User Profile & Auth Card',
      category: 'Identity',
      desc: 'User avatar badge, settings, and login status',
      prompt: 'Add a user profile account card section with avatar and settings toggle',
      icon: <UserCheck className="w-5 h-5 text-purple-400" />,
    },
    {
      id: 'game',
      title: '60FPS Canvas Game Engine',
      category: 'Entertainment',
      desc: 'Interactive HTML5 particle physics canvas stage',
      prompt: 'Add a 60FPS HTML5 canvas particle game stage with speed slider controls',
      icon: <Gamepad2 className="w-5 h-5 text-indigo-400" />,
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-purple-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Visual Component Library Catalog
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Component Grid */}
        <div className="p-6 grid grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto">
          {components.map((comp) => (
            <button
              key={comp.id}
              onClick={() => {
                onInsertComponent(comp.prompt);
                onClose();
              }}
              className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/40 text-left transition group shadow-md"
            >
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 group-hover:scale-105 transition-transform shrink-0">
                {comp.icon}
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-200 text-xs">{comp.title}</h4>
                  <Plus className="w-3.5 h-3.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{comp.desc}</p>
                <span className="inline-block text-[9px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20 uppercase font-semibold">
                  {comp.category}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
