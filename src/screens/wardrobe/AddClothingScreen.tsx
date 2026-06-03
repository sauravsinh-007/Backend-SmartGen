import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Image, ActivityIndicator, Alert, Platform, Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { wardrobeService } from '../../services/wardrobe.service';
import { addClothingSchema, type AddClothingFormData } from '../../utils/validation';
import { showSuccessToast, showErrorToast } from '../../utils/toast';
import { CATEGORY_GROUPS, CATEGORIES_BY_GROUP, SEASONS, OCCASIONS, CLOTHING_COLORS, MATERIALS, SIZES, STYLES } from '../../constants/categories';
import TextField from '../../components/ui/TextField';
import Button from '../../components/ui/Button';
import ScreenHeader from '../../components/ui/ScreenHeader';
import { colors, typography, spacing, radius } from '../../theme';

export default function AddClothingScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [showSourcePicker, setShowSourcePicker] = useState(false);

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<AddClothingFormData>({
    resolver: zodResolver(addClothingSchema),
    defaultValues: {
      name: '', categoryGroup: '', category: '', colorPrimary: '',
      season: [], occasion: [],
    },
  });

  const selectedGroup = watch('categoryGroup');
  const selectedSeasons = watch('season');
  const selectedOccasions = watch('occasion');

  const addMutation = useMutation({
    mutationFn: (formData: FormData) => wardrobeService.addClothing(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wardrobe'] });
      queryClient.invalidateQueries({ queryKey: ['wardrobeStats'] });
      showSuccessToast('Added!', 'Clothing item added to your wardrobe.');
      navigation.goBack();
    },
    onError: () => showErrorToast('Error', 'Failed to add clothing item.'),
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      setImageUri(asset.uri);
      // Store the file object for web uploads
      if (Platform.OS === 'web' && (asset as any).file) {
        setImageFile((asset as any).file as File);
      }
      handleAIDetect(asset.uri);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Camera permission is required.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      setImageUri(asset.uri);
      if (Platform.OS === 'web' && (asset as any).file) {
        setImageFile((asset as any).file as File);
      }
      handleAIDetect(asset.uri);
    }
  };

  const handleAIDetect = async (uri: string) => {
    setIsDetecting(true);
    try {
      const result = await wardrobeService.detectClothing(uri);
      if (result.category) setValue('category', result.category);
      if (result.categoryGroup) setValue('categoryGroup', result.categoryGroup);
      if (result.color?.primary) setValue('colorPrimary', result.color.primary);
      if (result.style) setValue('style', result.style);
      if (result.season && result.season.length > 0) setValue('season', result.season);
      if (result.occasion && result.occasion.length > 0) setValue('occasion', result.occasion);
    } catch {
      // AI detection is optional; silently fail
    } finally {
      setIsDetecting(false);
    }
  };

  const onSubmit = async (data: AddClothingFormData) => {
    if (!imageUri) {
      showErrorToast('Image required', 'Please add a photo of the clothing item.');
      return;
    }
    const selectedColor = CLOTHING_COLORS.find((c) => c.value === data.colorPrimary);
    const formData = new FormData();
    // Web uses a real File object; native uses the URI blob trick
    if (Platform.OS === 'web' && imageFile) {
      formData.append('image', imageFile, imageFile.name);
    } else {
      formData.append('image', { uri: imageUri, name: 'clothing.jpg', type: 'image/jpeg' } as unknown as Blob);
    }
    formData.append('name', data.name);
    formData.append('category', data.category);
    formData.append('categoryGroup', data.categoryGroup);
    formData.append('colorPrimary', data.colorPrimary);
    formData.append('colorHex', selectedColor?.hex ?? '#9E9E9E');
    if (data.brand) formData.append('brand', data.brand);
    if (data.size) formData.append('size', data.size);
    if (data.material) formData.append('material', data.material);
    if (data.style) formData.append('style', data.style);
    if (data.notes) formData.append('notes', data.notes);
    data.season.forEach((s) => formData.append('season[]', s));
    data.occasion.forEach((o) => formData.append('occasion[]', o));
    addMutation.mutate(formData);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Add Clothing" showBack />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Source picker modal (replaces Alert.alert for web compatibility) */}
        <Modal visible={showSourcePicker} transparent animationType="fade" onRequestClose={() => setShowSourcePicker(false)}>
          <Pressable style={sourceStyles.backdrop} onPress={() => setShowSourcePicker(false)}>
            <View style={sourceStyles.sheet}>
              <Text style={sourceStyles.title}>Add Photo</Text>
              <Pressable style={sourceStyles.option} onPress={() => { setShowSourcePicker(false); pickImage(); }}>
                <Ionicons name="images-outline" size={22} color={colors.primary} />
                <Text style={sourceStyles.optionText}>Choose from Library</Text>
              </Pressable>
              {Platform.OS !== 'web' && (
                <Pressable style={sourceStyles.option} onPress={() => { setShowSourcePicker(false); takePhoto(); }}>
                  <Ionicons name="camera-outline" size={22} color={colors.primary} />
                  <Text style={sourceStyles.optionText}>Take Photo</Text>
                </Pressable>
              )}
              <Pressable style={sourceStyles.cancel} onPress={() => setShowSourcePicker(false)}>
                <Text style={sourceStyles.cancelText}>Cancel</Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>

        {/* Image picker area */}
        <Pressable
          onPress={() => {
            // On web, call pickImage directly — Alert callbacks break browser file input security
            if (Platform.OS === 'web') {
              pickImage();
            } else {
              setShowSourcePicker(true);
            }
          }}
          style={styles.imagePicker}
        >
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera-outline" size={36} color={colors.text.tertiary} />
              <Text style={styles.imagePlaceholderText}>Tap to add photo</Text>
            </View>
          )}
          {isDetecting && (
            <View style={styles.detectingOverlay}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.detectingText}>AI detecting...</Text>
            </View>
          )}
        </Pressable>

        {/* Form */}
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value, onBlur } }) => (
            <TextField label="Item Name *" placeholder="e.g. White Cotton Shirt" leftIcon="create-outline"
              value={value} onChangeText={onChange} onBlur={onBlur} error={errors.name?.message} />
          )}
        />

        <Text style={styles.label}>Category Group *</Text>
        <SegmentedPicker
          options={CATEGORY_GROUPS.slice(1).map((c) => ({ label: c.label, value: c.value }))}
          value={watch('categoryGroup')}
          onSelect={(v) => { setValue('categoryGroup', v); setValue('category', ''); }}
          error={errors.categoryGroup?.message}
        />

        {selectedGroup && CATEGORIES_BY_GROUP[selectedGroup] && (
          <>
            <Text style={styles.label}>Specific Category *</Text>
            <SegmentedPicker
              options={CATEGORIES_BY_GROUP[selectedGroup].map((c) => ({ label: c, value: c }))}
              value={watch('category')}
              onSelect={(v) => setValue('category', v)}
              error={errors.category?.message}
            />
          </>
        )}

        <Text style={styles.label}>Color *</Text>
        <View style={styles.colorGrid}>
          {CLOTHING_COLORS.map((c) => (
            <Pressable
              key={c.value}
              onPress={() => setValue('colorPrimary', c.value)}
              style={[
                styles.colorCircle,
                { backgroundColor: c.hex },
                watch('colorPrimary') === c.value && styles.colorCircleActive,
              ]}
            />
          ))}
        </View>
        {errors.colorPrimary && <Text style={styles.fieldError}>{errors.colorPrimary.message}</Text>}

        <Text style={styles.label}>Season *</Text>
        <MultiSelectChips
          options={SEASONS.filter((s) => s.value !== 'all').map((s) => ({ label: s.label, value: s.value }))}
          selected={selectedSeasons}
          onToggle={(v) => {
            const curr = selectedSeasons ?? [];
            setValue('season', curr.includes(v) ? curr.filter((s) => s !== v) : [...curr, v]);
          }}
          error={errors.season?.message}
        />

        <Text style={styles.label}>Occasion *</Text>
        <MultiSelectChips
          options={OCCASIONS.map((o) => ({ label: o.label, value: o.value }))}
          selected={selectedOccasions}
          onToggle={(v) => {
            const curr = selectedOccasions ?? [];
            setValue('occasion', curr.includes(v) ? curr.filter((o) => o !== v) : [...curr, v]);
          }}
          error={errors.occasion?.message}
        />

        <Text style={styles.label}>Style</Text>
        <SegmentedPicker
          options={STYLES.map((s) => ({ label: s.label, value: s.value }))}
          value={watch('style') ?? ''}
          onSelect={(v) => setValue('style', v)}
        />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Controller
              control={control}
              name="brand"
              render={({ field: { onChange, value, onBlur } }) => (
                <TextField label="Brand" placeholder="e.g. Nike" leftIcon="pricetag-outline"
                  value={value ?? ''} onChangeText={onChange} onBlur={onBlur} />
              )}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Size</Text>
            <SegmentedPicker
              options={SIZES.map((s) => ({ label: s, value: s }))}
              value={watch('size') ?? ''}
              onSelect={(v) => setValue('size', v)}
            />
          </View>
        </View>

        <Text style={styles.label}>Material</Text>
        <SegmentedPicker
          options={MATERIALS.map((m) => ({ label: m, value: m }))}
          value={watch('material') ?? ''}
          onSelect={(v) => setValue('material', v)}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field: { onChange, value, onBlur } }) => (
            <TextField label="Notes" placeholder="Any additional notes..." leftIcon="document-text-outline"
              multiline numberOfLines={3} value={value ?? ''} onChangeText={onChange} onBlur={onBlur}
              error={errors.notes?.message} />
          )}
        />

        <Button
          label="Add to Wardrobe"
          onPress={handleSubmit(onSubmit)}
          loading={addMutation.isPending}
          size="lg"
          style={{ marginTop: spacing.md }}
        />
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

