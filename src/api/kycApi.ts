import { apiClient } from './client';
import { KycStatusResponse, KycSubmitRequest } from './types';

export const kycApi = {
  getKycStatus: async (): Promise<KycStatusResponse> => {
    const response = await apiClient.get<KycStatusResponse>('/api/v1/kyc/status');
    return response.data;
  },

  submitKycDocuments: async (data: KycSubmitRequest): Promise<void> => {
    await apiClient.post('/api/v1/kyc/submit', data);
  }
};
