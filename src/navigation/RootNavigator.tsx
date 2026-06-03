import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import AuthStack from './AuthStack';
import AppStack from './AppStack';
import { useAuthStore } from '../store/auth.store';
import { colors } from '../theme';

const Root = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  dark: true,
  colors: {
    primary: colors.primary,
    background: colors.background.primary,
    card: colors.background.secondary,
    text: colors.text.primary,
    border: colors.border.default,
    notification: colors.accent,
  },
};

export default function RootNavigator() {
  const { status, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Show nothing while checking token — SplashScreen is still visible
  if (status === 'idle' || status === 'loading') return null;

  const isAuthenticated = status === 'authenticated';

  return (
    <NavigationContainer theme={navTheme}>
      <Root.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {isAuthenticated ? (
          <Root.Screen name="App" component={AppStack} />
        ) : (
          <Root.Screen name="Auth" component={AuthStack} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
