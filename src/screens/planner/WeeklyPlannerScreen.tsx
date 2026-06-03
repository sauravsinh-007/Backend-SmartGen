import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, RefreshControl, Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { plannerService } from '../../services/planner.service';
import type { Occasion } from '../../types/clothing.types';
import { OCCASIONS } from '../../constants/categories';
import DayOutfitCard from '../../components/planner/DayOutfitCard';
import { Button, ShimmerCard, EmptyState, Badge } from '../../components/ui';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import { colors, typography, spacing, radius } from '../../theme';
import { getWeekRange } from '../../utils/date';

export default function WeeklyPlannerScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedOccasion, setSelectedOccasion] = useState<Occasion>('casual');
  const [regeneratingDay, setRegeneratingDay] = useState<string | null>(null);

  const { data: plan, isLoading, refetch } = useQuery({
    queryKey: ['weeklyPlan'],
    queryFn: plannerService.getCurrentPlan,
  });

  const generateMutation = useMutation({
    mutationFn: () => plannerService.generateWeeklyPlan({ occasion: selectedOccasion }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeklyPlan'] });
      queryClient.invalidateQueries({ queryKey: ['todayOutfit'] });
      setShowGenerateModal(false);
      showSuccessToast('Plan generated!', 'Your weekly outfit plan is ready.');
    },
    onError: () => showErrorToast('Error', 'Failed to generate plan. Check your wardrobe has enough items.'),
  });

  const regenerateMutation = useMutation({
    mutationFn: ({ planId, day }: { planId: string; day: string }) =>
      plannerService.regenerateDayOutfit(planId, day),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeklyPlan'] });
      showSuccessToast('Regenerated!', 'Day outfit updated.');
      setRegeneratingDay(null);
    },
    onError: () => {
      showErrorToast('Error', 'Could not regenerate outfit.');
      setRegeneratingDay(null);
    },
  });

  const wornMutation = useMutation({
    mutationFn: ({ planId, day }: { planId: string; day: string }) =>
      plannerService.markOutfitWorn(planId, day, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeklyPlan'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      showSuccessToast('Marked worn!', 'Great outfit choice today.');
    },
    onError: () => showErrorToast('Error', 'Failed to mark outfit as worn.'),
  });

  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const weekRange = getWeekRange();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Weekly Planner</Text>
          <Text style={styles.weekRange}>{weekRange.start} – {weekRange.end}</Text>
        </View>
        <Pressable
          onPress={() => setShowGenerateModal(true)}
          style={styles.generateBtn}
        >
          <Ionicons name="sparkles" size={18} color={colors.white} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
      >
        {isLoading ? (
          Array.from({ length: 7 }).map((_, i) => <ShimmerCard key={i} />)
        ) : !plan ? (
          <EmptyState
            icon="calendar-outline"
            title="No plan for this week"
            message="Generate an AI-powered outfit plan tailored to your wardrobe and schedule."
            actionLabel="Generate Plan"
            onAction={() => setShowGenerateModal(true)}
          />
        ) : (
          plan.days.map((dayPlan, index) => (
            <DayOutfitCard
              key={dayPlan.day}
              dayPlan={dayPlan}
              dayIndex={index}
              isRegenerating={regeneratingDay === dayPlan.day}
              onRegenerate={() => {
                setRegeneratingDay(dayPlan.day);
                regenerateMutation.mutate({ planId: plan.id, day: dayPlan.day });
              }}
              onMarkWorn={() => wornMutation.mutate({ planId: plan.id, day: dayPlan.day })}
            />
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Generate modal */}
      <Modal
        visible={showGenerateModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setShowGenerateModal(false)}
      >
        <View style={modal.backdrop}>
          <View style={modal.sheet}>
            <View style={modal.handle} />
            <Text style={modal.title}>Generate Weekly Plan</Text>
            <Text style={modal.subtitle}>
              AI will create 7 outfit combinations from your wardrobe based on your preferred occasion.
            </Text>

            <Text style={modal.sectionLabel}>Default Occasion</Text>
            <View style={modal.chipRow}>
              {OCCASIONS.map((occ) => (
                <Pressable
                  key={occ.value}
                  onPress={() => setSelectedOccasion(occ.value as Occasion)}
                  style={[modal.chip, selectedOccasion === occ.value && modal.chipActive]}
                >
                  <Text style={[modal.chipLabel, selectedOccasion === occ.value && modal.chipLabelActive]}>
                    {occ.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={modal.actions}>
              <Button
                label="Generate"
                onPress={() => generateMutation.mutate()}
                loading={generateMutation.isPending}
                size="lg"
                icon="sparkles-outline"
              />
              <Button
                label="Cancel"
                onPress={() => setShowGenerateModal(false)}
                variant="ghost"
                size="md"
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.md,
  },
  title: { ...typography.heading.h1, color: colors.text.primary },
  weekRange: { ...typography.body.small, color: colors.text.tertiary, marginTop: 2 },
  generateBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { paddingHorizontal: spacing.base },
});

const modal = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    padding: spacing.base,
    paddingBottom: spacing['3xl'],
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border.light,
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  title: { ...typography.heading.h2, color: colors.text.primary, marginBottom: spacing.sm },
  subtitle: { ...typography.body.medium, color: colors.text.tertiary, marginBottom: spacing.xl, lineHeight: 22 },
  sectionLabel: { ...typography.label.large, color: colors.text.secondary, marginBottom: spacing.md },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  chipActive: {
    backgroundColor: 'rgba(124,77,255,0.15)',
    borderColor: colors.primary,
  },
  chipLabel: { ...typography.label.medium, color: colors.text.secondary },
  chipLabelActive: { color: colors.primary },
  actions: { gap: spacing.sm },
});
