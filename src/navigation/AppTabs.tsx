import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, withSpring, useSharedValue } from 'react-native-reanimated';

import type { TabParamList } from './types';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import WardrobeScreen from '../screens/wardrobe/WardrobeScreen';
import WeeklyPlannerScreen from '../screens/planner/WeeklyPlannerScreen';
import AIAssistantScreen from '../screens/assistant/AIAssistantScreen';
import AnalyticsScreen from '../screens/analytics/AnalyticsScreen';
import { colors, spacing, radius, typography } from '../theme';

const Tab = createBottomTabNavigator<TabParamList>();

type TabIconName = keyof typeof Ionicons.glyphMap;

const TAB_ITEMS: Array<{ name: keyof TabParamList; label: string; icon: TabIconName; activeIcon: TabIconName }> = [
  { name: 'Dashboard', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { name: 'Wardrobe', label: 'Wardrobe', icon: 'shirt-outline', activeIcon: 'shirt' },
  { name: 'Planner', label: 'Planner', icon: 'calendar-outline', activeIcon: 'calendar' },
  { name: 'Assistant', label: 'AI Chat', icon: 'sparkles-outline', activeIcon: 'sparkles' },
  { name: 'Analytics', label: 'Analytics', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
];

function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBarWrapper, { paddingBottom: insets.bottom || spacing.base }]}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const tabItem = TAB_ITEMS.find((t) => t.name === route.name);
          if (!tabItem) return null;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabItem
              key={route.key}
              label={tabItem.label}
              icon={isFocused ? tabItem.activeIcon : tabItem.icon}
              isFocused={isFocused}
              onPress={onPress}
              accessibilityLabel={options.tabBarAccessibilityLabel}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabItem({ label, icon, isFocused, onPress, accessibilityLabel }: {
  label: string;
  icon: TabIconName;
  isFocused: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.88, {}, () => { scale.value = withSpring(1); });
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={styles.tabItem}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected: isFocused }}
    >
      <Animated.View style={[styles.tabItemInner, animatedStyle]}>
        {isFocused && <View style={styles.activeIndicator} />}
        <Ionicons
          name={icon}
          size={22}
          color={isFocused ? colors.primary : colors.text.tertiary}
        />
        <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export default function AppTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Wardrobe" component={WardrobeScreen} />
      <Tab.Screen name="Planner" component={WeeklyPlannerScreen} />
      <Tab.Screen name="Assistant" component={AIAssistantScreen} />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.base,
  },
  tabBar: {
    flexDirection: 'row',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    backgroundColor: 'rgba(19,19,26,0.97)',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
  },
  tabItemInner: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    minWidth: 56,
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    left: 8,
    right: 8,
    height: 2,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  tabLabel: {
    ...typography.label.small,
    color: colors.text.tertiary,
    marginTop: 3,
  },
  tabLabelActive: {
    color: colors.primary,
  },
});
