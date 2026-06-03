import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, TextInput, RefreshControl,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeIn } from 'react-native-reanimated';

import { wardrobeService } from '../../services/wardrobe.service';
import type { WardrobeFilters } from '../../types/clothing.types';
import type { AppStackParamList } from '../../navigation/types';
import ClothingCard, { ClothingListTile } from '../../components/wardrobe/ClothingCard';
import FilterSheet, { type FilterSheetHandle } from '../../components/wardrobe/FilterSheet';
import { EmptyState, ShimmerCard } from '../../components/ui';
import { colors, typography, spacing, radius } from '../../theme';

type NavProp = NativeStackNavigationProp<AppStackParamList>;

export default function WardrobeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavProp>();
  const filterSheetRef = useRef<FilterSheetHandle>(null);
  const queryClient = useQueryClient();

  const [isGridView, setIsGridView] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<WardrobeFilters>({});

  const queryFilters: WardrobeFilters = { ...filters, search: searchQuery || undefined, limit: 100 };

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['wardrobe', queryFilters],
    queryFn: () => wardrobeService.getWardrobe(queryFilters),
    staleTime: 60_000,
  });

  const items = data?.items ?? [];
  const hasActiveFilters = !!(filters.categoryGroup || filters.color || filters.occasion);

  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleApplyFilters = (newFilters: WardrobeFilters) => {
    setFilters(newFilters);
    queryClient.invalidateQueries({ queryKey: ['wardrobe'] });
  };

  const handleClearFilters = () => {
    setFilters({});
    queryClient.invalidateQueries({ queryKey: ['wardrobe'] });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Wardrobe</Text>
          <Text style={styles.subtitle}>
            {isLoading ? 'Loading...' : `${items.length} items`}
          </Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate('AddClothing')}
          style={styles.addBtn}
        >
          <Ionicons name="add" size={24} color={colors.white} />
        </Pressable>
      </View>

      {/* Search + filter bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={18} color={colors.text.tertiary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search clothing..."
            placeholderTextColor={colors.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.text.tertiary} />
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={() => filterSheetRef.current?.expand?.()}
          style={[styles.filterBtn, hasActiveFilters && styles.filterBtnActive]}
          hitSlop={4}
        >
          <Ionicons
            name="options-outline"
            size={20}
            color={hasActiveFilters ? colors.primary : colors.text.secondary}
          />
        </Pressable>

        <Pressable
          onPress={() => setIsGridView(!isGridView)}
          style={styles.filterBtn}
          hitSlop={4}
        >
          <Ionicons
            name={isGridView ? 'list-outline' : 'grid-outline'}
            size={20}
            color={colors.text.secondary}
          />
        </Pressable>
      </View>

      {/* Active filters chips */}
      {hasActiveFilters && (
        <View style={styles.activeFiltersRow}>
          {filters.categoryGroup && (
            <FilterChip label={filters.categoryGroup} onRemove={() => handleApplyFilters({ ...filters, categoryGroup: undefined })} />
          )}
          {filters.occasion && (
            <FilterChip label={filters.occasion} onRemove={() => handleApplyFilters({ ...filters, occasion: undefined })} />
          )}
          {filters.color && (
            <FilterChip label={filters.color} onRemove={() => handleApplyFilters({ ...filters, color: undefined })} />
          )}
        </View>
      )}

      {/* List */}
      {isLoading ? (
        <View style={styles.shimmerGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={styles.shimmerItem}>
              <ShimmerCard />
            </View>
          ))}
        </View>
      ) : items.length === 0 ? (
        <Animated.View entering={FadeIn} style={styles.emptyWrapper}>
          <EmptyState
            icon="shirt-outline"
            title="Your wardrobe is empty"
            message="Start by adding your first clothing item to build your digital wardrobe."
            actionLabel="Add First Item"
            onAction={() => navigation.navigate('AddClothing')}
          />
        </Animated.View>
      ) : isGridView ? (
        <FlashList
          data={items}
          numColumns={2}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <ClothingCard
                item={item}
                onPress={() => navigation.navigate('ClothingDetail', { id: item.id })}
              />
            </View>
          )}
          estimatedItemSize={220}
          contentContainerStyle={styles.gridContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ClothingListTile
              item={item}
              onPress={() => navigation.navigate('ClothingDetail', { id: item.id })}
            />
          )}
          estimatedItemSize={80}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      <FilterSheet
        sheetRef={filterSheetRef}
        filters={filters}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <View style={{ height: 90 }} />
    </View>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <View style={chipStyles.chip}>
      <Text style={chipStyles.label}>{label}</Text>
      <Pressable onPress={onRemove} hitSlop={6}>
        <Ionicons name="close" size={13} color={colors.primary} />
      </Pressable>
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
  subtitle: { ...typography.body.small, color: colors.text.tertiary, marginTop: 2 },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    marginBottom: spacing.md,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border.default,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchIcon: { marginRight: spacing.sm },
  searchInput: {
    flex: 1,
    ...typography.body.medium,
    color: colors.text.primary,
    height: '100%',
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.background.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  filterBtnActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(124,77,255,0.12)',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    marginBottom: spacing.md,
  },
  shimmerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.base,
  },
  shimmerItem: { width: '47%' },
  gridContent: { paddingHorizontal: spacing.base, paddingBottom: 100 },
  gridItem: { padding: spacing.xs },
  listContent: { paddingHorizontal: spacing.base, paddingBottom: 100 },
  emptyWrapper: { flex: 1, justifyContent: 'center' },
});

const chipStyles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(124,77,255,0.12)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  label: { ...typography.label.small, color: colors.primary },
});
