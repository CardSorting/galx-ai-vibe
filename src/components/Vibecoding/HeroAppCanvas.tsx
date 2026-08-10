import React from 'react';
import { Camera, Sparkles } from 'lucide-react';
import { LiveAppPreview } from './LiveAppPreview';
import { PreviewSnapshotExporter } from './PreviewSnapshotExporter';
import { ThemePresetBar, ThemePreset } from './ThemePresetBar';

interface HeroAppCanvasProps {
  serverUrl: string;
  onSelectTheme: (theme: ThemePreset) => void;
  activeThemeId?: string;
}

export const HeroAppCanvas: React.FC<HeroAppCanvasProps> = ({
  serverUrl,
  onSelectTheme,
  activeThemeId,
}) => {
  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Friendly Playable Canvas Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-sky-400 animate-pulse" />
          <span className="font-bold text-sm text-slate-100">Live Playable App</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => PreviewSnapshotExporter.capturePreviewFrame()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/30 text-purple-200 text-xs font-bold transition shadow"
            title="Take a picture of your app"
          >
            <Camera className="w-4 h-4 text-purple-400" />
            <span>Take Photo</span>
          </button>
          <ThemePresetBar onSelectTheme={onSelectTheme} activeThemeId={activeThemeId} />
        </div>
      </div>

      {/* Main Full-Bleed Live App Container */}
      <div className="flex-1 overflow-hidden relative bg-slate-950">
        <LiveAppPreview serverUrl={serverUrl} />
      </div>
    </div>
  );
};
