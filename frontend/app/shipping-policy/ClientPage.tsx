'use client';

import React from 'react';
import { Truck, ShieldAlert, MapPin, PackageCheck } from 'lucide-react';

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-12 transition-colors duration-300">
      {/* Header */}
      <div className="text-center space-y-4 transition-colors duration-300">
        <span className="bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase transition-colors duration-300">
          Safe transit
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl leading-tight transition-colors duration-300">
          Shipping & Delivery Policy
        </h1>
        <div className="h-1.5 w-16 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-light max-w-2xl mx-auto leading-relaxed transition-colors duration-300">
          SRI VELAN CRACKERS utilizes highly regulated transit channels equipped for safe hazardous cargo shipping. Read our logistics policy and delivery guidelines below.
        </p>
      </div>

      {/* Content */}
      <div className="space-y-8 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-light transition-colors duration-300">
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <Truck className="h-5 w-5 text-orange-500 transition-colors duration-300" />
            1. Specialized Thermal Containment
          </h3>
          <p>
            Fireworks are sensitive items that require stable, moisture-controlled shipping parameters. All SRI VELAN CRACKERS orders are packed at our Sivakasi headquarters in thick, dual-walled corrugated compliance boxes lined with fire-retardant thermal sheets. This specialized packaging keeps items completely dry, cool, and shielded from shocks during transport.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <ShieldAlert className="h-5 w-5 text-brand-gold transition-colors duration-300" />
            2. Licensed Logistics Partners
          </h3>
          <p>
            Due to legal guidelines under the Explosives Rules, standard air courier services are prohibited from transporting fireworks. All orders are dispatched via certified ground transport companies licensed to handle Class 1 hazardous goods. Our logistics vehicles operate with fully equipped thermal regulators and safety fire extinguishers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 transition-colors duration-300">
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
            <h4 className="font-display font-extrabold text-sm text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
              <ClockIcon className="h-4.5 w-4.5 text-brand-gold transition-colors duration-300" />
              Delivery Timelines
            </h4>
            <p className="text-xs transition-colors duration-300">
              Orders are dispatched within 24 to 48 hours from Sivakasi. Ground transit durations vary between 3 to 7 business working days depending on your regional distance.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
            <h4 className="font-display font-extrabold text-sm text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
              <MapPin className="h-4.5 w-4.5 text-orange-500 transition-colors duration-300" />
              Regional Shipping Restrictions
            </h4>
            <p className="text-xs transition-colors duration-300">
              We operate strictly in areas where the sale and storage of green fireworks are permitted by local authorities. We do not dispatch orders to regions where local municipal bans are active.
            </p>
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-black/40 text-center space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center justify-center gap-2 transition-colors duration-300">
            <PackageCheck className="h-5 w-5 text-green-400 transition-colors duration-300" />
            GST Invoice & Proof of Delivery
          </h3>
          <p className="max-w-md mx-auto text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
            A comprehensive, itemized 18% GST tax invoice is attached securely to the exterior compliance container. Upon delivery, an adult signature and age verification receipt must be provided to the compliance driver.
          </p>
        </div>
      </div>
    </div>
  );
}

function ClockIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
