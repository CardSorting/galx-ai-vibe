import React, { useState } from 'react';
import { DiscoveryCard, DiscoveryOption, CardSelectionState } from '@/lib/lumi/card-sorting-engine';
import { PmFacilitatorAvatar } from './PmFacilitatorAvatar';
import { AppSpecInventoryTray } from './AppSpecInventoryTray';
import {
  Gamepad2,
  Music,
  BarChart2,
  FileText,
  Sparkles,
  Palette,
  Moon,
  Gift,
  Zap,
  Search,
  Star,
  Smile,
  Volume2,
  CheckCircle2,
  ArrowRight,
  Plus,
} from 'lucide-react';

interface UxCardSortingStageProps {
  card: DiscoveryCard;
  selectedOptionId?: string;
  onSelectOption: (option: DiscoveryOption) => void;
  selections: CardSelectionState['selections'];
}

export const UxCardSortingStage: React.FC<UxCardSortingStageProps> = ({
  card,
  selectedOptionId,
  onSelectOption,
  selections,
}) => {
  const [customInput, setCustomInput] = useState('');
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  const getIcon = (name: DiscoveryOption['iconName']) => {
    switch (name) {
      case 'game': return <Gamepad2 className="w-8 h-8 text-sky-400" />;
      case 'audio': return <Music className="w-8 h-8 text-pink-400" />;
      case 'chart': return <BarChart2 className="w-8 h-8 text-indigo-400" />;
      case 'notes': return <FileText className="w-8 h-8 text-emerald-400" />;
      case 'neon': return <Sparkles className="w-8 h-8 text-cyan-400" />;
      case 'sunset': return <Palette className="w-8 h-8 text-purple-400" />;
      case 'glass': return <Moon className="w-8 h-8 text-slate-300" />;
      case 'pastel': return <Gift className="w-8 h-8 text-pink-400" />;
      case 'speed': return <Zap className="w-8 h-8 text-yellow-400" />;
      case 'search': return <Search className="w-8 h-8 text-sky-400" />;
      case 'star': return <Star className="w-8 h-8 text-amber-400" />;
      case 'color': return <Palette className="w-8 h-8 text-pink-400" />;
      case 'pet': return <Smile className="w-8 h-8 text-emerald-400" />;
      case 'balloons': return <Gift className="w-8 h-8 text-purple-400" />;
      case 'sound': return <Volume2 className="w-8 h-8 text-indigo-400" />;
      case 'stats': return <BarChart2 className="w-8 h-8 text-sky-400" />;
      default: return <Sparkles className="w-8 h-8 text-purple-400" />;
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const customOpt: DiscoveryOption = {
      id: `custom_${Date.now()}`,
      title: `✨ Custom: ${customInput}`,
      desc: customInput,
      iconName: 'neon',
      promptFragment: customInput,
    };
    onSelectOption(customOpt);
    setCustomInput('');
    setIsCustomOpen(false);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-between bg-slate-950 px-4 py-6 font-sans select-none overflow-hidden relative">
      {/* Background Glow Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-600/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-sky-600/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Top AI PM Avatar Bar */}
      <div className="w-full relative z-10 pt-2">
        <PmFacilitatorAvatar currentStep={card.id - 1} />
      </div>

      {/* Main Single-Screen Questionnaire Card Container */}
      <div className="w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-2xl relative z-10 space-y-6 my-auto">
        {/* Step Progress Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-black uppercase tracking-wider">
              {card.stepTitle}
            </span>
            <span className="text-xs font-semibold text-slate-400">UX Discovery Deck</span>
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`h-2 rounded-full transition-all duration-300 ${
                  step === card.id
                    ? 'w-8 bg-purple-500 shadow-md shadow-purple-500/50'
                    : step < card.id
                    ? 'w-2 bg-emerald-400'
                    : 'w-2 bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Question Title & Subtitle */}
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center justify-center sm:justify-start gap-2">
            <Sparkles className="w-6 h-6 text-purple-400 animate-pulse shrink-0" />
            {card.question}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-medium">
            {card.subtitle}
          </p>
        </div>

        {/* 4 Interactive Discovery Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          {card.options.map((opt) => {
            const isSelected = opt.id === selectedOptionId;
            return (
              <button
                key={opt.id}
                onClick={() => onSelectOption(opt)}
                className={`text-left p-4 rounded-2xl border transition-all duration-200 group flex flex-col justify-between space-y-3 relative overflow-hidden shadow-lg ${
                  isSelected
                    ? 'bg-purple-950/70 border-purple-400 ring-2 ring-purple-500/50 scale-[1.02]'
                    : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800 hover:border-purple-500/40 hover:scale-[1.01]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 group-hover:scale-110 transition-transform">
                    {getIcon(opt.iconName)}
                  </div>
                  {isSelected ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="font-extrabold text-slate-100 text-sm group-hover:text-purple-200 transition-colors">
                    {opt.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium line-clamp-2">
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 5th Option: Inline Custom Idea Expansion Pill */}
        <div className="pt-2">
          {!isCustomOpen ? (
            <button
              onClick={() => setIsCustomOpen(true)}
              className="w-full py-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-950 border border-dashed border-slate-800 hover:border-purple-500/40 text-slate-400 hover:text-purple-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>✨ Or type a custom idea for this step...</span>
            </button>
          ) : (
            <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Type custom idea..."
                autoFocus
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-purple-500/40 text-slate-100 text-xs focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition shadow"
              >
                Add
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Collected Spec Inventory Tray */}
      <div className="w-full relative z-10 pb-2">
        <AppSpecInventoryTray selections={selections} />
      </div>
    </div>
  );
};
