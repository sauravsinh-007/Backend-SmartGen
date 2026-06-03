import { apiClient } from '../api/client';
import type { OutfitHistoryEntry } from '../types/planner.types';

export const historyService = {
  async getHistory(page = 1, limit = 20): Promise<{ items: OutfitHistoryEntry[]; total: number }> {
    const { data } = await apiClient.get(`/history?page=${page}&limit=${limit}`);
    const responseData = data.data ?? data;
    return {
      items: Array.isArray(responseData) ? responseData : responseData.items ?? [],
      total: responseData.total ?? 0,
    };
  },

  async rateOutfit(historyId: string, rating: number, feedback?: string): Promise<void> {
    await apiClient.put(`/history/${historyId}/rate`, { rating, feedback });
  },

  async deleteHistoryEntry(historyId: string): Promise<void> {
    await apiClient.delete(`/history/${historyId}`);
  },
};
