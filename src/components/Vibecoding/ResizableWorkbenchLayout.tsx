import React, { useState, useRef } from 'react';
import { GripVertical } from 'lucide-react';

interface ResizableWorkbenchLayoutProps {
  leftPane: React.ReactNode;
  rightPane: React.ReactNode;
  initialLeftWidthPercent?: number;
}

export const ResizableWorkbenchLayout: React.FC<ResizableWorkbenchLayoutProps> = ({
  leftPane,
  rightPane,
  initialLeftWidthPercent = 32,
}) => {
  const [leftWidthPercent, setLeftWidthPercent] = useState(initialLeftWidthPercent);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      const clampedWidth = Math.max(20, Math.min(50, newWidth));
      setLeftWidthPercent(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div ref={containerRef} className="flex-1 flex overflow-hidden relative select-none">
      {/* Left Conversational Sidebar Pane */}
      <div style={{ width: `${leftWidthPercent}%` }} className="h-full overflow-hidden flex flex-col shrink-0">
        {leftPane}
      </div>

      {/* Interactive Resizer Handle */}
      <div
        onMouseDown={handleMouseDown}
        className={`w-1.5 hover:w-2 bg-slate-800 hover:bg-sky-500/50 cursor-col-resize flex items-center justify-center transition-all z-30 group ${
          isDragging ? 'bg-sky-500 w-2' : ''
        }`}
        title="Drag left or right to resize sidebar width"
      >
        <GripVertical className="w-3 h-3 text-slate-500 group-hover:text-sky-300 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Right Hero Canvas Preview Pane */}
      <div className="flex-1 h-full overflow-hidden flex flex-col min-w-0">
        {rightPane}
      </div>
    </div>
  );
};
