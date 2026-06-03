import { ClothingItem, Occasion } from './clothing.types';

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface OutfitModel {
  top?: ClothingItem;
  bottom?: ClothingItem;
  footwear?: ClothingItem;
  accessory?: ClothingItem;
  score: number;
  colorHarmony: number;
  isWorn: boolean;
  wornAt?: string;
  userRating?: number;
  userFeedback?: string;
}

export interface DayPlanModel {
  day: DayOfWeek;
  date: string;
  outfit: OutfitModel;
  occasion: Occasion;
  isRegeneratable: boolean;
}

export interface GenerationContext {
  occasion: Occasion;
  weather?: string;
  city?: string;
}

export interface WeeklyPlan {
  id: string;
  userId: string;
  weekStartDate: string;
  weekEndDate: string;
  weekNumber: number;
  year: number;
  days: DayPlanModel[];
  generationContext: GenerationContext;
  status: 'draft' | 'active' | 'completed';
  generatedAt: string;
  regeneratedCount: number;
}

export interface GeneratePlanPayload {
  occasion: Occasion;
  weekOffset?: number;
  dayOccasions?: Partial<Record<DayOfWeek, Occasion>>;
}

export interface MarkWornPayload {
  rating?: number;
  feedback?: string;
}

export interface OutfitHistoryEntry {
  id: string;
  userId: string;
  date: string;
  items: Array<{ item: ClothingItem; role: string }>;
  occasion: Occasion;
  rating?: number;
  feedback?: string;
  source: 'ai_generated' | 'manual';
  colorScheme?: string;
  createdAt: string;
}
