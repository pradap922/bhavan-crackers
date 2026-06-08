'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Smartphone, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '@sparkfest/shared/store/authStore';
import { useUIStore } from '@sparkfest/shared/store/uiStore';
import api from '@sparkfest/shared/services/api';
import Link from 'next/link';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const { addToast } = useUIStore();
  
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobileNumber || mobileNumber.length !== 10) {
      addToast('Please enter a valid 10-digit mobile number', 'error');
      return;
    }
    if (!password) {
      addToast('Please enter your password', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/customer/login', { mobileNumber, password });
      if (res.data.success) {
        const userData = res.data.data;
        login(userData, userData.token);
        
        if (rememberMe) {
          localStorage.setItem('sf_remembered_mobile', mobileNumber);
        } else {
          localStorage.removeItem('sf_remembered_mobile');
        }

        addToast(`Welcome back, ${userData.name}!`, 'success');
        router.push('/dashboard');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Invalid credentials. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    const remembered = localStorage.getItem('sf_remembered_mobile');
    if (remembered) {
      setMobileNumber(remembered);
      setRememberMe(true);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#05010F] pt-24 pb-12 flex flex-col justify-center px-4 transition-colors duration-300">
      <div className="w-full max-w-md mx-auto">
        <button 
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-gray-400 hover:text-brand-orange mb-8 transition-colors duration-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Store
        </button>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-8 rounded-3xl shadow-xl space-y-8 relative overflow-hidden transition-colors duration-300">
          <div className="text-center space-y-2">
            <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white transition-colors duration-300">
              Welcome Back
            </h1>
            <p className="text-sm text-slate-500 dark:text-gray-400 transition-colors duration-300">
              Enter your mobile number and password to login.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-5">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Smartphone className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                </div>
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\\D/g, '').slice(0, 10))}
                  className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                  required
                />
              </div>
              
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-12 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-brand-orange transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-brand-orange focus:ring-brand-orange bg-transparent"
                />
                <span>Remember Me</span>
              </label>
              <button type="button" className="text-brand-orange hover:text-brand-orange/80 font-medium transition-colors">
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-4 rounded-xl shadow-glow-orange transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Secure Login'
              )}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100 dark:border-white/5">
            <p className="text-sm text-slate-500 dark:text-gray-400">
              Don't have an account?{' '}
              <Link href="/register" className="text-brand-orange font-bold hover:underline transition-all">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
