import React from 'react';
import { Palette, Sparkles } from 'lucide-react';

export interface ThemePreset {
  id: string;
  name: string;
  badge: string;
  colors: {
    bg: string;
    card: string;
    accent: string;
    text: string;
    border: string;
  };
}

interface ThemePresetBarProps {
  onSelectTheme: (theme: ThemePreset) => void;
  activeThemeId?: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    badge: '🌌 Neon',
    colors: {
      bg: '#030712',
      card: 'rgba(15, 23, 42, 0.8)',
      accent: '#38bdf8',
      text: '#f8fafc',
      border: 'rgba(56, 189, 248, 0.3)',
    },
  },
  {
    id: 'emerald',
    name: 'Minimal Emerald',
    badge: '🌿 Emerald',
    colors: {
      bg: '#022c22',
      card: 'rgba(6, 78, 59, 0.7)',
      accent: '#34d399',
      text: '#ecfdf5',
      border: 'rgba(52, 211, 153, 0.3)',
    },
  },
  {
    id: 'vaporwave',
    name: 'Sunset Vaporwave',
    badge: '🌅 Vaporwave',
    colors: {
      bg: '#181825',
      card: 'rgba(49, 36, 74, 0.8)',
      accent: '#f472b6',
      text: '#fdf4ff',
      border: 'rgba(244, 114, 182, 0.3)',
    },
  },
  {
    id: 'glassmorphism',
    name: 'Glassmorphic Dark',
    badge: '🪟 Glass',
    colors: {
      bg: '#090d16',
      card: 'rgba(30, 41, 59, 0.5)',
      accent: '#818cf8',
      text: '#f8fafc',
      border: 'rgba(255, 255, 255, 0.15)',
    },
  },
  {
    id: 'clean-light',
    name: 'Clean Light Mode',
    badge: '☀️ Light',
    colors: {
      bg: '#f8fafc',
      card: '#ffffff',
      accent: '#0284c7',
      text: '#0f172a',
      border: 'rgba(15, 23, 42, 0.12)',
    },
  },
];

export const ThemePresetBar: React.FC<ThemePresetBarProps> = ({ onSelectTheme, activeThemeId }) => {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
      <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
        <Palette className="w-3 h-3 text-pink-400" />
        Themes:
      </span>
      {THEME_PRESETS.map((preset) => {
        const isActive = activeThemeId === preset.id;
        return (
          <button
            key={preset.id}
            onClick={() => onSelectTheme(preset)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition border shrink-0 ${
              isActive
                ? 'bg-pink-500/20 text-pink-300 border-pink-500/40 shadow-sm'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/20"
              style={{ backgroundColor: preset.colors.accent }}
            />
            <span>{preset.badge}</span>
          </button>
        );
      })}
    </div>
  );
};
