import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Image, RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAuthStore } from '../../store/auth.store';
import { wardrobeService } from '../../services/wardrobe.service';
import { plannerService } from '../../services/planner.service';
import { analyticsService } from '../../services/analytics.service';
import type { AppStackParamList } from '../../navigation/types';
import { Card, GradientCard, Avatar, Badge, ShimmerCard } from '../../components/ui';
import { colors, typography, spacing, radius } from '../../theme';
import { capitalizeWords } from '../../utils/format';
import { isDateToday } from '../../utils/date';

type NavProp = NativeStackNavigationProp<AppStackParamList>;

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavProp>();
  const { user } = useAuthStore();

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['wardrobeStats'],
    queryFn: wardrobeService.getStats,
  });

  const { data: todayPlan, isLoading: planLoading, refetch: refetchPlan } = useQuery({
    queryKey: ['todayOutfit'],
    queryFn: plannerService.getTodayOutfit,
  });

  const { data: analytics, refetch: refetchAnalytics } = useQuery({
    queryKey: ['analytics'],
    queryFn: analyticsService.getDashboard,
  });

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchPlan(), refetchAnalytics()]);
    setRefreshing(false);
  };

  const greeting = getGreeting();
  const firstName = user?.name?.split(' ')[0] ?? 'there';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Top bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.userName}>{firstName} 👋</Text>
        </View>
        <Pressable onPress={() => navigation.navigate('Profile')}>
          <Avatar name={user?.name} uri={user?.profilePhoto?.url} size={44} />
        </Pressable>
      </View>

      {/* Today's outfit */}
      <Animated.View entering={FadeInDown.delay(100).duration(500)}>
        <Text style={styles.sectionTitle}>Today's Outfit</Text>
        {planLoading ? (
          <ShimmerCard />
        ) : todayPlan ? (
          <TodayOutfitCard dayPlan={todayPlan} onNavigate={() => navigation.navigate('Main')} />
        ) : (
          <GradientCard
            gradientColors={[colors.background.card, colors.background.tertiary]}
            style={styles.emptyPlanCard}
          >
            <Ionicons name="calendar-outline" size={28} color={colors.text.tertiary} />
            <Text style={styles.emptyPlanText}>No outfit planned for today</Text>
            <Pressable onPress={() => navigation.navigate('Main')} style={styles.planBtn}>
              <Text style={styles.planBtnText}>Generate Weekly Plan →</Text>
            </Pressable>
          </GradientCard>
        )}
      </Animated.View>

      {/* Stats row */}
      <Animated.View entering={FadeInDown.delay(200).duration(500)}>
        <Text style={styles.sectionTitle}>Wardrobe Overview</Text>
        <View style={styles.statsRow}>
          <StatCard
            label="Total Items"
            value={statsLoading ? '—' : String(stats?.total ?? 0)}
            icon="shirt-outline"
            color={colors.primary}
          />
          <StatCard
            label="Outfits Made"
            value={String(user?.stats.outfitsGenerated ?? 0)}
            icon="sparkles-outline"
            color={colors.secondary}
          />
          <StatCard
            label="Never Worn"
            value={statsLoading ? '—' : String(stats?.neverWorn ?? 0)}
            icon="alert-circle-outline"
            color={colors.warning}
          />
        </View>
      </Animated.View>

      {/* Quick actions */}
      <Animated.View entering={FadeInDown.delay(300).duration(500)}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <QuickAction
            icon="add-circle-outline"
            label="Add Clothing"
            color={colors.primary}
            onPress={() => navigation.navigate('AddClothing')}
          />
          <QuickAction
            icon="calendar-outline"
            label="Weekly Planner"
            color={colors.secondary}
            onPress={() => navigation.navigate('Main')}
          />
          <QuickAction
            icon="sparkles-outline"
            label="AI Stylist"
            color={colors.accent}
            onPress={() => navigation.navigate('Main')}
          />
          <QuickAction
            icon="time-outline"
            label="Outfit History"
            color={colors.warning}
            onPress={() => navigation.navigate('OutfitHistory')}
          />
        </View>
      </Animated.View>

      {/* Top worn items */}
      {analytics?.topWornItems && analytics.topWornItems.length > 0 && (
        <Animated.View entering={FadeInDown.delay(400).duration(500)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Most Worn</Text>
            <Pressable onPress={() => navigation.navigate('Main')}>
              <Text style={styles.seeAll}>See all →</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
            {analytics.topWornItems.slice(0, 5).map((entry: { item: unknown; wornCount: number }, index: number) => {
              const item = entry.item as { id: string; name: string; image?: { thumbnail?: string; url?: string } };
              return (
                <Pressable
                  key={item.id}
                  onPress={() => navigation.navigate('ClothingDetail', { id: item.id })}
                  style={styles.topWornItem}
                >
                  {item.image?.url ? (
                    <Image
                      source={{ uri: item.image.thumbnail ?? item.image.url }}
                      style={styles.topWornImage}
                    />
                  ) : (
                    <View style={[styles.topWornImage, styles.topWornPlaceholder]}>
                      <Ionicons name="shirt-outline" size={22} color={colors.text.tertiary} />
                    </View>
                  )}
                  <Text style={styles.topWornName} numberOfLines={1}>{item.name}</Text>
                  <Badge label={`${entry.wornCount}x`} variant="primary" size="sm" />
                </Pressable>
              );
            })}
          </ScrollView>
        </Animated.View>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

function TodayOutfitCard({ dayPlan, onNavigate }: { dayPlan: unknown; onNavigate: () => void }) {
  const plan = dayPlan as {
    outfit: {
      top?: { name: string; image?: { thumbnail?: string; url?: string } };
      bottom?: { name: string; image?: { thumbnail?: string; url?: string } };
      footwear?: { name: string; image?: { thumbnail?: string; url?: string } };
      score?: number;
      isWorn?: boolean;
    };
    occasion: string;
    date: string;
  };

  const items = [plan.outfit.top, plan.outfit.bottom, plan.outfit.footwear].filter(Boolean);

  return (
    <Pressable onPress={onNavigate}>
      <LinearGradient
        colors={[colors.primary + '20', colors.background.card]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={todayStyles.card}
      >
        <View style={todayStyles.header}>
          <View style={todayStyles.badge}>
            <Ionicons name="today-outline" size={14} color={colors.primary} />
            <Text style={todayStyles.badgeText}>{capitalizeWords(plan.occasion)}</Text>
          </View>
          {plan.outfit.isWorn && (
            <Badge label="Worn today" variant="success" dot />
          )}
        </View>

        <View style={todayStyles.itemsRow}>
          {items.slice(0, 3).map((item, i) => (
            <View key={i} style={todayStyles.itemThumb}>
              {item?.image?.url ? (
                <Image source={{ uri: item.image.thumbnail ?? item.image.url }} style={todayStyles.image} />
              ) : (
                <View style={[todayStyles.image, todayStyles.placeholder]}>
                  <Ionicons name="shirt-outline" size={20} color={colors.text.tertiary} />
                </View>
              )}
            </View>
          ))}
          {items.length === 0 && (
            <Text style={todayStyles.noItems}>Tap to view planner</Text>
          )}
        </View>

        <View style={todayStyles.footer}>
          <Ionicons name="star" size={13} color={colors.warning} />
          <Text style={todayStyles.score}>{Math.round((plan.outfit.score ?? 0) * 100)}% match score</Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="chevron-forward" size={14} color={colors.text.tertiary} />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

function StatCard({ label, value, icon, color }: {
  label: string; value: string; icon: keyof typeof Ionicons.glyphMap; color: string;
}) {
  return (
    <Card style={statStyles.card}>
      <View style={[statStyles.iconBg, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </Card>
  );
}

function QuickAction({ icon, label, color, onPress }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; color: string; onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [qaStyles.item, pressed && qaStyles.pressed]}>
      <View style={[qaStyles.iconBg, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={qaStyles.label}>{label}</Text>
    </Pressable>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  content: { paddingHorizontal: spacing.base },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  greeting: { ...typography.body.medium, color: colors.text.tertiary },
  userName: { ...typography.heading.h2, color: colors.text.primary },
  sectionTitle: { ...typography.heading.h4, color: colors.text.primary, marginBottom: spacing.md, marginTop: spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xl },
  seeAll: { ...typography.label.medium, color: colors.primary },
  emptyPlanCard: { alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  emptyPlanText: { ...typography.body.medium, color: colors.text.tertiary },
  planBtn: { backgroundColor: 'rgba(124,77,255,0.15)', paddingHorizontal: spacing.base, paddingVertical: spacing.sm, borderRadius: radius.full },
  planBtnText: { ...typography.label.medium, color: colors.primary },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  horizontalList: { marginLeft: -spacing.base, paddingLeft: spacing.base },
  topWornItem: {
    alignItems: 'center',
    marginRight: spacing.md,
    width: 80,
  },
  topWornImage: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    marginBottom: spacing.xs,
  },
  topWornPlaceholder: {
    backgroundColor: colors.background.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  topWornName: { ...typography.caption, color: colors.text.secondary, textAlign: 'center', marginBottom: 3 },
});

const todayStyles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.md,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(124,77,255,0.12)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  badgeText: { ...typography.label.small, color: colors.primary },
  itemsRow: { flexDirection: 'row', gap: spacing.md },
  itemThumb: {},
  image: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.background.tertiary },
  placeholder: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border.default },
  noItems: { ...typography.body.small, color: colors.text.tertiary },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  score: { ...typography.label.small, color: colors.text.tertiary },
});

const statStyles = StyleSheet.create({
  card: { flex: 1, alignItems: 'center', gap: spacing.xs, padding: spacing.base },
  iconBg: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  value: { ...typography.heading.h2, color: colors.text.primary },
  label: { ...typography.caption, color: colors.text.tertiary, textAlign: 'center' },
});

const qaStyles = StyleSheet.create({
  item: {
    width: '47%',
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.default,
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  pressed: { opacity: 0.8 },
  iconBg: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { ...typography.label.medium, color: colors.text.primary },
});
