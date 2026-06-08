'use client';

import React from 'react';
import { ShieldAlert, Flame, BookOpen, Clock, Heart, PhoneCall } from 'lucide-react';

export default function SafetyGuidelinesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 pt-32 pb-12 space-y-12 transition-colors duration-300">
      {/* Page Header */}
      <div className="text-center space-y-4 transition-colors duration-300">
        <span className="bg-orange-500/10 border border-brand-orange/20 text-orange-500 text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase transition-colors duration-300">
          Safety First Initiative
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl leading-tight transition-colors duration-300">
          Festive Safety Guidelines
        </h1>
        <div className="h-1.5 w-16 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-light max-w-2xl mx-auto leading-relaxed transition-colors duration-300">
          At SRI VELAN CRACKERS, your safety is our ultimate priority. Please read and follow these legal and safe handling instructions carefully before celebrating with our spark series and fireworks collection.
        </p>
      </div>

      {/* Safety Card Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 transition-colors duration-300">
        
        {/* Storage Protocols */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-4 transition-colors duration-300">
          <div className="bg-brand-gold/10 border border-brand-gold/20 p-3 rounded-xl text-brand-gold w-fit transition-colors duration-300">
            <BookOpen className="h-6 w-6 transition-colors duration-300" />
          </div>
          <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">Safe Storage & Preparation</h3>
          <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
            <li>✔ Keep fireworks in a cool, dry place inside their original thermal sealed compliance crate.</li>
            <li>✔ Store away from direct sunlight, flammable substances, electrical sources, and children.</li>
            <li>✔ Never open or alter individual cracker casings or attempt to construct DIY fireworks.</li>
          </ul>
        </div>

        {/* Handling Protocols */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-4 transition-colors duration-300">
          <div className="bg-orange-500/10 border border-brand-orange/20 p-3 rounded-xl text-orange-500 w-fit transition-colors duration-300">
            <Flame className="h-6 w-6 transition-colors duration-300" />
          </div>
          <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">Safe Handling & Ignition</h3>
          <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
            <li>✔ Always light celebration fireworks outdoors on flat, non-flammable concrete surfaces.</li>
            <li>✔ Keep a bucket of water and a sand bag nearby for immediate cooling or emergency disposal.</li>
            <li>✔ Maintain a minimum safe distance of 15 feet after lighting the spark fuse. Never stand directly over any item.</li>
          </ul>
        </div>
      </div>

      {/* Crucial Supervision Notice Banner */}
      <div className="bg-gradient-to-r from-brand-orange/10 via-brand-purple/10 to-transparent border border-brand-orange/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 shadow-2xl transition-colors duration-300">
        <div className="bg-orange-500/10 border border-brand-orange/20 p-4 rounded-full text-orange-500 shrink-0 animate-pulse transition-colors duration-300">
          <ShieldAlert className="h-8 w-8 transition-colors duration-300" />
        </div>
        <div className="space-y-2 text-center md:text-left transition-colors duration-300">
          <span className="text-[10px] tracking-widest font-black uppercase text-orange-500 transition-colors duration-300">mandatory supervision</span>
          <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">Adult Supervision Required</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
            Children under 18 must never handle or light fireworks. All sparklers and family celebration products must be ignited under direct and constant adult supervision to prevent accidental contact.
          </p>
        </div>
      </div>

      {/* Eco-Friendly awareness */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-4 transition-colors duration-300">
        <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
          <span className="text-brand-gold transition-colors duration-300">✦</span> Green Certified Eco-Friendly Formulas
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
          SRI VELAN CRACKERS partners exclusively with certified manufacturers in Sivakasi who adhere to CSIR-NEERI guidelines. Our low-smoke formulations emit significantly fewer particles and particulate matter (PM 2.5), using nitrate-free green compounds that prioritize both human and environmental safety.
        </p>
      </div>

      {/* Emergency Contact */}
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-black/40 text-center space-y-4 transition-colors duration-300">
        <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-slate-50 flex items-center justify-center gap-2 transition-colors duration-300">
          <PhoneCall className="h-5 w-5 text-orange-500 transition-colors duration-300" />
          Need Help or Have Safety Questions?
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-light max-w-md mx-auto leading-relaxed transition-colors duration-300">
          If you have any questions regarding thermal storage or fire extinguisher preparation, please contact our 24/7 safety support helpline.
        </p>
        <div className="flex justify-center gap-4 transition-colors duration-300">
          <a
            href="tel:+919876543210"
            className="text-xs font-bold bg-orange-500 border border-brand-orange text-white px-4 py-2 rounded-xl hover:bg-orange-600 transition-all shadow-glow-orange"
          >
            📞 Safety Officer: +91 98765 43210
          </a>
        </div>
      </div>
    </div>
  );
}
