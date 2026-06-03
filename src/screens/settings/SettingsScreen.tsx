import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Switch, Pressable, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAuthStore } from '../../store/auth.store';
import { authService } from '../../services/auth.service';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import { ScreenHeader, Card } from '../../components/ui';
import { colors, typography, spacing, radius } from '../../theme';

export default function SettingsScreen() {
  const { user, updateUser } = useAuthStore();

  const [notificationsEnabled, setNotificationsEnabled] = useState(
    user?.preferences.notificationsEnabled ?? true,
  );

  const handleToggleNotifications = async (value: boolean) => {
    setNotificationsEnabled(value);
    try {
      await authService.updateProfile({
        preferences: { ...user!.preferences, notificationsEnabled: value },
      });
      updateUser({ preferences: { ...user!.preferences, notificationsEnabled: value } });
    } catch {
      setNotificationsEnabled(!value);
      showErrorToast('Error', 'Failed to update notification settings.');
    }
  };

  const sections: Array<{
    title: string;
    items: Array<{
      label: string;
      icon: keyof typeof Ionicons.glyphMap;
      iconColor: string;
      right?: React.ReactNode;
      onPress?: () => void;
      description?: string;
    }>;
  }> = [
    {
      title: 'Notifications',
      items: [
        {
          label: 'Daily Outfit Reminder',
          icon: 'notifications-outline',
          iconColor: colors.primary,
          description: 'Get reminded to log your outfit',
          right: (
            <Switch
              value={notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: colors.background.elevated, true: colors.primary }}
              thumbColor={colors.white}
            />
          ),
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          label: 'Change Password',
          icon: 'lock-closed-outline',
          iconColor: colors.secondary,
          onPress: () => Alert.alert('Change Password', 'Password reset email will be sent to your registered email address.'),
        },
        {
          label: 'Email',
          icon: 'mail-outline',
          iconColor: colors.info,
          description: user?.email,
        },
      ],
    },
    {
      title: 'AI & Data',
      items: [
        {
          label: 'AI Detection Quality',
          icon: 'sparkles-outline',
          iconColor: colors.accent,
          description: 'High quality (default)',
        },
        {
          label: 'Export My Data',
          icon: 'download-outline',
          iconColor: colors.success,
          onPress: () => Alert.alert('Export Data', 'This feature is coming soon.'),
        },
      ],
    },
    {
      title: 'Danger Zone',
      items: [
        {
          label: 'Delete Account',
          icon: 'trash-outline',
          iconColor: colors.error,
          onPress: () => Alert.alert(
            'Delete Account',
            'This will permanently delete your account and all data. This cannot be undone.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => {} },
            ],
          ),
        },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <ScreenHeader title="Settings" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Card padded={false}>
              {section.items.map((item, i) => (
                <React.Fragment key={item.label}>
                  <Pressable
                    onPress={item.onPress}
                    disabled={!item.onPress && !item.right}
                    style={({ pressed }) => [styles.item, pressed && item.onPress && styles.itemPressed]}
                  >
                    <View style={[styles.iconBg, { backgroundColor: item.iconColor + '18' }]}>
                      <Ionicons name={item.icon} size={18} color={item.iconColor} />
                    </View>
                    <View style={styles.itemBody}>
                      <Text style={styles.itemLabel}>{item.label}</Text>
                      {item.description && (
                        <Text style={styles.itemDescription} numberOfLines={1}>{item.description}</Text>
                      )}
                    </View>
                    {item.right ?? (
                      item.onPress && <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
                    )}
                  </Pressable>
                  {i < section.items.length - 1 && <View style={styles.divider} />}
                </React.Fragment>
              ))}
            </Card>
          </View>
        ))}

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  content: { paddingHorizontal: spacing.base },
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    ...typography.label.medium,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
  },
  itemPressed: { backgroundColor: colors.background.tertiary },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: { flex: 1 },
  itemLabel: { ...typography.body.medium, color: colors.text.primary },
  itemDescription: { ...typography.caption, color: colors.text.tertiary, marginTop: 2 },
  divider: {
    height: 1,
    backgroundColor: colors.border.default,
    marginLeft: spacing.base + 36 + spacing.md,
  },
});
