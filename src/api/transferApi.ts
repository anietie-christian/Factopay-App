import { apiClient } from './client';

export type FxQuote = {
  quoteId: string;
  sourceCurrency: string;
  targetCurrency: string;
  rate: number;
  expiresAt: number; // timestamp
  fee?: number;
};

export type TransferStatus = 'CREATED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type TransferResponse = {
  id: string;
  status: TransferStatus;
  recipientId: string;
  sourceCurrency: string;
  targetCurrency: string;
  amount: number;
  feeAmount: number;
  failureReason?: string;
  completedAt?: string;
  idempotencyKey?: string;
};

export const transferApi = {
  getLiveRate: async (source: string, target: string): Promise<number> => {
    const res = await apiClient.get(`/api/v1/rates/live?sourceCurrency=${source}&targetCurrency=${target}`);
    return res.data.rate;
  },

  getQuote: async (source: string, target: string, amount: number): Promise<FxQuote> => {
    const res = await apiClient.post(`/api/v1/rates/quote`, { sourceCurrency: source, targetCurrency: target, amount });
    return res.data;
  },

  initiateTransfer: async (
    quoteId: string, 
    recipientId: string, 
    idempotencyKey: string,
    amount: number
  ): Promise<TransferResponse> => {
    // The backend uses POST /api/v1/transfers
    const res = await apiClient.post('/api/v1/transfers', { quoteId, recipientId, amount }, {
      headers: { 'idempotency-key': idempotencyKey }
    });
    return res.data;
  },

  getTransferStatus: async (id: string): Promise<{status: TransferStatus}> => {
    const res = await apiClient.get(`/api/v1/transfers/${id}/status`);
    return res.data;
  },

  getTransfer: async (id: string): Promise<TransferResponse> => {
    const res = await apiClient.get(`/api/v1/transfers/${id}`);
    return res.data;
  },

  listTransfers: async (page = 1, limit = 20): Promise<{ items: TransferResponse[], total: number }> => {
    const res = await apiClient.get(`/api/v1/transfers?page=${page}&limit=${limit}`);
    return res.data;
  },

  getBlockchainHash: async (id: string): Promise<{ hash: string, network: string }> => {
    const res = await apiClient.get(`/api/v1/blockchain/transactions/${id}`);
    return res.data;
  }
};
