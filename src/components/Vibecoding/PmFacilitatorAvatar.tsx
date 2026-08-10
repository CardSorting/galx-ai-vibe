import React from 'react';
import { Bot, Sparkles, MessageSquareQuote } from 'lucide-react';

interface PmFacilitatorAvatarProps {
  currentStep: number;
}

export const PmFacilitatorAvatar: React.FC<PmFacilitatorAvatarProps> = ({ currentStep }) => {
  const getSpeechText = () => {
    switch (currentStep) {
      case 0:
        return "Hey there! I'm LUMI, your AI PM. Let's design your dream app together! First, what kind of app world are we building?";
      case 1:
        return "Awesome choice! Now let's pick a visual style that will wow your users.";
      case 2:
        return "Love it! What's the primary interaction that will keep users engaged?";
      case 3:
        return "Almost ready! Pick one final magic superpower feature for your app.";
      default:
        return "Building your magic app step-by-step...";
    }
  };

  return (
    <div className="flex items-center gap-3 bg-slate-900/90 border border-purple-500/30 p-3.5 rounded-2xl shadow-xl backdrop-blur-xl max-w-xl mx-auto">
      <div className="relative shrink-0">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-sky-500 p-0.5 shadow-lg shadow-purple-500/30 flex items-center justify-center">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Bot className="w-6 h-6 text-purple-300 animate-pulse" />
          </div>
        </div>
        <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-slate-950"></span>
        </span>
      </div>

      <div className="flex-1 space-y-0.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span>LUMI (AI Lead Product Manager)</span>
        </div>
        <p className="text-xs text-slate-200 font-medium leading-relaxed">
          "{getSpeechText()}"
        </p>
      </div>
    </div>
  );
};
