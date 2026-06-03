import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { WardrobeFilters } from '../../types/clothing.types';
import { CATEGORY_GROUPS, OCCASIONS, CLOTHING_COLORS } from '../../constants/categories';
import { colors, typography, spacing, radius } from '../../theme';
import Button from '../ui/Button';

// Ref-compatible handle so WardrobeScreen can open/close without platform branching
export interface FilterSheetHandle {
  expand: () => void;
  close: () => void;
}

interface FilterSheetProps {
  sheetRef: React.RefObject<FilterSheetHandle>;
  filters: WardrobeFilters;
  onApply: (filters: WardrobeFilters) => void;
  onClear: () => void;
}

export default function FilterSheet({ sheetRef, filters, onApply, onClear }: FilterSheetProps) {
  const [visible, setVisible] = React.useState(false);
  const [local, setLocal] = React.useState<WardrobeFilters>(filters);

  // Expose open/close via imperative handle
  React.useImperativeHandle(sheetRef as React.Ref<FilterSheetHandle>, () => ({
    expand: () => { setLocal(filters); setVisible(true); },
    close: () => setVisible(false),
  }));

  const handleApply = () => {
    onApply(local);
    setVisible(false);
  };

  const handleClear = () => {
    setLocal({});
    onClear();
    setVisible(false);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={() => setVisible(false)}
    >
      <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Filter Wardrobe</Text>
            <Pressable onPress={handleClear} hitSlop={8}>
              <Text style={styles.clearText}>Clear All</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
            <FilterSection title="Category">
              <View style={styles.chipRow}>
                {CATEGORY_GROUPS.slice(1).map((cat) => (
                  <Chip
                    key={cat.value}
                    label={cat.label}
                    active={local.categoryGroup === cat.value}
                    onPress={() => setLocal((p) => ({
                      ...p,
                      categoryGroup: p.categoryGroup === cat.value ? undefined : cat.value as WardrobeFilters['categoryGroup'],
                    }))}
                  />
                ))}
              </View>
            </FilterSection>

            <FilterSection title="Occasion">
              <View style={styles.chipRow}>
                {OCCASIONS.map((occ) => (
                  <Chip
                    key={occ.value}
                    label={occ.label}
                    active={local.occasion === occ.value}
                    onPress={() => setLocal((p) => ({
                      ...p,
                      occasion: p.occasion === occ.value ? undefined : occ.value as WardrobeFilters['occasion'],
                    }))}
                  />
                ))}
              </View>
            </FilterSection>

            <FilterSection title="Color">
              <View style={styles.colorRow}>
                {CLOTHING_COLORS.map((c) => (
                  <Pressable
                    key={c.value}
                    onPress={() => setLocal((p) => ({
                      ...p,
                      color: p.color === c.value ? undefined : c.value,
                    }))}
                    style={[
                      styles.colorDot,
                      { backgroundColor: c.hex },
                      local.color === c.value && styles.colorDotActive,
                    ]}
                  />
                ))}
              </View>
            </FilterSection>

            <View style={{ height: 20 }} />
          </ScrollView>

          <View style={styles.footer}>
            <Button label="Apply Filters" onPress={handleApply} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={sectionStyles.container}>
      <Text style={sectionStyles.title}>{title}</Text>
      {children}
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[chipStyles.chip, active && chipStyles.active]}>
      <Text style={[chipStyles.label, active && chipStyles.activeLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    maxHeight: '75%',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border.light,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing['2xl'],
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border.light,
    alignSelf: 'center',
    marginVertical: spacing.md,
  },
  scroll: { flexGrow: 0 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  title: { ...typography.heading.h3, color: colors.text.primary },
  clearText: { ...typography.label.medium, color: colors.primary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotActive: {
    borderColor: colors.primary,
    borderWidth: 2.5,
  },
  footer: { paddingTop: spacing.md },
});

const sectionStyles = StyleSheet.create({
  container: { marginBottom: spacing.xl },
  title: { ...typography.label.large, color: colors.text.secondary, marginBottom: spacing.md },
});

const chipStyles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  active: {
    backgroundColor: 'rgba(124,77,255,0.15)',
    borderColor: colors.primary,
  },
  label: { ...typography.label.medium, color: colors.text.secondary },
  activeLabel: { color: colors.primary },
});
