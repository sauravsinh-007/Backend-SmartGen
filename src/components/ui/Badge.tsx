import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, typography, spacing, radius } from '../../theme';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
  dot?: boolean;
}

const variantMap: Record<BadgeVariant, { bg: string; text: string; dot: string }> = {
  primary:  { bg: 'rgba(124,77,255,0.15)', text: colors.primaryLight, dot: colors.primary },
  success:  { bg: colors.successBg, text: colors.success, dot: colors.success },
  warning:  { bg: colors.warningBg, text: colors.warning, dot: colors.warning },
  error:    { bg: colors.errorBg, text: colors.error, dot: colors.error },
  info:     { bg: colors.infoBg, text: colors.info, dot: colors.info },
  neutral:  { bg: colors.background.card, text: colors.text.secondary, dot: colors.text.tertiary },
};

export default function Badge({ label, variant = 'neutral', size = 'sm', style, dot }: BadgeProps) {
  const { bg, text, dot: dotColor } = variantMap[variant];

  return (
    <View style={[styles.badge, { backgroundColor: bg }, size === 'md' && styles.md, style]}>
      {dot && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
      <Text style={[styles.label, { color: text }, size === 'md' && styles.labelMd]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    gap: 4,
    alignSelf: 'flex-start',
  },
  md: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    ...typography.label.small,
    letterSpacing: 0.3,
  },
  labelMd: {
    ...typography.label.medium,
  },
});
