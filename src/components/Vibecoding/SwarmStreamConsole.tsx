import React from 'react';
import { Cpu, CheckCircle2, Loader2, Sparkles, Shield, Code, Palette, Compass } from 'lucide-react';
import { sanitizeDisplayMessage } from './VoiceConversationAgent';

export interface SwarmThoughtStep {
  id: string;
  role: 'Architect' | 'Builder' | 'Designer' | 'Inspector';
  title: string;
  detail: string;
  timestamp: number;
  status: 'running' | 'completed' | 'failed';
}

interface SwarmStreamConsoleProps {
  steps: SwarmThoughtStep[];
  isBuilding: boolean;
}

export const SwarmStreamConsole: React.FC<SwarmStreamConsoleProps> = ({ steps, isBuilding }) => {
  const getRoleDisplayName = (role: SwarmThoughtStep['role']) => {
    switch (role) {
      case 'Architect': return '📐 Planner';
      case 'Builder': return '🔨 App Builder';
      case 'Designer': return '🎨 Asset Designer';
      case 'Inspector': return '🛡️ Quality Checker';
    }
  };

  const getRoleIcon = (role: SwarmThoughtStep['role']) => {
    switch (role) {
      case 'Architect': return <Compass className="w-3.5 h-3.5 text-purple-400" />;
      case 'Builder': return <Code className="w-3.5 h-3.5 text-sky-400" />;
      case 'Designer': return <Palette className="w-3.5 h-3.5 text-pink-400" />;
      case 'Inspector': return <Shield className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  const getRoleBadgeStyle = (role: SwarmThoughtStep['role']) => {
    switch (role) {
      case 'Architect': return 'bg-purple-500/10 text-purple-300 border-purple-500/20';
      case 'Builder': return 'bg-sky-500/10 text-sky-300 border-sky-500/20';
      case 'Designer': return 'bg-pink-500/10 text-pink-300 border-pink-500/20';
      case 'Inspector': return 'bg-amber-500/10 text-amber-300 border-amber-500/20';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
            AI Builder Activity Stream
          </h3>
        </div>
        {isBuilding && (
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-medium">
            <Loader2 className="w-3 h-3 animate-spin" />
            Building App...
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans text-xs">
        {steps.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-500 space-y-2 text-center">
            <Sparkles className="w-8 h-8 text-sky-500/40" />
            <p className="font-medium text-slate-400">AI Agents Ready</p>
            <p className="text-[11px] max-w-xs text-slate-500">
              Type what app you want to create in the box below to start building on your Mac.
            </p>
          </div>
        ) : (
          steps.map((step) => (
            <div
              key={step.id}
              className="p-3 rounded-lg bg-slate-900/70 border border-slate-800/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className={`flex items-center gap-1 px-2 py-0.5 rounded border ${getRoleBadgeStyle(step.role)} font-semibold text-[11px]`}>
                    {getRoleIcon(step.role)}
                    {getRoleDisplayName(step.role)}
                  </span>
                  <span className="font-semibold text-slate-200 text-xs">
                    {step.title}
                  </span>
                </div>
                <div>
                  {step.status === 'running' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
                  ) : step.status === 'completed' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                  )}
                </div>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed pl-1 break-words overflow-hidden">
                {sanitizeDisplayMessage(step.detail)}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
