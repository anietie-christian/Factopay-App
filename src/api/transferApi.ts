import { apiClient } from './client';

export type FxQuote = {
  quoteId: string;
  sourceCurrency: string;
  targetCurrency: string;
  rate: number;
  expiresAt: number; // timestamp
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

// Mock data stores
let activeQuote: FxQuote | null = null;
const transferStore: Record<string, TransferResponse> = {};
const processedIdempotencyKeys = new Set<string>();
let mockedBalance = 4250.00; // Assuming initial balance for the flow

export const transferApi = {
  getLiveRate: async (source: string, target: string): Promise<number> => {
    try {
      const res = await apiClient.get(`/api/v1/rates/live?source=${source}&target=${target}`);
      return res.data.rate;
    } catch (err: any) {
      if (err.response?.status === 404 || true) {
        // Mock fallback
        const rate = source === 'USD' && target === 'EUR' ? 0.92 : 1.0;
        return rate;
      }
      throw err;
    }
  },

  getQuote: async (source: string, target: string, amount: number): Promise<FxQuote> => {
    try {
      const res = await apiClient.post(`/api/v1/rates/quote`, { source, target, amount });
      return res.data;
    } catch (err: any) {
      if (err.response?.status === 404 || true) {
        // Mock fallback
        const rate = source === 'USD' && target === 'EUR' ? 0.92 : 1.0;
        activeQuote = {
          quoteId: `quote_${Date.now()}`,
          sourceCurrency: source,
          targetCurrency: target,
          rate,
          expiresAt: Date.now() + 30000, // 30 seconds
        };
        return activeQuote;
      }
      throw err;
    }
  },

  initiateTransfer: async (
    quoteId: string, 
    recipientId: string, 
    idempotencyKey: string,
    amount: number
  ): Promise<TransferResponse> => {
    try {
      const res = await apiClient.post('/api/v1/transfers/initiate', { quoteId, recipientId, amount }, {
        headers: { 'Idempotency-Key': idempotencyKey }
      });
      return res.data;
    } catch (err: any) {
      if (err.response?.status === 404 || true) {
        if (processedIdempotencyKeys.has(idempotencyKey)) {
          // Double-submit protection
          const existing = Object.values(transferStore).find(t => t.idempotencyKey === idempotencyKey);
          if (existing) return existing;
        }

        if (activeQuote && activeQuote.quoteId === quoteId && Date.now() > activeQuote.expiresAt) {
          throw new Error('FX_QUOTE_EXPIRED');
        }

        if (amount > mockedBalance) {
          throw new Error('INSUFFICIENT_BALANCE');
        }

        mockedBalance -= amount;
        processedIdempotencyKeys.add(idempotencyKey);

        const newTransfer: TransferResponse = {
          id: `tf_${Date.now()}`,
          status: 'CREATED',
          recipientId,
          sourceCurrency: activeQuote?.sourceCurrency || 'USD',
          targetCurrency: activeQuote?.targetCurrency || 'EUR',
          amount,
          feeAmount: 1.99,
          idempotencyKey
        };
        
        transferStore[newTransfer.id] = newTransfer;

        // Simulate state transition over time
        setTimeout(() => {
          if (transferStore[newTransfer.id]) {
            transferStore[newTransfer.id].status = 'PROCESSING';
          }
        }, 3000);

        setTimeout(() => {
          if (transferStore[newTransfer.id]) {
            transferStore[newTransfer.id].status = 'COMPLETED';
            transferStore[newTransfer.id].completedAt = new Date().toISOString();
          }
        }, 7000);

        return newTransfer;
      }
      throw err;
    }
  },

  getTransferStatus: async (id: string): Promise<{status: TransferStatus}> => {
    try {
      const res = await apiClient.get(`/api/v1/transfers/${id}/status`);
      return res.data;
    } catch (err: any) {
      if (err.response?.status === 404 || true) {
        if (!transferStore[id]) throw new Error('Transfer not found');
        return { status: transferStore[id].status };
      }
      throw err;
    }
  },

  getTransfer: async (id: string): Promise<TransferResponse> => {
    try {
      const res = await apiClient.get(`/api/v1/transfers/${id}`);
      return res.data;
    } catch (err: any) {
      if (err.response?.status === 404 || true) {
        if (!transferStore[id]) throw new Error('Transfer not found');
        return transferStore[id];
      }
      throw err;
    }
  },

  getBlockchainHash: async (id: string): Promise<{ hash: string, network: string }> => {
    try {
      const res = await apiClient.get(`/api/v1/blockchain/transactions/${id}`);
      return res.data;
    } catch (err: any) {
      if (err.response?.status === 404 || true) {
        return { 
          hash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
          network: 'Ethereum (Sepolia)'
        };
      }
      throw err;
    }
  }
};
