'use client';

import React, { useEffect } from 'react';
import { useAuthStore } from '@sparkfest/shared/store/authStore';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return <>{children}</>;
}
