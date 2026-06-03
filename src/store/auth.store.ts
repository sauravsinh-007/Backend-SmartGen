import { create } from 'zustand';
import { authService } from '../services/auth.service';
import { storage } from '../utils/storage';
import type { User, AuthStatus, LoginPayload, SignupPayload } from '../types/auth.types';

interface AuthStore {
  user: User | null;
  status: AuthStatus;
  error: string | null;

  initialize: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  googleSignIn: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  status: 'idle',
  error: null,

  initialize: async () => {
    set({ status: 'loading' });
    try {
      const token = await storage.getAccessToken();
      if (!token) { set({ status: 'unauthenticated' }); return; }
      const user = await authService.getMe();
      set({ user, status: 'authenticated' });
    } catch {
      await storage.clearAuth();
      set({ status: 'unauthenticated', user: null });
    }
  },

  login: async (payload) => {
    set({ status: 'loading', error: null });
    try {
      const { user } = await authService.login(payload);
      set({ user, status: 'authenticated' });
    } catch (error: unknown) {
      const message = extractMessage(error);
      set({ status: 'unauthenticated', error: message });
      throw error;
    }
  },

  signup: async (payload) => {
    set({ status: 'loading', error: null });
    try {
      const { user } = await authService.signup(payload);
      set({ user, status: 'authenticated' });
    } catch (error: unknown) {
      const message = extractMessage(error);
      set({ status: 'unauthenticated', error: message });
      throw error;
    }
  },

  googleSignIn: async (idToken) => {
    set({ status: 'loading', error: null });
    try {
      const { user } = await authService.googleSignIn(idToken);
      set({ user, status: 'authenticated' });
    } catch (error: unknown) {
      const message = extractMessage(error);
      set({ status: 'unauthenticated', error: message });
      throw error;
    }
  },

  signOut: async () => {
    await authService.signOut();
    set({ user: null, status: 'unauthenticated', error: null });
  },

  refreshUser: async () => {
    try {
      const user = await authService.getMe();
      set({ user });
    } catch {
      // silently fail
    }
  },

  updateUser: (updates) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    }));
  },

  clearError: () => set({ error: null }),
}));

function extractMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    const axiosError = error as { response?: { data?: { message?: string } }; message?: string };
    return axiosError.response?.data?.message ?? axiosError.message ?? 'Something went wrong';
  }
  return 'Something went wrong';
}
