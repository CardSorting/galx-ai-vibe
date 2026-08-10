import React from 'react';
import { Sparkles, X, ShoppingBag, BarChart3, Music, Gamepad2, FileText, UserCheck, ArrowRight } from 'lucide-react';

interface TemplateItem {
  id: string;
  title: string;
  category: string;
  badge: string;
  desc: string;
  prompt: string;
  icon: React.ReactNode;
}

interface VisualTemplateGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (promptText: string) => void;
}

export const VisualTemplateGalleryModal: React.FC<VisualTemplateGalleryModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  if (!isOpen) return null;

  const templates: TemplateItem[] = [
    {
      id: 'store',
      title: 'E-Commerce Storefront',
      category: 'Commerce',
      badge: '🛍️ Store',
      desc: 'Interactive digital product grid with item search, cart counter, and checkout preview',
      prompt: 'Build an interactive e-commerce product storefront with item search bar, cart counter, and dark glass card grid',
      icon: <ShoppingBag className="w-6 h-6 text-amber-400" />,
    },
    {
      id: 'dashboard',
      title: 'SaaS Metrics Dashboard',
      category: 'Analytics',
      badge: '📊 SaaS',
      desc: 'Minimalist financial and performance metrics cards with interactive charts',
      prompt: 'Build a minimalist dark mode SaaS telemetry dashboard with live performance cards and interactive chart controls',
      icon: <BarChart3 className="w-6 h-6 text-sky-400" />,
    },
    {
      id: 'audio',
      title: 'Audio Visualizer Synth',
      category: 'Media',
      badge: '🎵 Audio',
      desc: 'Neon dark mode audio player with frequency sliders and sound visualizer canvas',
      prompt: 'Build a neon dark mode audio visualizer synth player with frequency controls and interactive wave canvas',
      icon: <Music className="w-6 h-6 text-pink-400" />,
    },

    {
      id: 'arcade',
      title: 'Retro Arcade Game Stage',
      category: 'Entertainment',
      badge: '🕹️ 60FPS Game',
      desc: '60FPS HTML5 canvas particle physics game stage with speed and color controls',
      prompt: 'Build a retro 3D particle visualizer arcade game with speed boost, color shift, and custom logo asset',
      icon: <Gamepad2 className="w-6 h-6 text-purple-400" />,
    },
    {
      id: 'wiki',
      title: 'Markdown Knowledge Wiki',
      category: 'Productivity',
      badge: '📝 Wiki',
      desc: 'Dark mode rich text notebook with real-time word count stats and search bar',
      prompt: 'Create a dark mode markdown notes app with real-time word stats, search bar, and clean document sidebar',
      icon: <FileText className="w-6 h-6 text-emerald-400" />,
    },
    {
      id: 'portfolio',
      title: 'Personal Portfolio & Resume',
      category: 'Showcase',
      badge: '💼 Showcase',
      desc: 'Clean personal portfolio website with project gallery, skill badges, and contact modal',
      prompt: 'Build a sleek personal portfolio website with project gallery grid, skill badges, and dark glass hero section',
      icon: <UserCheck className="w-6 h-6 text-indigo-400" />,
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-sky-400" />
            <div>
              <h3 className="text-base font-bold text-slate-100">Visual App Template Gallery</h3>
              <p className="text-xs text-slate-400">Pick any pre-configured template to launch your app on device instantly</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gallery Grid */}
        <div className="p-8 grid grid-cols-3 gap-4 max-h-[75vh] overflow-y-auto">
          {templates.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => {
                onSelectTemplate(tpl.prompt);
                onClose();
              }}
              className="flex flex-col justify-between p-5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 text-left transition group shadow-lg space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 group-hover:scale-105 transition-transform">
                    {tpl.icon}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800">
                    {tpl.badge}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-100 text-sm">{tpl.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed line-clamp-2">{tpl.desc}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs font-semibold text-sky-400 group-hover:text-sky-300">
                <span>Launch Template</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
