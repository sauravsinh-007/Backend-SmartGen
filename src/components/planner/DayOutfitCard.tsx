import React from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { DayPlanModel } from '../../types/planner.types';
import { colors, typography, spacing, radius, shadow } from '../../theme';
import { DAYS_OF_WEEK } from '../../constants/categories';
import { formatShortDate, isDateToday } from '../../utils/date';
import { formatScore, capitalizeWords } from '../../utils/format';
import Badge from '../ui/Badge';

interface DayOutfitCardProps {
  dayPlan: DayPlanModel;
  dayIndex: number;
  onRegenerate?: () => void;
  onMarkWorn?: () => void;
  isRegenerating?: boolean;
}

export default function DayOutfitCard({
  dayPlan,
  dayIndex,
  onRegenerate,
  onMarkWorn,
  isRegenerating,
}: DayOutfitCardProps) {
  const isToday = isDateToday(dayPlan.date);
  const dayColor = colors.days[dayIndex % colors.days.length];
  const { outfit } = dayPlan;

  const outfitItems = [
    { key: 'top', item: outfit.top, icon: 'shirt-outline' as const },
    { key: 'bottom', item: outfit.bottom, icon: 'contrast-outline' as const },
    { key: 'footwear', item: outfit.footwear, icon: 'footsteps-outline' as const },
    { key: 'accessory', item: outfit.accessory, icon: 'watch-outline' as const },
  ].filter((o) => o.item);

  return (
    <View style={[styles.card, isToday && styles.cardToday, shadow.md]}>
      {/* Day header */}
      <LinearGradient
        colors={[dayColor + '30', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.dayInfo}>
          <View style={[styles.dayDot, { backgroundColor: dayColor }]} />
          <View>
            <Text style={styles.dayName}>
              {capitalizeWords(dayPlan.day)}
              {isToday && <Text style={[styles.todayBadge, { color: dayColor }]}> · Today</Text>}
            </Text>
            <Text style={styles.date}>{formatShortDate(dayPlan.date)}</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <Badge
            label={capitalizeWords(dayPlan.occasion)}
            variant="primary"
          />
          {outfit.isWorn && (
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          )}
        </View>
      </LinearGradient>

      {/* Outfit items grid */}
      <View style={styles.outfitGrid}>
        {outfitItems.length > 0 ? (
          outfitItems.map(({ key, item, icon }) => (
            <OutfitItemThumbnail key={key} item={item!} icon={icon} />
          ))
        ) : (
          <View style={styles.emptyOutfit}>
            <Ionicons name="alert-circle-outline" size={20} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No outfit generated</Text>
          </View>
        )}
      </View>

      {/* Score and actions */}
      <View style={styles.footer}>
        <View style={styles.score}>
          <Ionicons name="star" size={13} color={colors.warning} />
          <Text style={styles.scoreText}>{formatScore(outfit.score ?? 0)} match</Text>
        </View>

        <View style={styles.actions}>
          {dayPlan.isRegeneratable && onRegenerate && (
            <Pressable
              onPress={onRegenerate}
              disabled={isRegenerating}
              style={styles.actionBtn}
              hitSlop={4}
            >
              <Ionicons
                name={isRegenerating ? 'sync' : 'refresh-outline'}
                size={16}
                color={isRegenerating ? colors.text.tertiary : colors.secondary}
              />
            </Pressable>
          )}

          {!outfit.isWorn && onMarkWorn && (
            <Pressable onPress={onMarkWorn} style={[styles.actionBtn, styles.actionBtnPrimary]} hitSlop={4}>
              <Ionicons name="checkmark-outline" size={16} color={colors.white} />
              <Text style={styles.actionBtnText}>Worn</Text>
            </Pressable>
          )}

          {outfit.isWorn && (
            <Badge label="Worn" variant="success" dot />
          )}
        </View>
      </View>
    </View>
  );
}

function OutfitItemThumbnail({
  item,
  icon,
}: {
  item: NonNullable<DayPlanModel['outfit']['top']>;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={thumbStyles.container}>
      {item.image?.url ? (
        <Image source={{ uri: item.image.thumbnail ?? item.image.url }} style={thumbStyles.image} resizeMode="cover" />
      ) : (
        <View style={thumbStyles.placeholder}>
          <Ionicons name={icon} size={18} color={colors.text.tertiary} />
        </View>
      )}
      <Text style={thumbStyles.name} numberOfLines={1}>{item.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border.default,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  cardToday: {
    borderColor: colors.border.strong,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
  },
  dayInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dayDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dayName: {
    ...typography.heading.h4,
    color: colors.text.primary,
  },
  todayBadge: {
    ...typography.label.medium,
  },
  date: {
    ...typography.body.small,
    color: colors.text.tertiary,
    marginTop: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  outfitGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.md,
    flexWrap: 'wrap',
  },
  emptyOutfit: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  emptyText: {
    ...typography.body.small,
    color: colors.text.tertiary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
  },
  score: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scoreText: {
    ...typography.label.small,
    color: colors.text.tertiary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: spacing.xs,
    borderRadius: radius.sm,
  },
  actionBtnPrimary: {
    backgroundColor: 'rgba(124,77,255,0.20)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  actionBtnText: {
    ...typography.label.small,
    color: colors.primaryLight,
  },
});

const thumbStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 68,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.background.tertiary,
  },
  placeholder: {
    width: 60,
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.background.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  name: {
    ...typography.caption,
    color: colors.text.tertiary,
    marginTop: 4,
    textAlign: 'center',
  },
});
