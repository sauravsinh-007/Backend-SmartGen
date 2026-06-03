import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../../store/auth.store';
import { authService } from '../../services/auth.service';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import { formatDate } from '../../utils/date';
import { ScreenHeader, Card, Avatar, Badge } from '../../components/ui';
import { colors, typography, spacing, radius } from '../../theme';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { user, signOut, refreshUser } = useAuthStore();
  const queryClient = useQueryClient();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  const stats = [
    { label: 'Wardrobe Items', value: user?.stats.totalClothes ?? 0, icon: 'shirt-outline' as const, color: colors.primary },
    { label: 'Outfits Generated', value: user?.stats.outfitsGenerated ?? 0, icon: 'sparkles-outline' as const, color: colors.secondary },
  ];

  const menuItems = [
    { label: 'Settings', icon: 'settings-outline' as const, onPress: () => navigation.navigate('Settings' as never) },
    { label: 'Outfit History', icon: 'time-outline' as const, onPress: () => navigation.navigate('OutfitHistory' as never) },
    { label: 'Privacy Policy', icon: 'shield-outline' as const, onPress: () => {} },
    { label: 'Help & Support', icon: 'help-circle-outline' as const, onPress: () => {} },
  ];

  return (
    <View style={styles.container}>
      <ScreenHeader title="Profile" showBack />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Hero card */}
        <LinearGradient
          colors={[colors.primary + '25', colors.background.card]}
          style={styles.heroCard}
        >
          <Avatar
            name={user?.name}
            uri={user?.profilePhoto?.url}
            size={80}
          />
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          {user?.isEmailVerified && (
            <Badge label="Verified" variant="success" dot style={styles.verifiedBadge} />
          )}
          <Text style={styles.joinDate}>
            Member since {user?.createdAt ? formatDate(user.createdAt, 'MMM yyyy') : '—'}
          </Text>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsRow}>
          {stats.map(({ label, value, icon, color }) => (
            <Card key={label} style={styles.statCard}>
              <Ionicons name={icon} size={22} color={color} />
              <Text style={[styles.statValue, { color }]}>{value}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </Card>
          ))}
        </View>

        {/* Menu */}
        <Card style={styles.menuCard} padded={false}>
          {menuItems.map(({ label, icon, onPress }, i) => (
            <React.Fragment key={label}>
              <Pressable
                onPress={onPress}
                style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              >
                <View style={styles.menuIconBg}>
                  <Ionicons name={icon} size={18} color={colors.text.secondary} />
                </View>
                <Text style={styles.menuLabel}>{label}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
              </Pressable>
              {i < menuItems.length - 1 && <View style={styles.menuDivider} />}
            </React.Fragment>
          ))}
        </Card>

        {/* Sign out */}
        <Pressable onPress={handleSignOut} style={styles.signOutBtn}>
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        <Text style={styles.version}>WardrobeAI v1.0.0</Text>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  content: { paddingHorizontal: spacing.base },
  heroCard: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
    marginBottom: spacing.base,
  },
  name: { ...typography.heading.h2, color: colors.text.primary, marginTop: spacing.sm },
  email: { ...typography.body.medium, color: colors.text.tertiary },
  verifiedBadge: { marginTop: spacing.xs },
  joinDate: { ...typography.caption, color: colors.text.tertiary, marginTop: spacing.xs },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.base },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.base,
  },
  statValue: { ...typography.heading.h2 },
  statLabel: { ...typography.caption, color: colors.text.tertiary, textAlign: 'center' },
  menuCard: { marginBottom: spacing.base },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
  },
  menuItemPressed: { backgroundColor: colors.background.tertiary },
  menuIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.background.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { ...typography.body.medium, color: colors.text.primary, flex: 1 },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border.default,
    marginLeft: spacing.base + 36 + spacing.md,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.base,
    backgroundColor: colors.errorBg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.error,
    marginBottom: spacing.base,
  },
  signOutText: { ...typography.button.medium, color: colors.error },
  version: {
    ...typography.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});
