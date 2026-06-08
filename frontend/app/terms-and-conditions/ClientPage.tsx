'use client';

import React from 'react';
import { Scale, ShieldCheck, HelpCircle, FileText } from 'lucide-react';

export default function TermsAndConditionsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-12 transition-colors duration-300">
      {/* Header */}
      <div className="text-center space-y-4 transition-colors duration-300">
        <span className="bg-brand-gold/10 border border-brand-gold/20 text-brand-gold text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase transition-colors duration-300">
          Legal agreement
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl leading-tight transition-colors duration-300">
          Terms & Conditions
        </h1>
        <div className="h-1.5 w-16 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-light max-w-2xl mx-auto leading-relaxed transition-colors duration-300">
          Please review these terms and conditions carefully. They represent the legal framework governing your interactions, purchases, and browsing logs on the SRI VELAN CRACKERS platform.
        </p>
      </div>

      {/* Content */}
      <div className="space-y-8 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-light transition-colors duration-300">
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <Scale className="h-5 w-5 text-orange-500 transition-colors duration-300" />
            1. Legal Age Declarations
          </h3>
          <p>
            By accessing SRI VELAN CRACKERS and buying celebration fireworks, you explicitly confirm that you are at least 18 years of age and hold the legal capacity to enter into binding purchase agreements. Any deliberate falsification of age parameters is a direct violation of our storefront rules and may expose the individual to legal liabilities under safety regulations.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <ShieldCheck className="h-5 w-5 text-brand-gold transition-colors duration-300" />
            2. Customer Compliance Responsibility
          </h3>
          <p>
            Fireworks are highly regulated safety products. You represent and guarantee that you will store and celebrate with our products strictly in accordance with municipal regulations, the Indian Explosives Act, local fire safety bylaws, and SRI VELAN CRACKERS safety directives. SRI VELAN CRACKERS holds zero liability for property damages, personal injuries, or regulatory penalties arising from the reckless, unlawful, or unsupervised usage of our products.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <FileText className="h-5 w-5 text-brand-purple transition-colors duration-300" />
            3. Accuracy of Billing & Product Specs
          </h3>
          <p>
            While we strive to provide accurate details regarding our spark series (including sound preview decibels and explosion visual tags), minor variations in sparkling displays, heights, and timings may happen in real-world environments. Invoices are subject to 18% GST computations which are automatically detailed during checkout procedures.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-black/40 text-center space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center justify-center gap-2 transition-colors duration-300">
            <HelpCircle className="h-5 w-5 text-brand-cyan transition-colors duration-300" />
            Arbitration & Governing Law
          </h3>
          <p className="max-w-md mx-auto text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
            These terms are governed by the laws of India. Any legal disputes, claims, or transactions relating to SRI VELAN CRACKERS fall under the exclusive jurisdiction of the regional courts of Tamil Nadu, India.
          </p>
        </div>
      </div>
    </div>
  );
}