function SegmentedPicker({ options, value, onSelect, error }: {
  options: { label: string; value: string }[];
  value: string;
  onSelect: (v: string) => void;
  error?: string;
}) {
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.base }}>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {options.map((opt) => (
            <Pressable
              key={opt.value}
              onPress={() => onSelect(opt.value)}
              style={[pickerStyles.chip, value === opt.value && pickerStyles.active]}
            >
              <Text style={[pickerStyles.label, value === opt.value && pickerStyles.activeLabel]}>
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

function MultiSelectChips({ options, selected, onToggle, error }: {
  options: { label: string; value: string }[];
  selected: string[];
  onToggle: (v: string) => void;
  error?: string;
}) {
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.base }}>
        {options.map((opt) => {
          const isActive = (selected ?? []).includes(opt.value);
          return (
            <Pressable
              key={opt.value}
              onPress={() => onToggle(opt.value)}
              style={[pickerStyles.chip, isActive && pickerStyles.active]}
            >
              {isActive && <Ionicons name="checkmark" size={13} color={colors.primary} />}
              <Text style={[pickerStyles.label, isActive && pickerStyles.activeLabel]}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  content: { paddingHorizontal: spacing.base, paddingBottom: spacing['3xl'] },
  imagePicker: {
    height: 200,
    borderRadius: radius.xl,
    backgroundColor: colors.background.card,
    borderWidth: 1.5,
    borderColor: colors.border.default,
    borderStyle: 'dashed',
    overflow: 'hidden',
    marginBottom: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePreview: { width: '100%', height: '100%' },
  imagePlaceholder: { alignItems: 'center', gap: spacing.sm },
  imagePlaceholderText: { ...typography.body.medium, color: colors.text.tertiary },
  detectingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,10,15,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  detectingText: { ...typography.body.small, color: colors.text.secondary },
  label: { ...typography.label.medium, color: colors.text.secondary, marginBottom: spacing.sm },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.base },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorCircleActive: { borderColor: colors.primary, borderWidth: 2.5 },
  fieldError: { ...typography.caption, color: colors.error, marginTop: -spacing.sm, marginBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md },
});

const pickerStyles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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

const sourceStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    padding: spacing.base,
    paddingBottom: spacing['3xl'],
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border.light,
  },
  title: {
    ...typography.heading.h4,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.base,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  optionText: {
    ...typography.body.medium,
    color: colors.text.primary,
  },
  cancel: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  cancelText: {
    ...typography.label.large,
    color: colors.text.tertiary,
  },
});
