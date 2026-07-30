import { apiClient } from './client';
import { WalletBalanceResponse } from './types';

export const walletApi = {
  getBalance: async (): Promise<WalletBalanceResponse> => {
    const response = await apiClient.get<WalletBalanceResponse>('/api/v1/wallet/balance/me/USD');
    return response.data;
  },
};
