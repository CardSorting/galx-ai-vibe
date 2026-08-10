'use client';

import React, { useEffect, useRef } from 'react';

interface AudioWaveformVisualizerProps {
  isListening: boolean;
}

export const AudioWaveformVisualizer: React.FC<AudioWaveformVisualizerProps> = ({ isListening }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!isListening) return;

      const barCount = 24;
      const barWidth = 4;
      const spacing = 6;
      const startX = (canvas.width - (barCount * (barWidth + spacing))) / 2;

      phase += 0.15;

      for (let i = 0; i < barCount; i++) {
        const height = Math.sin(phase + i * 0.4) * 16 + 22;
        const x = startX + i * (barWidth + spacing);
        const y = (canvas.height - height) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + height);
        gradient.addColorStop(0, '#38bdf8');
        gradient.addColorStop(0.5, '#c084fc');
        gradient.addColorStop(1, '#f472b6');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, height, 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isListening]);

  if (!isListening) return null;

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={60}
      className="mx-auto rounded-xl pointer-events-none animate-fade-in"
    />
  );
};
