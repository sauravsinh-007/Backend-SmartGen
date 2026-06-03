export type CategoryGroup = 'tops' | 'bottoms' | 'footwear' | 'accessories' | 'outerwear' | 'dresses' | 'suits' | 'activewear';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'all';

export type Occasion = 'casual' | 'formal' | 'business' | 'sport' | 'party' | 'beach' | 'travel';

export type Style = 'classic' | 'sporty' | 'modern' | 'elegant' | 'casual' | 'bohemian' | 'minimalist' | 'streetwear';

export interface ClothingColor {
  primary: string;
  secondary?: string;
  hex: string;
}

export interface ClothingImage {
  url: string;
  publicId: string;
  thumbnail?: string;
}

export interface ClothingStats {
  wornCount: number;
  lastWorn?: string;
  rating?: number;
}

export interface AIDetectionResult {
  detected: boolean;
  confidence: number;
  suggestedCategory?: string;
  suggestedColor?: string;
  suggestedStyle?: string;
}

export interface ClothingItem {
  id: string;
  userId: string;
  name: string;
  category: string;
  categoryGroup: CategoryGroup;
  color: ClothingColor;
  brand?: string;
  season: Season[];
  occasion: Occasion[];
  style?: Style;
  material?: string;
  size?: string;
  notes?: string;
  tags: string[];
  image: ClothingImage;
  stats: ClothingStats;
  aiDetected?: AIDetectionResult;
  createdAt: string;
}

export interface AddClothingPayload {
  name: string;
  category: string;
  categoryGroup: CategoryGroup;
  colorPrimary: string;
  colorHex: string;
  brand?: string;
  season: Season[];
  occasion: Occasion[];
  style?: Style;
  material?: string;
  size?: string;
  notes?: string;
  imageUri: string;
}

export interface WardrobeFilters {
  categoryGroup?: CategoryGroup;
  color?: string;
  occasion?: Occasion;
  season?: Season;
  search?: string;
  page?: number;
  limit?: number;
}

export interface WardrobeStats {
  total: number;
  byCategory: Record<string, number>;
  byOccasion: Record<string, number>;
  bySeason: Record<string, number>;
  mostWorn: ClothingItem[];
  leastWorn: ClothingItem[];
  neverWorn: number;
}

export interface AIDetectResponse {
  category?: string;
  categoryGroup?: CategoryGroup;
  color?: ClothingColor;
  style?: Style;
  occasion?: Occasion[];
  season?: Season[];
}
