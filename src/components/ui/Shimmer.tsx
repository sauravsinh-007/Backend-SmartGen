import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming, interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../../theme';

interface ShimmerProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Shimmer({ width = '100%', height = 16, borderRadius = radius.sm, style }: ShimmerProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1200 }), -1, false);
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(progress.value, [0, 1], [-300, 300]) }],
  }));

  return (
    <View style={[{ width, height, borderRadius, overflow: 'hidden', backgroundColor: colors.background.card }, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.06)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

export function ShimmerCard() {
  return (
    <View style={shimmerStyles.card}>
      <Shimmer height={140} borderRadius={radius.md} />
      <View style={shimmerStyles.body}>
        <Shimmer height={14} width="70%" />
        <Shimmer height={12} width="45%" />
      </View>
    </View>
  );
}

export function ShimmerListTile() {
  return (
    <View style={shimmerStyles.tile}>
      <Shimmer width={56} height={56} borderRadius={radius.md} />
      <View style={shimmerStyles.tileBody}>
        <Shimmer height={14} width="60%" />
        <Shimmer height={12} width="40%" />
      </View>
    </View>
  );
}

const shimmerStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  body: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  tileBody: {
    flex: 1,
    gap: spacing.sm,
  },
});
