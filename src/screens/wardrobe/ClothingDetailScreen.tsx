import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, Pressable, Alert, Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { wardrobeService } from '../../services/wardrobe.service';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import { capitalizeWords, formatCount } from '../../utils/format';
import { formatDate, formatRelative } from '../../utils/date';
import { ScreenLoader, Badge, Card } from '../../components/ui';
import { colors, typography, spacing, radius } from '../../theme';
import type { AppScreenProps } from '../../navigation/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_HEIGHT = SCREEN_WIDTH * 1.1;

type Props = AppScreenProps<'ClothingDetail'>;

export default function ClothingDetailScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<Props['route']>();
  const queryClient = useQueryClient();

  const { data: item, isLoading } = useQuery({
    queryKey: ['clothingItem', params.id],
    queryFn: () => wardrobeService.getClothingItem(params.id),
  });

  const deleteMutation = useMutation({
    mutationFn: () => wardrobeService.deleteClothing(params.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wardrobe'] });
      queryClient.invalidateQueries({ queryKey: ['wardrobeStats'] });
      showSuccessToast('Deleted', 'Item removed from your wardrobe.');
      navigation.goBack();
    },
    onError: () => showErrorToast('Error', 'Failed to delete item.'),
  });

  const handleDelete = () => {
    Alert.alert('Delete Item', 'Remove this item from your wardrobe?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate() },
    ]);
  };

  if (isLoading) return <ScreenLoader />;
  if (!item) return null;

  const metaItems = [
    { label: 'Category', value: capitalizeWords(item.categoryGroup) },
    { label: 'Color', value: capitalizeWords(item.color.primary) },
    { label: 'Style', value: item.style ? capitalizeWords(item.style) : '—' },
    { label: 'Material', value: item.material ? capitalizeWords(item.material) : '—' },
    { label: 'Size', value: item.size ?? '—' },
    { label: 'Brand', value: item.brand ?? '—' },
    { label: 'Added', value: formatDate(item.createdAt) },
    { label: 'Last Worn', value: item.stats.lastWorn ? formatRelative(item.stats.lastWorn) : 'Never' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero image */}
        <View style={styles.imageContainer}>
          {item.image?.url ? (
            <Image source={{ uri: item.image.url }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="shirt-outline" size={64} color={colors.text.tertiary} />
            </View>
          )}
          <LinearGradient
            colors={['transparent', colors.background.primary]}
            style={styles.imageGradient}
          />
          {/* Back button */}
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={colors.text.primary} />
          </Pressable>
          {/* Delete button */}
          <Pressable onPress={handleDelete} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </Pressable>
        </View>

        <View style={styles.body}>
          {/* Name + worn count */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.titleRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.itemName}>{item.name}</Text>
              {item.brand && <Text style={styles.brand}>{item.brand}</Text>}
            </View>
            <View style={styles.wornBadge}>
              <Text style={styles.wornCount}>{item.stats.wornCount}</Text>
              <Text style={styles.wornLabel}>times worn</Text>
            </View>
          </Animated.View>

          {/* Tags row */}
          <Animated.View entering={FadeInDown.delay(150)} style={styles.tagsRow}>
            <View style={[styles.colorBadge, { backgroundColor: item.color.hex }]} />
            {item.season.map((s) => <Badge key={s} label={capitalizeWords(s)} variant="neutral" />)}
            {item.occasion.slice(0, 2).map((o) => <Badge key={o} label={capitalizeWords(o)} variant="info" />)}
          </Animated.View>

          {/* AI detected badge */}
          {item.aiDetected?.detected && (
            <Animated.View entering={FadeInDown.delay(200)}>
              <Badge label={`AI detected · ${Math.round((item.aiDetected.confidence ?? 0) * 100)}% confidence`} variant="primary" dot style={{ marginBottom: spacing.md }} />
            </Animated.View>
          )}

          {/* Metadata grid */}
          <Animated.View entering={FadeInDown.delay(250)}>
            <Card style={styles.metaCard}>
              <View style={styles.metaGrid}>
                {metaItems.map(({ label, value }) => (
                  <View key={label} style={styles.metaItem}>
                    <Text style={styles.metaLabel}>{label}</Text>
                    <Text style={styles.metaValue}>{value}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </Animated.View>

          {/* Notes */}
          {item.notes && (
            <Animated.View entering={FadeInDown.delay(300)}>
              <Card style={styles.notesCard}>
                <Text style={styles.notesLabel}>Notes</Text>
                <Text style={styles.notesText}>{item.notes}</Text>
              </Card>
            </Animated.View>
          )}

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  imageContainer: { height: IMAGE_HEIGHT, position: 'relative' },
  image: { width: '100%', height: '100%' },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.card,
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(10,10,15,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    position: 'absolute',
    top: 52,
    right: spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,82,82,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.error,
  },
  body: { paddingHorizontal: spacing.base, marginTop: -spacing.base },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  titleBlock: { flex: 1 },
  itemName: { ...typography.heading.h1, color: colors.text.primary },
  brand: { ...typography.body.medium, color: colors.text.tertiary, marginTop: 2 },
  wornBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(124,77,255,0.12)',
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
    minWidth: 72,
  },
  wornCount: { ...typography.heading.h2, color: colors.primary },
  wornLabel: { ...typography.caption, color: colors.text.tertiary },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md, alignItems: 'center' },
  colorBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.border.light,
  },
  metaCard: { padding: spacing.base, marginBottom: spacing.md },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  metaItem: { width: '50%', paddingVertical: spacing.sm, paddingRight: spacing.md },
  metaLabel: { ...typography.caption, color: colors.text.tertiary, marginBottom: 2 },
  metaValue: { ...typography.label.medium, color: colors.text.primary },
  notesCard: { marginBottom: spacing.md },
  notesLabel: { ...typography.label.large, color: colors.text.secondary, marginBottom: spacing.sm },
  notesText: { ...typography.body.medium, color: colors.text.secondary, lineHeight: 22 },
});
