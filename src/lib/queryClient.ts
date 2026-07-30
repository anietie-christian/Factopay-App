import { QueryClient, QueryCache } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error: any) => {
      // 401 Unauthorized, meaning the token refresh failed entirely or was invalid.
      // This forces the user back to the login screen for security.
      if (error?.response?.status === 401) {
        useAuthStore.getState().logout();
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,        // 30 seconds
      gcTime: 5 * 60 * 1000,       // 5 minutes
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0, // Don't auto-retry mutations (especially financial ones)
    },
  },
});
