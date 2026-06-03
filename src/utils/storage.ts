import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'wardrobeai_access_token';
const REFRESH_TOKEN_KEY = 'wardrobeai_refresh_token';

// Web fallback using localStorage
const webStorage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
  removeItem: (key: string) => localStorage.removeItem(key),
};

async function secureGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') return webStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

async function secureSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') { webStorage.setItem(key, value); return; }
  await SecureStore.setItemAsync(key, value);
}

async function secureDelete(key: string): Promise<void> {
  if (Platform.OS === 'web') { webStorage.removeItem(key); return; }
  await SecureStore.deleteItemAsync(key);
}

export const storage = {
  getAccessToken: () => secureGet(ACCESS_TOKEN_KEY),
  setAccessToken: (token: string) => secureSet(ACCESS_TOKEN_KEY, token),
  removeAccessToken: () => secureDelete(ACCESS_TOKEN_KEY),

  getRefreshToken: () => secureGet(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string) => secureSet(REFRESH_TOKEN_KEY, token),
  removeRefreshToken: () => secureDelete(REFRESH_TOKEN_KEY),

  async clearAuth() {
    await Promise.all([
      secureDelete(ACCESS_TOKEN_KEY),
      secureDelete(REFRESH_TOKEN_KEY),
    ]);
  },

  async setTokens(accessToken: string, refreshToken: string) {
    await Promise.all([
      secureSet(ACCESS_TOKEN_KEY, accessToken),
      secureSet(REFRESH_TOKEN_KEY, refreshToken),
    ]);
  },
};
