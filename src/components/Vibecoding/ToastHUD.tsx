'use client';

import React, { useEffect, useState } from 'react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'amber';
  title: string;
  message: string;
}

let toastListener: ((toast: ToastMessage) => void) | null = null;

export function showToast(title: string, message: string, type: 'success' | 'info' | 'amber' = 'amber') {
  if (toastListener) {
    toastListener({
      id: `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type,
      title,
      message,
    });
  }
}

export function ToastHUD() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    toastListener = (newToast) => {
      setToasts((prev) => [...prev.slice(-4), newToast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 3500);
    };

    return () => {
      toastListener = null;
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-16 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto bg-[#0f121c]/95 border border-amber-500/30 text-slate-100 p-3.5 rounded-2xl shadow-2xl backdrop-blur-xl flex items-start gap-3 animate-in slide-in-from-right-5 duration-200"
        >
          <div className="text-xl">
            {t.type === 'success' ? '✅' : t.type === 'info' ? 'ℹ️' : '⚡'}
          </div>
          <div className="flex-1">
            <div className="text-xs font-bold text-slate-100">{t.title}</div>
            <div className="text-[11px] text-slate-300 font-mono mt-0.5">{t.message}</div>
          </div>
          <button
            onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
            className="text-slate-400 hover:text-slate-200 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
