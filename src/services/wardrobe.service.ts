import { apiClient } from '../api/client';
import type { ClothingItem, WardrobeFilters, WardrobeStats, AIDetectResponse } from '../types/clothing.types';

export const wardrobeService = {
  async getWardrobe(filters: WardrobeFilters = {}): Promise<{ items: ClothingItem[]; total: number }> {
    const params = new URLSearchParams();
    if (filters.categoryGroup) params.set('categoryGroup', filters.categoryGroup);
    if (filters.color) params.set('color', filters.color);
    if (filters.occasion) params.set('occasion', filters.occasion);
    if (filters.season) params.set('season', filters.season);
    if (filters.search) params.set('search', filters.search);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit ?? 50));

    const query = params.toString() ? `?${params.toString()}` : '';
    const { data } = await apiClient.get(`/clothing${query}`);
    const responseData = data.data ?? data;
    return {
      items: Array.isArray(responseData) ? responseData : responseData.items ?? [],
      total: responseData.total ?? responseData.length ?? 0,
    };
  },

  async getClothingItem(id: string): Promise<ClothingItem> {
    const { data } = await apiClient.get(`/clothing/${id}`);
    return data.data ?? data;
  },

  async addClothing(payload: FormData): Promise<ClothingItem> {
    const { data } = await apiClient.post('/clothing', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data ?? data;
  },

  async updateClothing(id: string, payload: FormData | Record<string, unknown>): Promise<ClothingItem> {
    const isFormData = payload instanceof FormData;
    const { data } = await apiClient.put(`/clothing/${id}`, payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return data.data ?? data;
  },

  async deleteClothing(id: string): Promise<void> {
    await apiClient.delete(`/clothing/${id}`);
  },

  async detectClothing(imageUri: string): Promise<AIDetectResponse> {
    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      name: 'clothing.jpg',
      type: 'image/jpeg',
    } as unknown as Blob);

    const { data } = await apiClient.post('/clothing/detect', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data ?? data;
  },

  async getStats(): Promise<WardrobeStats> {
    const { data } = await apiClient.get('/clothing/stats');
    return data.data ?? data;
  },
};
