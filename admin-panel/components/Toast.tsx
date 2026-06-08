'use client';

import React from 'react';
import { X, Sparkles, AlertCircle, Info } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@sparkfest/shared/store/uiStore';

export default function Toast() {
  const { toasts, removeToast } = useUIStore();
  const pathname = usePathname();

  if (toasts.length === 0) return null;
  if (pathname.includes('/invoice')) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 space-y-3.5 max-w-sm w-full pointer-events-none transition-colors duration-300">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl glass backdrop-blur-md border shadow-2xl transition-all duration-300 animate-sparkle ${
              isSuccess
                ? 'border-brand-orange/30 bg-orange-500/10 shadow-glow-orange text-white'
                : isError
                ? 'border-red-500/30 bg-red-500/10 shadow-glow-purple text-white'
                : 'border-brand-cyan/30 bg-brand-cyan/10 shadow-glow-purple text-white'
            }`}
          >
            <div className="flex items-center gap-2.5 transition-colors duration-300">
              {isSuccess && <Sparkles className="h-5 w-5 text-brand-gold shrink-0 animate-bounce-slow transition-colors duration-300" />}
              {isError && <AlertCircle className="h-5 w-5 text-red-400 shrink-0 transition-colors duration-300" />}
              {!isSuccess && !isError && <Info className="h-5 w-5 text-brand-cyan shrink-0 transition-colors duration-300" />}
              
              <span className="text-xs font-bold font-sans tracking-wide leading-relaxed transition-colors duration-300">
                {toast.message}
              </span>
            </div>
            
            <button
              onClick={() => removeToast(toast.id)}
              className="p-0.5 rounded-lg hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-white transition-all shrink-0"
            >
              <X className="h-4 w-4 transition-colors duration-300" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
