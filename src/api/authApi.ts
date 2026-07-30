import { apiClient } from './client';
import { 
  AuthTokens, 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest,
  AuthSession
} from './types';

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/api/v1/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<{ userId: string }> => {
    const response = await apiClient.post<{ userId: string }>('/api/v1/auth/register', data);
    return response.data;
  },

  generateOtp: async (userId: string, type: string): Promise<void> => {
    await apiClient.post('/api/v1/auth/otp/generate', { userId, type });
  },

  verifyOtp: async (userId: string, code: string, type: string): Promise<void> => {
    await apiClient.post('/api/v1/auth/verify-otp', { userId, code, type });
  },

  verifyMfa: async (mfaToken: string, code: string): Promise<AuthTokens> => {
    const response = await apiClient.post<AuthTokens>('/api/v1/auth/verify-mfa', { mfaToken, code });
    return response.data;
  },

  forgotPassword: async (email: string): Promise<void> => {
    await apiClient.post('/api/v1/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await apiClient.post('/api/v1/auth/reset-password', { token, newPassword });
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.patch('/api/v1/auth/change-password', { currentPassword, newPassword });
  },

  refreshToken: async (refreshToken: string): Promise<AuthTokens> => {
    const response = await apiClient.post<AuthTokens>('/api/v1/auth/refresh', { refreshToken });
    return response.data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await apiClient.post('/api/v1/auth/logout', { refreshToken });
  },

  logoutAll: async (): Promise<void> => {
    await apiClient.post('/api/v1/auth/logout-all');
  },

  revokeSession: async (sessionId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/auth/sessions/${sessionId}`);
  },

  listSessions: async (): Promise<AuthSession[]> => {
    const response = await apiClient.get<AuthSession[]>('/api/v1/auth/sessions');
    return response.data;
  },
};
