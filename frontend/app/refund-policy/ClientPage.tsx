'use client';

import React from 'react';
import { RefreshCcw, ShieldAlert, Award, PackageCheck } from 'lucide-react';

export default function RefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-12 transition-colors duration-300">
      {/* Header */}
      <div className="text-center space-y-4 transition-colors duration-300">
        <span className="bg-orange-500/10 border border-brand-orange/20 text-orange-500 text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase transition-colors duration-300">
          Billing integrity
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl leading-tight transition-colors duration-300">
          Refund & Cancellation Policy
        </h1>
        <div className="h-1.5 w-16 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-light max-w-2xl mx-auto leading-relaxed transition-colors duration-300">
          Clear, honest billing is central to SRI VELAN CRACKERS. Here are our terms regarding order cancellations, transit damages, and refund processing intervals.
        </p>
      </div>

      {/* Content */}
      <div className="space-y-8 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-light transition-colors duration-300">
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <RefreshCcw className="h-5 w-5 text-orange-500 animate-spin-slow transition-colors duration-300" />
            1. Order Cancellations
          </h3>
          <p>
            Due to the highly specialized hazardous cargo shipping protocols required for fireworks, orders cannot be cancelled once they have been compiled, thermal-wrapped, and dispatched from our Sivakasi packing yard. You can cancel your order for a 100% refund up to 12 hours after placing it, provided dispatch has not yet initiated.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <ShieldAlert className="h-5 w-5 text-brand-gold transition-colors duration-300" />
            2. Transit Damages & Shortages
          </h3>
          <p>
            In the rare event that your compliance container arrives damaged, or items are missing from your festive collection boxes:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1.5 transition-colors duration-300">
            <li>Take clear photographs of the sealed crate and any damaged individual cracker boxes immediately upon receipt.</li>
            <li>Submit a transit support ticket with your Order ID and photo attachments to support@srivelan-crackers.com within 24 hours of delivery.</li>
            <li>Upon verification by our support team, we will issue a direct refund for the value of the missing or damaged items or dispatch replacement units free of cost.</li>
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <PackageCheck className="h-5 w-5 text-brand-purple transition-colors duration-300" />
            3. Non-Returnable Items
          </h3>
          <p>
            For safety and legal compliance, we cannot accept physical returns of fireworks once they have been delivered to a residential address. Fireworks that have been unpacked, exposed to moisture, or removed from their secondary containment casings are strictly non-returnable.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-black/40 text-center space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center justify-center gap-2 transition-colors duration-300">
            <Award className="h-5 w-5 text-brand-gold animate-sparkle transition-colors duration-300" />
            Customer Protection Guarantee
          </h3>
          <p className="max-w-md mx-auto text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
            Approved refunds are credited directly back to the original funding source within 5 to 7 operational working days, tracked through direct billing notification alerts.
          </p>
        </div>
      </div>
    </div>
  );
}
