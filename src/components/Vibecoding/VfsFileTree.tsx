import React, { useState } from 'react';
import { FolderTree, FileCode, FileText, FileImage, Undo2, ChevronRight, Eye } from 'lucide-react';

export interface VfsEntry {
  path: string;
  size: number;
  updatedAt: number;
}

interface VfsFileTreeProps {
  entries: VfsEntry[];
  onSelectFile: (path: string) => void;
  selectedFile: string | null;
  onRewindSnapshot: (index: number) => void;
}

export const VfsFileTree: React.FC<VfsFileTreeProps> = ({
  entries,
  onSelectFile,
  selectedFile,
  onRewindSnapshot,
}) => {
  const getFileIcon = (path: string) => {
    if (path.endsWith('.html') || path.endsWith('.js') || path.endsWith('.css')) {
      return <FileCode className="w-3.5 h-3.5 text-sky-400" />;
    }
    if (path.endsWith('.png') || path.endsWith('.svg') || path.endsWith('.jpg')) {
      return <FileImage className="w-3.5 h-3.5 text-pink-400" />;
    }
    return <FileText className="w-3.5 h-3.5 text-slate-400" />;
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <FolderTree className="w-4 h-4 text-purple-400" />
          <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
            Session VFS & State Snapshots
          </h3>
        </div>
        <button
          onClick={() => onRewindSnapshot(0)}
          className="flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-sky-400 transition"
          title="Rewind to Turn 0 Pointer"
        >
          <Undo2 className="w-3 h-3" />
          O(1) Rewind
        </button>
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {entries.length === 0 ? (
          <div className="p-4 text-center text-slate-500 text-xs">No files in VFS</div>
        ) : (
          entries.map((entry) => {
            const isSelected = selectedFile === entry.path;
            return (
              <button
                key={entry.path}
                onClick={() => onSelectFile(entry.path)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono transition ${
                  isSelected
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {getFileIcon(entry.path)}
                  <span className="truncate">{entry.path}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  <span>{formatSize(entry.size)}</span>
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
