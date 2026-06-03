import { apiClient } from '../api/client';

export interface AnalyticsDashboard {
  overview: {
    totalItems: number;
    totalOutfits: number;
    avgWearRate: number;
    neverWornCount: number;
  };
  categoryBreakdown: Array<{ category: string; count: number; percentage: number }>;
  colorDistribution: Array<{ color: string; hex: string; count: number; percentage: number }>;
  topWornItems: Array<{ item: unknown; wornCount: number }>;
  leastWornItems: Array<{ item: unknown; wornCount: number }>;
  weeklyTrend: Array<{ week: string; outfits: number }>;
}

// Picks the actual payload from any backend response shape
const unwrap = (data: Record<string, unknown>) =>
  data.data ?? data.analytics ?? data.result ?? data;

export const analyticsService = {
  async getDashboard(): Promise<AnalyticsDashboard> {
    const { data } = await apiClient.get('/analytics/dashboard');
    return unwrap(data) as AnalyticsDashboard;
  },

  async getWornHistory(days = 30): Promise<Array<{ date: string; count: number }>> {
    const { data } = await apiClient.get(`/analytics/worn-history?days=${days}`);
    const payload = unwrap(data);
    return Array.isArray(payload) ? payload : [];
  },

  async getItemAnalytics(itemId: string): Promise<unknown> {
    const { data } = await apiClient.get(`/analytics/item/${itemId}`);
    return unwrap(data);
  },
};
