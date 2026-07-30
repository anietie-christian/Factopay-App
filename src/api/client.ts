import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { TokenStore } from '../storage/tokenStore';
import { AuthTokens } from './types';

// The env variable will be loaded here. For now, use a fallback if not available
const API_URL = process.env.EXPO_PUBLIC_API_URL as string;

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// For idempotency keys, you typically generate a UUID for POST requests.
// Here is a simple random string generator for idempotency as a fallback if uuid isn't added,
// but we will assume for specific requests they might pass it in config.
apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await TokenStore.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Idempotency-Key injection for POST methods
  if (config.method?.toLowerCase() === 'post' && !config.headers['Idempotency-Key']) {
    config.headers['Idempotency-Key'] = crypto.randomUUID();
  }

  return config;
});

// Refresh logic variables
let isRefreshing = false;
let failedQueue: { resolve: (value?: unknown) => void; reject: (reason?: any) => void }[] = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean, _rateLimitRetry?: boolean };

    if (error.response?.status === 429 && !originalRequest._rateLimitRetry) {
      const retryAfterHeader = error.response.headers['retry-after'];
      const retryAfterSeconds = retryAfterHeader ? parseInt(retryAfterHeader, 10) : 60;

      // Inject the retryAfter time into the error object for UI components
      (error as any).retryAfter = retryAfterSeconds;

      const isAuthRoute = originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/register');

      if (isAuthRoute) {
        // Do not retry automatically for auth routes. Just pass the error with the message to the UI.
        if (error.response.data && typeof error.response.data === 'object') {
          (error.response.data as any).message = `Too many attempts. Please try again in ${retryAfterSeconds} seconds.`;
          (error.response.data as any).code = 'RATE_LIMITED';
        }
        return Promise.reject(error);
      } else {
        // Automatically retry for non-auth endpoints after the wait period
        originalRequest._rateLimitRetry = true;
        
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve(apiClient(originalRequest));
          }, retryAfterSeconds * 1000);
        });
      }
    }

    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/refresh')) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = 'Bearer ' + token;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await TokenStore.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Must use a separate axios instance or raw fetch to avoid interceptor loops
        const refreshResponse = await axios.post<AuthTokens>(`${API_URL}/api/v1/auth/refresh`, {
          refreshToken,
        });

        const newAccessToken = refreshResponse.data.accessToken;
        const newRefreshToken = refreshResponse.data.refreshToken;

        await TokenStore.setTokens(newAccessToken, newRefreshToken);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        processQueue(null, newAccessToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError, null);
        // Dispatch logout action or clear tokens
        await TokenStore.clearTokens();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
