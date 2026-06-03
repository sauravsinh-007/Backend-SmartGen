import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  useSharedValue, withTiming, withDelay, useAnimatedStyle, withSpring, runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/auth.store';
import { colors, typography, spacing } from '../../theme';
import type { AuthScreenProps } from '../../navigation/types';

type Props = AuthScreenProps<'Splash'>;

export default function SplashScreen({ navigation }: Props) {
  const { status } = useAuthStore();

  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.6);
  const textOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({ opacity: textOpacity.value }));
  const subtitleStyle = useAnimatedStyle(() => ({ opacity: subtitleOpacity.value }));

  useEffect(() => {
    logoOpacity.value = withDelay(200, withTiming(1, { duration: 600 }));
    logoScale.value = withDelay(200, withSpring(1, { damping: 12 }));
    textOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));
    subtitleOpacity.value = withDelay(1000, withTiming(1, { duration: 500 }));

    const timer = setTimeout(() => {
      if (status === 'authenticated') {
        // RootNavigator handles redirect — nothing needed here
      } else {
        navigation.replace('Login');
      }
    }, 2200);

    return () => clearTimeout(timer);
  }, [status]);

  return (
    <LinearGradient
      colors={[colors.background.primary, colors.background.secondary, colors.background.primary]}
      style={styles.container}
    >
      {/* Background orbs */}
      <View style={[styles.orb, styles.orbTop]} />
      <View style={[styles.orb, styles.orbBottom]} />

      <Animated.View style={[styles.logoWrapper, logoStyle]}>
        <LinearGradient
          colors={[colors.primaryLight, colors.primary]}
          style={styles.logoGradient}
        >
          <Ionicons name="shirt" size={44} color={colors.white} />
        </LinearGradient>
      </Animated.View>

      <Animated.View style={textStyle}>
        <Text style={styles.appName}>WardrobeAI</Text>
      </Animated.View>

      <Animated.View style={subtitleStyle}>
        <Text style={styles.tagline}>Your AI-powered personal stylist</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.base,
  },
  orb: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.08,
  },
  orbTop: {
    backgroundColor: colors.primary,
    top: -80,
    right: -60,
  },
  orbBottom: {
    backgroundColor: colors.secondary,
    bottom: -80,
    left: -60,
  },
  logoWrapper: {
    marginBottom: spacing.sm,
  },
  logoGradient: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    ...typography.display.medium,
    color: colors.text.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    ...typography.body.medium,
    color: colors.text.tertiary,
  },
});
