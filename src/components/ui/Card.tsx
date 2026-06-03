import React from 'react';
import { View, StyleSheet, ViewStyle, Pressable, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius, shadow } from '../../theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  padded?: boolean;
}

export function Card({ children, style, onPress, padded = true }: CardProps) {
  const content = (
    <View style={[styles.card, padded && styles.padded, style]}>
      {children}
    </View>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
        {content}
      </Pressable>
    );
  }
  return content;
}

export function GlassCard({ children, style, onPress, padded = true }: CardProps) {
  // Use plain semi-transparent view on all platforms (BlurView is unreliable on web)
  const content = (
    <View style={[styles.glassCard, padded && styles.padded, style]}>
      {children}
    </View>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
        {content}
      </Pressable>
    );
  }
  return content;
}

export function GradientCard({
  children,
  style,
  onPress,
  gradientColors = [colors.background.card, colors.background.tertiary],
  padded = true,
}: CardProps & { gradientColors?: string[] }) {
  const content = (
    <LinearGradient
      colors={gradientColors as [string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.gradientCard, padded && styles.padded, style]}
    >
      {children}
    </LinearGradient>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
        {content}
      </Pressable>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
    ...shadow.md,
  },
  glassCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glass.border,
    backgroundColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
  },
  gradientCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  padded: {
    padding: spacing.base,
  },
});
