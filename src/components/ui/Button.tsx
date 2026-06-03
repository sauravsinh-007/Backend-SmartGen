import React from 'react';
import {
  Pressable, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, radius, shadow } from '../../theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
  labelStyle?: TextStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  fullWidth = true,
  style,
  labelStyle,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => { scale.value = withSpring(0.96, { damping: 15, stiffness: 300 }); };
  const handlePressOut = () => { scale.value = withSpring(1, { damping: 15, stiffness: 300 }); };

  const isDisabled = disabled || loading;
  const sizeStyle = sizes[size];
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 18;
  const iconColor = variant === 'primary' ? colors.white : variant === 'danger' ? colors.error : colors.primary;

  const content = (
    <>
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' ? colors.white : colors.primary} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <Ionicons name={icon} size={iconSize} color={iconColor} style={styles.iconLeft} />
          )}
          <Text style={[sizeStyle.label, variantLabelStyles[variant], labelStyle]}>
            {label}
          </Text>
          {icon && iconPosition === 'right' && (
            <Ionicons name={icon} size={iconSize} color={iconColor} style={styles.iconRight} />
          )}
        </>
      )}
    </>
  );

  if (variant === 'primary') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[
          styles.base,
          sizeStyle.container,
          fullWidth && styles.fullWidth,
          isDisabled && styles.disabled,
          style,
          animatedStyle,
          shadow.primary,
        ]}
      >
        <LinearGradient
          colors={isDisabled ? ['#4a3566', '#3a2a52'] : [colors.primaryLight, colors.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradient, sizeStyle.container]}
        >
          {content}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[
        styles.base,
        sizeStyle.container,
        variantStyles[variant],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
        animatedStyle,
      ]}
    >
      {content}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  fullWidth: { width: '100%' },
  disabled: { opacity: 0.5 },
  iconLeft: { marginRight: spacing.sm },
  iconRight: { marginLeft: spacing.sm },
});

const sizes = {
  sm: {
    container: { height: 36, paddingHorizontal: spacing.base } as ViewStyle,
    label: { ...typography.button.small, color: colors.white } as TextStyle,
  },
  md: {
    container: { height: 48, paddingHorizontal: spacing.xl } as ViewStyle,
    label: { ...typography.button.medium, color: colors.white } as TextStyle,
  },
  lg: {
    container: { height: 56, paddingHorizontal: spacing['2xl'] } as ViewStyle,
    label: { ...typography.button.large, color: colors.white } as TextStyle,
  },
};

const variantStyles: Record<Variant, ViewStyle> = {
  primary: {},
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
    flexDirection: 'row',
  },
  ghost: {
    backgroundColor: 'transparent',
    flexDirection: 'row',
  },
  danger: {
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.error,
    flexDirection: 'row',
  },
};

const variantLabelStyles: Record<Variant, TextStyle> = {
  primary: { color: colors.white },
  secondary: { color: colors.primary },
  ghost: { color: colors.text.secondary },
  danger: { color: colors.error },
};
