import React from 'react';
import { LiveAppPreview } from './LiveAppPreview';

interface HeroAppCanvasProps {
  serverUrl: string;
}

export const HeroAppCanvas: React.FC<HeroAppCanvasProps> = ({ serverUrl }) => {
  return (
    <div className="w-full h-full bg-slate-950 rounded-2xl overflow-hidden shadow-2xl relative">
      <LiveAppPreview serverUrl={serverUrl} />
    </div>
  );
};
