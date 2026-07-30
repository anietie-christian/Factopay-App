import { apiClient } from './client';

export interface UserProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  nationality: string | null;
  countryOfResidence: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  postalCode: string | null;
  avatarUrl: string | null;
  preferredCurrency: string;
  preferredLanguage: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  id: string;
  email: string;
  phoneNumber: string | null;
  kycStatus: string;
  kycTier: string;
  role: string;
  isActive: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isMfaEnabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  profile?: UserProfile;
}

export interface SessionSummary {
  id: string;
  ipAddress: string;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface MfaSetupResponse {
  secret: string;
  qrCodeUrl: string;
}

export interface MfaEnableResponse {
  backupCodes: string[];
}

export const userApi = {
  getProfile: async (): Promise<UserResponse> => {
    const response = await apiClient.get<UserResponse>('/api/v1/users/profile');
    return response.data;
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<UserResponse> => {
    const response = await apiClient.patch<UserResponse>('/api/v1/users/profile', data);
    return response.data;
  },

  setupMfa: async (): Promise<MfaSetupResponse> => {
    const response = await apiClient.post<MfaSetupResponse>('/api/v1/auth/mfa/setup');
    return response.data;
  },

  enableMfa: async (code: string): Promise<MfaEnableResponse> => {
    const response = await apiClient.post<MfaEnableResponse>('/api/v1/auth/mfa/enable', { code });
    return response.data;
  },

  disableMfa: async (code: string): Promise<void> => {
    await apiClient.post('/api/v1/auth/mfa/disable', { code });
  }
};
