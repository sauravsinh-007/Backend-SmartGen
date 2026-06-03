import { apiClient } from '../api/client';
import { storage } from '../utils/storage';
import type { AuthResponse, LoginPayload, SignupPayload, User } from '../types/auth.types';

// Backend returns: { success, accessToken, refreshToken, user }
// This helper normalises the shape regardless of nesting
const parseAuthResponse = (data: Record<string, unknown>): AuthResponse => {
  const user  = (data.user  ?? (data.data as Record<string, unknown>)?.user  ?? data.data ?? data) as User;
  const token = (data.accessToken  ?? (data.data as Record<string, unknown>)?.accessToken)  as string;
  const refresh = (data.refreshToken ?? (data.data as Record<string, unknown>)?.refreshToken) as string;
  return { user, accessToken: token, refreshToken: refresh };
};

// Backend returns: { success, user }
const parseUser = (data: Record<string, unknown>): User =>
  (data.user ?? data.data ?? data) as User;

export const authService = {
  async signup(payload: SignupPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post('/auth/signup', payload);
    const response = parseAuthResponse(data);
    await storage.setTokens(response.accessToken, response.refreshToken);
    return response;
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post('/auth/login', payload);
    const response = parseAuthResponse(data);
    await storage.setTokens(response.accessToken, response.refreshToken);
    return response;
  },

  async googleSignIn(idToken: string): Promise<AuthResponse> {
    const { data } = await apiClient.post('/auth/google', { token: idToken });
    const response = parseAuthResponse(data);
    await storage.setTokens(response.accessToken, response.refreshToken);
    return response;
  },

  async getMe(): Promise<User> {
    const { data } = await apiClient.get('/auth/me');
    return parseUser(data);
  },

  async refreshTokens(): Promise<string> {
    const refreshToken = await storage.getRefreshToken();
    const { data } = await apiClient.post('/auth/refresh', { refreshToken });
    const accessToken = data.accessToken ?? data.data?.accessToken;
    await storage.setAccessToken(accessToken);
    return accessToken;
  },

  async updateFcmToken(fcmToken: string): Promise<void> {
    await apiClient.put('/auth/fcm-token', { fcmToken });
  },

  async updateProfile(payload: Partial<Pick<User, 'name' | 'preferences'>>): Promise<User> {
    const { data } = await apiClient.put('/auth/profile', payload);
    return parseUser(data);
  },

  async signOut(): Promise<void> {
    await storage.clearAuth();
  },
};
