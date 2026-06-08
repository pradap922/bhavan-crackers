'use client';

import React from 'react';
import { ShieldCheck, Eye, Key, Globe } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-12 transition-colors duration-300">
      {/* Header */}
      <div className="text-center space-y-4 transition-colors duration-300">
        <span className="bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase transition-colors duration-300">
          Security and trust
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl leading-tight transition-colors duration-300">
          Privacy Policy
        </h1>
        <div className="h-1.5 w-16 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-light max-w-2xl mx-auto leading-relaxed transition-colors duration-300">
          Your data privacy is essential to SRI VELAN CRACKERS. This policy explains how we collect, store, secure, and handle your user profiles and purchase transaction histories.
        </p>
      </div>

      {/* Content */}
      <div className="space-y-8 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-light transition-colors duration-300">
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <Eye className="h-5 w-5 text-brand-gold transition-colors duration-300" />
            1. Information Collection
          </h3>
          <p>
            We collect personal information necessary to build invoice billing records and deliver compliance containers, including your name, email, phone number, physical delivery address, and payment identification numbers. We do not store full credit card numbers or raw bank credentials on our local servers; all financial transactions are processed securely via encrypted Razorpay gateway channels.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <Key className="h-5 w-5 text-orange-500 transition-colors duration-300" />
            2. Data Retention & Access Control
          </h3>
          <p>
            Customer profiles and invoice logs are preserved to support warranty queries and regulatory taxation declarations. You can review or delete your registration record at any time by contacting our system operators at admin@srivelan-crackers.com. Access to customer shipping addresses is strictly limited to shipping compliance agents.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 space-y-3 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
            <Globe className="h-5 w-5 text-brand-cyan transition-colors duration-300" />
            3. Web Tracking & Cookies
          </h3>
          <p>
            SRI VELAN CRACKERS utilizes light caching cookies to sustain your shopping cart drawer items and capture age gate confirmations. These are strictly functional elements designed to prevent repeat verification triggers and preserve your checkout data across browser refreshes.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-black/40 text-center space-y-3.5 transition-colors duration-300">
          <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 flex items-center justify-center gap-2 transition-colors duration-300">
            <ShieldCheck className="h-5 w-5 text-green-400 transition-colors duration-300" />
            100% Secure SSL Channels
          </h3>
          <p className="max-w-md mx-auto text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
            SRI VELAN CRACKERS employs modern AES-256 endpoint encryptions. All customer profiles, checkouts, and JWT server interactions are safely isolated to protect against unauthorized interceptions.
          </p>
        </div>
      </div>
    </div>
  );
}
