import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

// Auth stack
export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Signup: undefined;
};

// Bottom tabs
export type TabParamList = {
  Dashboard: undefined;
  Wardrobe: undefined;
  Planner: undefined;
  Assistant: undefined;
  Analytics: undefined;
};

// App stack (wraps tabs + detail screens)
export type AppStackParamList = {
  Main: undefined;
  AddClothing: undefined;
  ClothingDetail: { id: string };
  OutfitHistory: undefined;
  Profile: undefined;
  Settings: undefined;
};

// Root
export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
};

// Screen prop types
export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<AuthStackParamList, T>;

export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<AppStackParamList>
>;

export type AppScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<AppStackParamList, T>;
