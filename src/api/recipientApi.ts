import { apiClient } from './client';
import { Recipient } from './types';

export const recipientApi = {
  listRecipients: async (): Promise<Recipient[]> => {
    const response = await apiClient.get<Recipient[]>('/api/v1/recipients');
    return response.data;
  },

  createRecipient: async (data: Partial<Recipient>): Promise<Recipient> => {
    const response = await apiClient.post<Recipient>('/api/v1/recipients', data);
    return response.data;
  },

  deleteRecipient: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/v1/recipients/${id}`);
  }
};
