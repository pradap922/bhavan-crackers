'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ArrowRight, Lock } from 'lucide-react';
import GoogleSignInButton from '../../components/GoogleSignInButton';
import { useAuthStore } from '@sparkfest/shared/store/authStore';

export default function AdminLoginPage() {
  const router = useRouter();
  const { isAuthenticated, user, login } = useAuthStore();

  // If already authenticated as admin, go to dashboard
  useEffect(() => {
    if (isAuthenticated && user && ['admin', 'superadmin', 'super-admin', 'staff-admin'].includes(user.role)) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  const handleGoogleSuccess = (userData: any, token: string) => {
    login(userData, token);
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 flex flex-col justify-center px-4 relative overflow-hidden transition-colors duration-300">
      {/* Decorative Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,98,0,0.05),transparent_70%)] pointer-events-none transition-colors duration-300" />
      
      <div className="w-full max-w-sm mx-auto relative z-10">
        
        {/* Brand Header */}
        <div className="text-center mb-8 space-y-4">
          <div className="mx-auto w-16 h-16 bg-gold-gradient rounded-2xl flex items-center justify-center shadow-glow-orange transition-colors duration-300">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
          <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white transition-colors duration-300">
            Admin Control Center
          </h1>
          <p className="text-xs font-bold tracking-widest uppercase text-slate-500 dark:text-gray-400 transition-colors duration-300">
            Authorized personnel only
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 p-8 rounded-3xl shadow-xl backdrop-blur-md transition-colors duration-300">
          <div className="space-y-6">
            
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full text-red-500 text-[10px] font-bold tracking-wider uppercase mb-2 transition-colors duration-300">
                <Lock className="h-3 w-3" /> RESTRICTED ACCESS
              </div>
              <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed transition-colors duration-300">
                Authentication is restricted to authorized super-administrators only.
              </p>
            </div>

            <div className="pt-2">
              <GoogleSignInButton onSuccess={handleGoogleSuccess} isAdminLogin={true} />
            </div>

          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[10px] text-slate-400 dark:text-gray-500 mt-8 font-semibold tracking-wide transition-colors duration-300">
          SECURE CONNECTION ESTABLISHED • v2.0.1
        </p>

      </div>
    </div>
  );
}
