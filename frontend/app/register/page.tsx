'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Smartphone, Lock, User, MapPin, Building, Map, Mailbox } from 'lucide-react';
import { useAuthStore } from '@sparkfest/shared/store/authStore';
import { useUIStore } from '@sparkfest/shared/store/uiStore';
import api from '@sparkfest/shared/services/api';
import Link from 'next/link';

export default function CustomerRegisterPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const { addToast } = useUIStore();
  
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    state: '',
    district: '',
    address: '',
    pincode: ''
  });
  
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (formData.mobileNumber.length !== 10) {
      addToast('Mobile number must be exactly 10 digits', 'error');
      return;
    }
    if (formData.password.length < 8) {
      addToast('Password must be at least 8 characters long', 'error');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/customer/register', formData);
      if (res.data.success) {
        const userData = res.data.data;
        login(userData, userData.token);
        addToast(`Registration successful! Welcome to SparkFest, ${userData.name}!`, 'success');
        router.push('/dashboard');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Registration failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#05010F] pt-24 pb-12 flex flex-col justify-center px-4 transition-colors duration-300">
      <div className="w-full max-w-2xl mx-auto">
        <button 
          onClick={() => router.push('/login')}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-gray-400 hover:text-brand-orange mb-8 transition-colors duration-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </button>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-8 rounded-3xl shadow-xl space-y-8 relative overflow-hidden transition-colors duration-300">
          <div className="text-center space-y-2">
            <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white transition-colors duration-300">
              Create Account
            </h1>
            <p className="text-sm text-slate-500 dark:text-gray-400 transition-colors duration-300">
              Join SparkFest and get your crackers delivered safely.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Left Column */}
              <div className="space-y-5">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                    required
                  />
                </div>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Smartphone className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                  </div>
                  <input
                    type="tel"
                    name="mobileNumber"
                    placeholder="Mobile Number (10 digits)"
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value.replace(/\\D/g, '').slice(0, 10) })}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                    required
                  />
                </div>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    placeholder="Password (Min 8 chars)"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                    required
                  />
                </div>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                  </div>
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm Password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                    required
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-5">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Map className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                  </div>
                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                    required
                  />
                </div>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Building className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                  </div>
                  <input
                    type="text"
                    name="district"
                    placeholder="District"
                    value={formData.district}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                    required
                  />
                </div>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mailbox className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                  </div>
                  <input
                    type="text"
                    name="pincode"
                    placeholder="Pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                    required
                  />
                </div>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex pt-4 pointer-events-none">
                    <MapPin className="h-5 w-5 text-gray-400 group-focus-within:text-brand-orange transition-colors" />
                  </div>
                  <input
                    type="text"
                    name="address"
                    placeholder="Full Street Address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-4 rounded-xl shadow-glow-orange transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="text-center pt-6 border-t border-slate-100 dark:border-white/5">
            <p className="text-sm text-slate-500 dark:text-gray-400">
              Already have an account?{' '}
              <Link href="/login" className="text-brand-orange font-bold hover:underline transition-all">
                Login Here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
