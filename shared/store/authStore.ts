import { create } from 'zustand';

interface User {
  _id: string;
  name: string;
  email?: string; // Optional for customers
  mobileNumber?: string;
  role: 'customer' | 'admin' | 'super-admin' | 'superadmin';
  state?: string;
  district?: string;
  address?: string;
  pincode?: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: (user, token) => {
    localStorage.setItem('sf_token', token);
    localStorage.setItem('sf_user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true, isLoading: false });
  },

  logout: () => {
    localStorage.removeItem('sf_token');
    localStorage.removeItem('sf_user');
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },

  initialize: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('sf_token');
      const userStr = localStorage.getItem('sf_user');
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          set({ user, token, isAuthenticated: true, isLoading: false });
        } catch (e) {
          localStorage.removeItem('sf_token');
          localStorage.removeItem('sf_user');
          set({ user: null, token: null, isAuthenticated: false, isLoading: false });
        }
      } else {
        set({ isLoading: false });
      }
    }
  }
}));
