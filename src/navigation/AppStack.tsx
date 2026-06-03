import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AppStackParamList } from './types';
import AppTabs from './AppTabs';
import AddClothingScreen from '../screens/wardrobe/AddClothingScreen';
import ClothingDetailScreen from '../screens/wardrobe/ClothingDetailScreen';
import OutfitHistoryScreen from '../screens/history/OutfitHistoryScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator<AppStackParamList>();

export default function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.primary },
        animation: 'slide_from_right',
        animationDuration: 280,
      }}
    >
      <Stack.Screen name="Main" component={AppTabs} />
      <Stack.Screen
        name="AddClothing"
        component={AddClothingScreen}
        options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
      />
      <Stack.Screen name="ClothingDetail" component={ClothingDetailScreen} />
      <Stack.Screen name="OutfitHistory" component={OutfitHistoryScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}
