export interface ProfilePhoto {
  url: string;
  publicId: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'system';
  defaultOccasion: string;
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  city: string;
  country: string;
}

export interface UserStats {
  totalClothes: number;
  outfitsGenerated: number;
  lastActive: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  googleId?: string;
  profilePhoto?: ProfilePhoto;
  fcmToken?: string;
  preferences: UserPreferences;
  stats: UserStats;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface GoogleAuthPayload {
  token: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
