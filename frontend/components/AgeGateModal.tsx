'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, Sparkles, Heart } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function AgeGateModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isUnderage, setIsUnderage] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Check sessionStorage on client-side mounting
    const isVerified = sessionStorage.getItem('sf_age_verified');
    if (isVerified !== 'true') {
      setIsOpen(true);
    }
  }, []);

  const handleVerify = () => {
    sessionStorage.setItem('sf_age_verified', 'true');
    setIsOpen(false);
  };

  const handleUnderage = () => {
    setIsUnderage(true);
  };

  if (!isOpen) return null;
  if (pathname.includes('/invoice')) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto transition-colors duration-300"
      role="dialog" 
      aria-modal="true"
      aria-labelledby="age-gate-title"
      aria-describedby="age-gate-desc"
    >
      {/* Immersive Blurred Backdrop overlay */}
      <div className="absolute inset-0 bg-white dark:bg-slate-900/90 backdrop-blur-xl transition-colors duration-300" />

      {/* Main Card */}
      <div className="relative w-full max-w-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-6 transition-colors duration-300">
        
        {/* Glow Sparkles Accent */}
        <div className="inline-flex p-3 rounded-full bg-orange-500/10 border border-brand-orange/20 text-orange-500 animate-bounce-slow shadow-glow-orange transition-colors duration-300">
          <ShieldAlert className="h-8 w-8 transition-colors duration-300" />
        </div>

        {!isUnderage ? (
          <>
            <div className="space-y-2 transition-colors duration-300">
              <h2 id="age-gate-title" className="font-display font-black text-2xl tracking-wide text-slate-900 dark:text-slate-50 transition-colors duration-300">
                Safety & Age Verification
              </h2>
              <div className="h-1 w-12 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
              <p id="age-gate-desc" className="text-xs text-slate-800 dark:text-slate-300 font-medium leading-relaxed transition-colors duration-300">
                Welcome to <span className="font-bold text-brand-orange dark:text-brand-gold transition-colors duration-300">SRI VELAN CRACKERS</span>. In compliance with the Indian Explosives Act and safety regulations, you must be 18 years of age or older to browse and purchase festive fireworks.
              </p>
            </div>

            <div className="bg-slate-100 dark:bg-black/30 border border-slate-300 dark:border-slate-700 rounded-2xl p-4 text-[10px] text-slate-800 dark:text-slate-300 font-bold text-left leading-normal space-y-1.5 transition-colors duration-300">
              <p className="flex items-center gap-1.5 text-brand-orange dark:text-brand-gold transition-colors duration-300">
                ✦ 100% Sivakasi Origin Assured
              </p>
              <p>
                ✦ Licensed safety shipping compliance standards in place
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2 transition-colors duration-300">
              <button
                onClick={handleVerify}
                className="flex-1 font-display font-extrabold text-xs py-3.5 bg-orange-500 text-slate-900 dark:text-slate-50 rounded-xl hover:bg-brand-gold hover:text-black transition-all shadow-glow-orange focus:outline-none focus:ring-2 focus:ring-brand-orange focus:ring-offset-2 focus:ring-offset-transparent"
              >
                I am 18 or older
              </button>
              <button
                onClick={handleUnderage}
                className="flex-1 font-display font-bold text-xs py-3.5 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 backdrop-blur-md hover:border-slate-400 dark:hover:border-white/20 text-slate-900 dark:text-slate-300 rounded-xl hover:bg-slate-300 dark:hover:bg-white/5 transition-all focus:outline-none focus:ring-2 focus:ring-slate-400 dark:focus:ring-white/20"
              >
                I am under 18
              </button>
            </div>

            <p className="text-[10px] text-slate-800 dark:text-gray-400 font-bold transition-colors duration-300">
              By confirming, you agree to our safety regulations and terms of service.
            </p>
          </>
        ) : (
          <div className="space-y-5 animate-pulse-slow transition-colors duration-300">
            <h2 className="font-display font-black text-xl text-red-500 transition-colors duration-300">
              Access Restricted
            </h2>
            <p className="text-xs text-slate-800 dark:text-slate-300 font-medium leading-relaxed transition-colors duration-300">
              We are sorry, but our products are restricted to individuals aged 18 and older. For safety, please consult an adult or parent for browsing.
            </p>
            <div className="h-0.5 w-full bg-slate-200 dark:bg-white/5 transition-colors duration-300" />
            <p className="text-[10px] text-slate-800 dark:text-gray-400 font-bold transition-colors duration-300">
              Safety is our absolute priority. Thank you for your cooperation!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
