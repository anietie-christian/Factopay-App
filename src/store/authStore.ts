import { create } from 'zustand';
import { TokenStore } from '../storage/tokenStore';
import { authApi } from '../api/authApi';
import { queryClient } from '../lib/queryClient';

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
      const refreshToken = await TokenStore.getRefreshToken();
      if (refreshToken) {
        try {
          await authApi.logout(refreshToken);
        } catch (e) {
          console.warn('Backend logout failed', e);
        }
      }
    } catch (e) {
      console.error('Logout failed', e);
    } finally {
      await TokenStore.clearTokens();
      queryClient.clear();
      set({ isAuthenticated: false, user: null });
    }
  },

  logoutAll: async () => {
    try {
      try {
        await authApi.logoutAll();
      } catch (e) {
        console.warn('Backend logout-all failed', e);
      }
    } catch (e) {
      console.error('Logout all failed', e);
    } finally {
      await TokenStore.clearTokens();
      queryClient.clear();
      set({ isAuthenticated: false, user: null });
    }
  },
}));
