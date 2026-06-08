'use client';

import React, { useState } from 'react';
import { auth, signInWithGoogle } from '@sparkfest/shared/services/firebase';
import { useUIStore } from '@sparkfest/shared/store/uiStore';
import api from '@sparkfest/shared/services/api';

interface GoogleSignInButtonProps {
  onSuccess: (userData: any, token: string) => void;
  isAdminLogin?: boolean;
}

export default function GoogleSignInButton({ onSuccess, isAdminLogin = false }: GoogleSignInButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useUIStore();

  const handleGoogleAuth = async () => {
    if (!auth) {
      addToast(
        'Google Authentication requires active Firebase API keys. Please use the secure credential form below.', 
        'error'
      );
      return;
    }

    setIsLoading(true);
    addToast('Connecting secure Google verification channel... 🔐', 'info');

    try {
      const result = await signInWithGoogle();
      const idToken = await result.user.getIdToken();
      await completeAuthWithBackend(idToken);
    } catch (err: any) {
      console.error('Google OAuth flow failed:', err);
      addToast(
        err.response?.data?.message || 
        'Google Authentication channel failed. Please check your network or enter credentials directly.', 
        'error'
      );
      setIsLoading(false);
    }
  };

  const completeAuthWithBackend = async (token: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/admin/google', {
        idToken: token,
        isAdminLogin
      });

      if (response.data.success) {
        const userData = response.data.data || response.data;
        onSuccess(userData, userData.token);
        addToast(`Google Authentication verified! Welcome, ${userData.name}! 🚀`, 'success');
      }
    } catch (err: any) {
      console.error('Backend Google Auth token sync failed:', err);
      addToast(err.response?.data?.message || 'Access Denied: Google profile is unauthorized.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleAuth}
      disabled={isLoading}
      className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 border border-gray-200 rounded-xl px-4 py-3.5 font-display font-black text-xs hover:bg-gray-50 active:bg-gray-100 transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
    >
      {isLoading ? (
        <div className="h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin transition-colors duration-300" />
      ) : (
        <svg className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110 transition-colors duration-300" viewBox="0 0 24 24">
          <path
            fill="#EA4335"
            d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.48 14.98 1 12 1 7.35 1 3.37 3.68 1.4 7.56l3.86 3C6.18 7.56 8.84 5.04 12 5.04z"
          />
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2 3.44-4.97 3.44-8.62z"
          />
          <path
            fill="#FBBC05"
            d="M5.26 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28L1.4 6.72C.51 8.5.01 10.49.01 12.5s.5 4 1.39 5.78l3.86-3z"
          />
          <path
            fill="#34A853"
            d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.89c-1.04.7-2.38 1.11-4.23 1.11-3.16 0-5.82-2.52-6.77-5.52l-3.86 3C3.37 20.32 7.35 23 12 23z"
          />
        </svg>
      )}
      <span>{isLoading ? 'Decrypting Secure session...' : 'Continue with Google'}</span>
    </button>
  );
}
