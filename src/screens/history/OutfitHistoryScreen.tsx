import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Image, Alert,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { historyService } from '../../services/history.service';
import type { OutfitHistoryEntry } from '../../types/planner.types';
import { ScreenHeader, EmptyState, Card, Badge, ShimmerListTile } from '../../components/ui';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import { formatDayDate } from '../../utils/date';
import { capitalizeWords } from '../../utils/format';
import { colors, typography, spacing, radius } from '../../theme';

export default function OutfitHistoryScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['outfitHistory'],
    queryFn: ({ pageParam = 1 }) => historyService.getHistory(pageParam as number, 20),
    getNextPageParam: (lastPage, pages) => {
      const totalPages = Math.ceil(lastPage.total / 20);
      return pages.length < totalPages ? pages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => historyService.deleteHistoryEntry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outfitHistory'] });
      showSuccessToast('Deleted', 'History entry removed.');
    },
    onError: () => showErrorToast('Error', 'Failed to delete entry.'),
  });

  const allItems = data?.pages.flatMap((p) => p.items) ?? [];

  const renderItem = ({ item }: { item: OutfitHistoryEntry }) => (
    <HistoryItem
      entry={item}
      onDelete={() => {
        Alert.alert('Delete entry', 'Remove this outfit from history?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate(item.id) },
        ]);
      }}
    />
  );

  return (
    <View style={styles.container}>
      <ScreenHeader title="Outfit History" showBack />

      {isLoading ? (
        <View style={styles.shimmerList}>
          {Array.from({ length: 6 }).map((_, i) => <ShimmerListTile key={i} />)}
        </View>
      ) : allItems.length === 0 ? (
        <EmptyState
          icon="time-outline"
          title="No outfit history yet"
          message="Mark outfits as worn from the Weekly Planner to see your history here."
          style={{ flex: 1 }}
        />
      ) : (
        <FlashList
          data={allItems}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={100}
          contentContainerStyle={styles.listContent}
          onEndReached={() => { if (hasNextPage) fetchNextPage(); }}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={isFetchingNextPage ? <View style={styles.loadingMore}><Ionicons name="sync" size={18} color={colors.primary} /></View> : null}
        />
      )}
    </View>
  );
}

function HistoryItem({ entry, onDelete }: { entry: OutfitHistoryEntry; onDelete: () => void }) {
  const topItem = entry.items.find((i) => ['top', 'tops'].includes(i.role));
  const ratingStars = entry.rating ? Array.from({ length: 5 }, (_, i) => i < (entry.rating ?? 0)) : null;

  return (
    <Card style={styles.item} padded={false}>
      <View style={styles.itemContent}>
        {/* Thumbnail */}
        <View style={styles.thumbnail}>
          {topItem?.item?.image?.url ? (
            <Image
              source={{ uri: topItem.item.image.thumbnail ?? topItem.item.image.url }}
              style={styles.thumbImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbPlaceholder}>
              <Ionicons name="shirt-outline" size={20} color={colors.text.tertiary} />
            </View>
          )}
        </View>

        {/* Details */}
        <View style={styles.details}>
          <View style={styles.detailsRow}>
            <Text style={styles.date}>{formatDayDate(entry.date)}</Text>
            <Badge label={capitalizeWords(entry.occasion)} variant="neutral" size="sm" />
          </View>

          <Text style={styles.itemCount}>
            {entry.items.length} piece{entry.items.length !== 1 ? 's' : ''}
            {entry.source === 'ai_generated' && ' · AI generated'}
          </Text>

          {ratingStars && (
            <View style={styles.stars}>
              {ratingStars.map((filled, i) => (
                <Ionicons key={i} name={filled ? 'star' : 'star-outline'} size={13} color={filled ? colors.warning : colors.text.tertiary} />
              ))}
            </View>
          )}

          {entry.feedback && (
            <Text style={styles.feedback} numberOfLines={1}>"{entry.feedback}"</Text>
          )}
        </View>

        {/* Delete */}
        <Pressable onPress={onDelete} style={styles.deleteBtn} hitSlop={8}>
          <Ionicons name="trash-outline" size={16} color={colors.error} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  shimmerList: { paddingHorizontal: spacing.base },
  listContent: { padding: spacing.base },
  item: { marginBottom: spacing.sm },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  thumbnail: { width: 64, height: 64, borderRadius: radius.md, overflow: 'hidden' },
  thumbImage: { width: '100%', height: '100%' },
  thumbPlaceholder: {
    flex: 1,
    backgroundColor: colors.background.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: { flex: 1 },
  detailsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 4 },
  date: { ...typography.label.large, color: colors.text.primary },
  itemCount: { ...typography.body.small, color: colors.text.tertiary, marginBottom: 3 },
  stars: { flexDirection: 'row', gap: 2 },
  feedback: { ...typography.caption, color: colors.text.tertiary, fontStyle: 'italic', marginTop: 3 },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingMore: { alignItems: 'center', padding: spacing.base },
});
