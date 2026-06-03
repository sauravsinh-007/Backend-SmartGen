import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '../../store/auth.store';
import { loginSchema, type LoginFormData } from '../../utils/validation';
import { showErrorToast } from '../../utils/toast';
import TextField from '../../components/ui/TextField';
import Button from '../../components/ui/Button';
import { colors, typography, spacing, radius } from '../../theme';
import type { AuthScreenProps } from '../../navigation/types';

type Props = AuthScreenProps<'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { login, status } = useAuthStore();
  const isLoading = status === 'loading';

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data);
    } catch {
      showErrorToast('Login failed', 'Check your credentials and try again.');
    }
  };

  return (
    <LinearGradient
      colors={[colors.background.primary, colors.background.secondary]}
      style={styles.gradient}
    >
      {/* Decorative orb */}
      <View style={styles.orbTopRight} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.header}>
            <View style={styles.logoSmall}>
              <LinearGradient colors={[colors.primaryLight, colors.primary]} style={styles.logoGradient}>
                <Ionicons name="shirt" size={24} color={colors.white} />
              </LinearGradient>
            </View>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to your wardrobe</Text>
          </Animated.View>

          {/* Form */}
          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.form}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value, onBlur } }) => (
                <TextField
                  label="Email"
                  placeholder="you@email.com"
                  leftIcon="mail-outline"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value, onBlur } }) => (
                <TextField
                  label="Password"
                  placeholder="Your password"
                  leftIcon="lock-closed-outline"
                  isPassword
                  autoComplete="password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
              )}
            />

            <Button
              label="Sign In"
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              size="lg"
              style={styles.submitBtn}
            />

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Google Sign-In */}
            <GoogleSignInButton />
          </Animated.View>

          {/* Footer */}
          <Animated.View entering={FadeInDown.delay(350).duration(500)} style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <Pressable onPress={() => navigation.navigate('Signup')} hitSlop={8}>
              <Text style={styles.footerLink}>Sign up</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

function GoogleSignInButton() {
  const { googleSignIn, status } = useAuthStore();

  const handleGoogleSignIn = async () => {
    // Expo AuthSession / Google sign-in integration point
    // Replace with actual Google ID token from expo-auth-session
    showErrorToast('Google Sign-In', 'Configure EXPO_PUBLIC_GOOGLE_CLIENT_ID to enable.');
  };

  return (
    <Pressable
      onPress={handleGoogleSignIn}
      style={({ pressed }) => [gStyles.button, pressed && gStyles.pressed]}
    >
      <Ionicons name="logo-google" size={20} color={colors.text.primary} />
      <Text style={gStyles.label}>Continue with Google</Text>
    </Pressable>
  );
}

const gStyles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 52,
    borderRadius: radius.xl,
    backgroundColor: colors.background.card,
    borderWidth: 1.5,
    borderColor: colors.border.light,
  },
  pressed: { opacity: 0.85 },
  label: { ...typography.button.medium, color: colors.text.primary },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gradient: { flex: 1 },
  orbTopRight: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: colors.primary,
    opacity: 0.06,
    top: -80,
    right: -80,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing['3xl'],
    justifyContent: 'center',
    minHeight: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing['2xl'],
    gap: spacing.sm,
  },
  logoSmall: { marginBottom: spacing.sm },
  logoGradient: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.display.small, color: colors.text.primary },
  subtitle: { ...typography.body.medium, color: colors.text.tertiary },
  form: { gap: 0 },
  submitBtn: { marginTop: spacing.md },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.lg,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border.default },
  dividerText: { ...typography.body.small, color: colors.text.tertiary },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing['2xl'],
  },
  footerText: { ...typography.body.medium, color: colors.text.tertiary },
  footerLink: { ...typography.body.medium, color: colors.primary, fontWeight: '600' as const },
});
