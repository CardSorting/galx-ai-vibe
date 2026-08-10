import React, { useState } from 'react';
import { Type, Check, X, Edit3 } from 'lucide-react';

interface VisualDomEditorProps {
  onUpdateText: (newText: string) => void;
}

export const VisualDomEditor: React.FC<VisualDomEditorProps> = ({ onUpdateText }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onUpdateText(text);
      setIsOpen(false);
      setText('');
    }
  };

  return (
    <div className="relative font-sans text-xs">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition text-[11px]"
          title="Directly edit preview heading or button text"
        >
          <Edit3 className="w-3 h-3 text-sky-400" />
          <span>Inline Text Editor</span>
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="flex items-center gap-1 bg-slate-950 p-1.5 rounded-lg border border-sky-500 shadow-2xl">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type new heading or button text..."
            autoFocus
            className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none w-48 font-sans"
          />
          <button type="submit" className="p-1 rounded bg-sky-600 hover:bg-sky-500 text-white transition">
            <Check className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setIsOpen(false)} className="p-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 transition">
            <X className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  );
};
