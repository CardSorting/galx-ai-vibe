import React, { useState } from 'react';
import { Image, Sparkles, Loader2, Plus, Layers } from 'lucide-react';

interface MLXAssetStudioProps {
  onGenerateAsset: (prompt: string, filename: string) => Promise<boolean>;
  assetFiles: string[];
}

export const MLXAssetStudio: React.FC<MLXAssetStudioProps> = ({ onGenerateAsset, assetFiles }) => {
  const [prompt, setPrompt] = useState('');
  const [filename, setFilename] = useState('app_icon.png');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      await onGenerateAsset(prompt, filename);
      setPrompt('');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-pink-400" />
          <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
            MLX Metal GPU Asset Engine
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded bg-pink-500/10 border border-pink-500/20 text-pink-300 text-[10px] font-semibold">
          On-Device Diffusion
        </span>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        <form onSubmit={handleSubmit} className="space-y-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
          <div>
            <label className="block text-[11px] font-medium text-slate-300 mb-1">
              Asset Prompt
            </label>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Neon cybernetic app logo mark, high resolution..."
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-pink-500 transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Target VFS Path
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none focus:border-pink-500 transition"
              />
            </div>
            <div className="pt-5">
              <button
                type="submit"
                disabled={!prompt.trim() || isGenerating}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white text-xs font-semibold transition shadow-lg shadow-pink-600/20"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Rendering...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Render Asset
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        <div>
          <h4 className="text-xs font-medium text-slate-400 mb-2 flex items-center gap-1.5">
            <Image className="w-3.5 h-3.5 text-slate-400" />
            Project Asset Gallery ({assetFiles.length})
          </h4>
          {assetFiles.length === 0 ? (
            <div className="p-4 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-lg">
              No assets generated yet
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {assetFiles.map((file) => (
                <div
                  key={file}
                  className="p-2 bg-slate-900 rounded border border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300 truncate"
                >
                  <span className="truncate">{file}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
