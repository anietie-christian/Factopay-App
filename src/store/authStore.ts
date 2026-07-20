import { create } from 'zustand';
import { TokenStore } from '../storage/tokenStore';
import { apiClient } from '../api/client';

interface AuthState {
  isAuthenticated: boolean;
  user: any | null; // We can type this strictly later
  login: (accessToken: string, refreshToken: string, user?: any) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,

  login: async (accessToken: string, refreshToken: string, user?: any) => {
    await TokenStore.setTokens(accessToken, refreshToken);
    set({ isAuthenticated: true, user });
  },

  logout: async () => {
    try {
      // Optional: notify backend
      await apiClient.post('/api/v1/auth/logout');
    } catch (e) {
      console.error('Logout failed', e);
    } finally {
      await TokenStore.clearTokens();
      set({ isAuthenticated: false, user: null });
    }
  },

  logoutAll: async () => {
    try {
      // Notify backend to invalidate all sessions
      await apiClient.post('/api/v1/auth/logout-all');
    } catch (e) {
      console.error('Logout all failed', e);
    } finally {
      await TokenStore.clearTokens();
      set({ isAuthenticated: false, user: null });
    }
  },
}));
