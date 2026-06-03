import { apiClient } from '../api/client';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  message: string;
  suggestions?: string[];
}

export const assistantService = {
  async chat(messages: ChatMessage[]): Promise<ChatResponse> {
    const { data } = await apiClient.post('/assistant/chat', { messages });
    return data.data ?? data;
  },

  async getSuggestion(occasion: string, mood?: string): Promise<ChatResponse> {
    const { data } = await apiClient.post('/assistant/suggest', { occasion, mood });
    return data.data ?? data;
  },
};
