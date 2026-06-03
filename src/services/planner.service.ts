import { apiClient } from '../api/client';
import type { WeeklyPlan, GeneratePlanPayload, MarkWornPayload } from '../types/planner.types';

export const plannerService = {
  async generateWeeklyPlan(payload: GeneratePlanPayload): Promise<WeeklyPlan> {
    const { data } = await apiClient.post('/planner/generate', payload);
    return data.data ?? data;
  },

  async getCurrentPlan(): Promise<WeeklyPlan | null> {
    try {
      const { data } = await apiClient.get('/planner/current');
      return data.data ?? data ?? null;
    } catch (error: unknown) {
      const axiosError = error as { response?: { status?: number } };
      if (axiosError?.response?.status === 404) return null;
      throw error;
    }
  },

  async getTodayOutfit(): Promise<WeeklyPlan['days'][0] | null> {
    try {
      const { data } = await apiClient.get('/planner/today');
      return data.data ?? data ?? null;
    } catch {
      return null;
    }
  },

  async regenerateDayOutfit(planId: string, day: string): Promise<WeeklyPlan> {
    const { data } = await apiClient.post(`/planner/${planId}/day/${day}/regenerate`);
    return data.data ?? data;
  },

  async markOutfitWorn(planId: string, day: string, payload: MarkWornPayload): Promise<void> {
    await apiClient.post(`/planner/${planId}/day/${day}/worn`, payload);
  },
};
