import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
  isPro: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string) => Promise<void>;
  register: (name: string, email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email: string) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (!email.includes('@')) {
        throw new Error('Invalid email address');
      }

      // Success - In a real app we'd wait for OTP, here we just simulate sending it
      set({ isLoading: false });
      return Promise.resolve();
    } catch (error: unknown) {
      const err = error as Error;
      set({ error: err.message, isLoading: false });
      return Promise.reject(err);
    }
  },

  register: async (name: string, email: string) => {
     set({ isLoading: true, error: null });
     try {
       await new Promise(resolve => setTimeout(resolve, 1500));
       if (name.length < 2) throw new Error('Name must be at least 2 characters');
       if (!email.includes('@')) throw new Error('Invalid email address');
       
       set({ isLoading: false });
       return Promise.resolve();
     } catch (error: unknown) {
       const err = error as Error;
       set({ error: err.message, isLoading: false });
       return Promise.reject(err);
     }
  },

  verifyOtp: async (email: string, otp: string) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (otp !== '123456') { // Mock OTP
        throw new Error('Invalid OTP code. Use 123456');
      }

      // Login success
      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: email.split('@')[0], // Generate fake name from email
        email,
        isPro: email.includes('pro')
      };

      set({ user: mockUser, isAuthenticated: true, isLoading: false });
      // In a real app we would save token to localStorage here
      return Promise.resolve();
    } catch (error: unknown) {
      const err = error as Error;
      set({ error: err.message, isLoading: false });
      return Promise.reject(err);
    }
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
    // Clear localStorage here
  },

  clearError: () => set({ error: null })
}));
