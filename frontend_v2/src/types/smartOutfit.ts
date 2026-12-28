export type Category = 'top' | 'bottom' | 'footwear';

export type ColorGroup = 'black' | 'white' | 'gray' | 'blue' | 'other' | 'unknown';

export type Formality = 'casual' | 'smart_casual' | 'formal' | 'unknown';

export type Warmth = 'light' | 'medium' | 'warm' | 'unknown';

export type RainSuitability = 'low' | 'medium' | 'high' | 'unknown';

export type Occasion = 'any' | 'study' | 'presentation' | 'leisure';

export type StyleTag =
  | 'trang_trong'
  | 'duong_pho'
  | 'the_thao'
  | 'cong_so'
  | 'hoc_duong'
  | 'toi_gian';

export type Gender = 'male' | 'female';

export type AlgoVersion = 'v1.0' | 'v2.0' | 'v3.0';

export type GarmentVisualType =
  | 'oxford_shirt'
  | 'polo'
  | 'blazer'
  | 'sweater'
  | 'tshirt'
  | 'linen_shirt'
  | 'cardigan'
  | 'trousers'
  | 'jeans'
  | 'chinos'
  | 'wide_pants'
  | 'sneakers'
  | 'loafers'
  | 'derby_boots';

export interface WardrobeItem {
  item_id: string;
  user_id: string;
  name: string;
  category: Category;
  style_name: string; // e.g., "Sơ mi Oxford", "Polo", "Quần Jean", "Loafer"
  visual_type: GarmentVisualType;
  swatch_hex: string;
  accent_hex?: string;
  image_url?: string; // Custom uploaded photo or Fashion Product Images Dataset photo
  dataset_id?: string; // Kaggle Fashion Product Images Dataset ID
  color_group: ColorGroup;
  formality: Formality;
  warmth: Warmth;
  rain_suitability: RainSuitability;
  size?: string;
  style_tags: StyleTag[];
  available: boolean;
  last_worn_at: string | null; // ISO datetime string or null
  created_at: string;
}

export interface OutfitContext {
  user_id: string;
  occasion: Occasion;
  style_preference: StyleTag;
  gender: Gender;
  temperature_c: number | null;
  rain_probability: number | null; // 0 to 1
  weather_source: 'manual' | 'api' | 'unavailable';
  observed_at: string;
  reference_time: string;
  chat_note?: string;
}

export interface ScoreParts {
  color_score: number;
  style_score: number;
  s1: number;
  temperature_fit: number;
  rain_fit: number;
  weather_fit: number;
  occasion_fit: number;
  s2: number;
  preference_score: number;
  rotation_penalty: number;
  s3: number;
  chat_bonus: number;
  used_cold_start: boolean;
}

export type OutfitBadgeType = 'habit' | 'context' | 'trending';

export interface Outfit {
  outfit_id: string; // "top_id|bottom_id|footwear_id"
  item_ids: [string, string, string];
  items: {
    top: WardrobeItem;
    bottom: WardrobeItem;
    footwear: WardrobeItem;
  };
  score: number;
  version: AlgoVersion;
  score_parts: ScoreParts;
  reasons: string[];
  badge: OutfitBadgeType;
}

export interface BodyMeasurements {
  height_cm: number;
  weight_kg: number;
  bust_cm: number;
  waist_cm: number;
  hip_cm: number;
  bicep_cm?: number;
  calf_cm?: number;
  body_ratio?: string; // e.g. "Cân đối (1:1.05)"
}

export interface UserAccount {
  username: string;
  email: string;
  display_name: string;
  participant_id: string; // e.g. "P01"
  gender: Gender;
  measurements: BodyMeasurements;
  favorite_styles: StyleTag[];
  onboarded: boolean;
  created_at: string;
}

export type ResearchEventType =
  | 'session_started'
  | 'recommendations_served'
  | 'refresh_requested'
  | 'outfit_selected'
  | 'session_abandoned'
  | 'session_timeout'
  | 'session_error'
  | 'feedback_submitted'
  | 'wear_confirmed';

export type ResearchPhase =
  | 'development'
  | 'practice'
  | 'history_collection'
  | 'pilot'
  | 'main';

export interface ResearchEvent {
  event_id: string;
  session_id: string;
  participant_id: string;
  event_type: ResearchEventType;
  event_index: number;
  occurred_at: string;
  elapsed_ms: number;
  phase: ResearchPhase;
  payload: Record<string, unknown>;
}

export interface SelectionRecord {
  session_id: string;
  style_preference?: StyleTag;
  outfit_id: string;
  item_ids: [string, string, string];
  version: AlgoVersion;
  occasion: Occasion;
  decision_time_ms: number;
  refresh_count: number;
  completed: boolean;
  suitability?: number; // 1-5
  satisfaction?: number; // 1-5
  wear_confirmed: boolean;
  created_at: string;
  is_demo_seed?: boolean;
}

export interface AffiliateProduct {
  id: string;
  name: string;
  brand: string;
  platform: 'Shopee' | 'TikTok Shop' | 'Lazada';
  price_vnd: number;
  original_price_vnd?: number;
  rating: number;
  sold_label: string;
  category: Category | 'accessory';
  visual_type?: GarmentVisualType;
  image_url?: string;
  dataset_id?: string;
  swatch_hex: string;
  accent_hex?: string;
  style_tags: StyleTag[];
  gender: Gender | 'unisex';
  gap_reason: string;
  extra_outfits_unlocked: number;
  affiliate_url: string;
  badge: string;
}

export type AppPage =
  | 'landing'
  | 'login'
  | 'register'
  | 'onboarding'
  | 'home'
  | 'wardrobe'
  | 'studio'
  | 'shopping'
  | 'research'
  | 'profile';
