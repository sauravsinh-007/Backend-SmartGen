import React from 'react';
import { View, Text, Pressable, StyleSheet, Image, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import type { ClothingItem } from '../../types/clothing.types';
import { colors, typography, spacing, radius, shadow } from '../../theme';
import { capitalizeWords } from '../../utils/format';

const CARD_WIDTH = (Dimensions.get('window').width - spacing.base * 2 - spacing.md) / 2;

interface ClothingCardProps {
  item: ClothingItem;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ClothingCard({ item, onPress }: ClothingCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.96); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      style={[styles.card, animatedStyle]}
    >
      {/* Image */}
      <View style={styles.imageContainer}>
        {item.image?.url ? (
          <Image
            source={{ uri: item.image.thumbnail ?? item.image.url }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="shirt-outline" size={36} color={colors.text.tertiary} />
          </View>
        )}

        {/* Category badge */}
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{capitalizeWords(item.categoryGroup)}</Text>
        </View>

        {/* Worn count */}
        {item.stats.wornCount > 0 && (
          <View style={styles.wornBadge}>
            <Ionicons name="checkmark-circle" size={11} color={colors.success} />
            <Text style={styles.wornText}>{item.stats.wornCount}x</Text>
          </View>
        )}
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <View style={styles.colorRow}>
          <View style={[styles.colorDot, { backgroundColor: item.color.hex }]} />
          <Text style={styles.colorName} numberOfLines={1}>{capitalizeWords(item.color.primary)}</Text>
        </View>
      </View>
    </AnimatedPressable>
  );
}

export function ClothingListTile({ item, onPress }: ClothingCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]}>
      {item.image?.url ? (
        <Image source={{ uri: item.image.thumbnail ?? item.image.url }} style={styles.tileImage} resizeMode="cover" />
      ) : (
        <View style={[styles.tileImage, styles.tilePlaceholder]}>
          <Ionicons name="shirt-outline" size={22} color={colors.text.tertiary} />
        </View>
      )}

      <View style={styles.tileBody}>
        <Text style={styles.tileName} numberOfLines={1}>{item.name}</Text>
        <View style={styles.tileMeta}>
          <Text style={styles.tileCategory}>{capitalizeWords(item.categoryGroup)}</Text>
          <View style={[styles.colorDotSm, { backgroundColor: item.color.hex }]} />
          <Text style={styles.tileColor}>{capitalizeWords(item.color.primary)}</Text>
        </View>
      </View>

      <View style={styles.tileStat}>
        <Text style={styles.tileWornCount}>{item.stats.wornCount}</Text>
        <Text style={styles.tileWornLabel}>worn</Text>
      </View>

      <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border.default,
    ...shadow.md,
  },
  imageContainer: {
    width: '100%',
    height: CARD_WIDTH * 1.15,
    backgroundColor: colors.background.tertiary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.tertiary,
  },
  categoryBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: 'rgba(10,10,15,0.75)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  categoryText: {
    ...typography.label.small,
    color: colors.text.secondary,
  },
  wornBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(10,10,15,0.75)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  wornText: {
    ...typography.label.small,
    color: colors.success,
  },
  body: {
    padding: spacing.md,
    gap: 4,
  },
  name: {
    ...typography.label.large,
    color: colors.text.primary,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  colorName: {
    ...typography.body.small,
    color: colors.text.tertiary,
  },
  // List tile
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    marginBottom: spacing.sm,
  },
  tilePressed: { opacity: 0.8 },
  tileImage: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.background.tertiary,
  },
  tilePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBody: { flex: 1 },
  tileName: {
    ...typography.label.large,
    color: colors.text.primary,
    marginBottom: 3,
  },
  tileMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tileCategory: {
    ...typography.body.small,
    color: colors.text.tertiary,
  },
  colorDotSm: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  tileColor: {
    ...typography.body.small,
    color: colors.text.tertiary,
  },
  tileStat: {
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  tileWornCount: {
    ...typography.heading.h4,
    color: colors.text.primary,
  },
  tileWornLabel: {
    ...typography.label.small,
    color: colors.text.tertiary,
  },
});
