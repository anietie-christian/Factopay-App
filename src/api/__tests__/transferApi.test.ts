import { transferApi } from '../transferApi';
import { apiClient } from '../client';

jest.mock('../client', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

describe('transferApi', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('getLiveRate calls correct endpoint', async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce({ data: { rate: 1.5 } });
    const rate = await transferApi.getLiveRate('USD', 'EUR');
    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/rates/live?sourceCurrency=USD&targetCurrency=EUR');
    expect(rate).toBe(1.5);
  });

  it('getQuote posts correct payload', async () => {
    const mockQuote = { quoteId: '123', rate: 1.5 };
    (apiClient.post as jest.Mock).mockResolvedValueOnce({ data: mockQuote });
    
    const quote = await transferApi.getQuote('USD', 'EUR', 100);
    expect(apiClient.post).toHaveBeenCalledWith('/api/v1/rates/quote', {
      sourceCurrency: 'USD',
      targetCurrency: 'EUR',
      amount: 100
    });
    expect(quote).toEqual(mockQuote);
  });

  it('initiateTransfer sends correct headers and payload', async () => {
    const mockResponse = { id: 'transfer-123', status: 'CREATED' };
    (apiClient.post as jest.Mock).mockResolvedValueOnce({ data: mockResponse });
    
    const res = await transferApi.initiateTransfer('quote-123', 'rec-123', 'idem-123', 100);
    expect(apiClient.post).toHaveBeenCalledWith(
      '/api/v1/transfers',
      { quoteId: 'quote-123', recipientId: 'rec-123', amount: 100 },
      { headers: { 'idempotency-key': 'idem-123' } }
    );
    expect(res).toEqual(mockResponse);
  });

  it('listTransfers handles pagination', async () => {
    const mockResponse = { items: [], total: 0 };
    (apiClient.get as jest.Mock).mockResolvedValueOnce({ data: mockResponse });
    
    await transferApi.listTransfers(2, 50);
    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/transfers?page=2&limit=50');
  });
});
