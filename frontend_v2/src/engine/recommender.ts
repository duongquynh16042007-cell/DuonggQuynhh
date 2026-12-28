import {
  AlgoVersion,
  ColorGroup,
  Formality,
  Occasion,
  Outfit,
  OutfitBadgeType,
  OutfitContext,
  RainSuitability,
  ScoreParts,
  SelectionRecord,
  StyleTag,
  WardrobeItem,
  Warmth,
} from '../types/smartOutfit';

// ============================================================================
// Color & Formality Compatibility Matrices (Section 7.1 — v1.0 Baseline)
// ============================================================================
const COLOR_PAIR_SCORE: Record<ColorGroup, Record<ColorGroup, number>> = {
  black: { black: 0.78, white: 0.96, gray: 0.9, blue: 0.88, other: 0.86, unknown: 0.5 },
  white: { black: 0.96, white: 0.75, gray: 0.9, blue: 0.95, other: 0.92, unknown: 0.5 },
  gray: { black: 0.9, white: 0.9, gray: 0.72, blue: 0.88, other: 0.84, unknown: 0.5 },
  blue: { black: 0.88, white: 0.95, gray: 0.88, blue: 0.74, other: 0.8, unknown: 0.5 },
  other: { black: 0.86, white: 0.92, gray: 0.84, blue: 0.8, other: 0.68, unknown: 0.5 },
  unknown: { black: 0.5, white: 0.5, gray: 0.5, blue: 0.5, other: 0.5, unknown: 0.5 },
};

const STYLE_PAIR_SCORE: Record<Formality, Record<Formality, number>> = {
  casual: { casual: 0.96, smart_casual: 0.82, formal: 0.35, unknown: 0.5 },
  smart_casual: { casual: 0.82, smart_casual: 0.98, formal: 0.84, unknown: 0.5 },
  formal: { casual: 0.35, smart_casual: 0.84, formal: 0.98, unknown: 0.5 },
  unknown: { casual: 0.5, smart_casual: 0.5, formal: 0.5, unknown: 0.5 },
};

// ============================================================================
// Weather & Occasion Tables (Section 7.2 — v2.0 Soft Context Scoring)
// ============================================================================
function warmthFitForTemp(warmth: Warmth, tempC: number | null): number {
  if (tempC === null || Number.isNaN(tempC)) return 0.5;
  if (warmth === 'unknown') return 0.5;
  if (tempC < 20) {
    if (warmth === 'light') return 0.2;
    if (warmth === 'medium') return 0.6;
    return 1.0;
  }
  if (tempC < 28) {
    if (warmth === 'light') return 0.8;
    if (warmth === 'medium') return 1.0;
    return 0.4;
  }
  // >= 28°C
  if (warmth === 'light') return 1.0;
  if (warmth === 'medium') return 0.5;
  return 0.1;
}

function rainValue(suitability: RainSuitability): number {
  if (suitability === 'low') return 0.0;
  if (suitability === 'medium') return 0.5;
  if (suitability === 'high') return 1.0;
  return 0.5;
}

const OCCASION_FORMALITY_TABLE: Record<Exclude<Occasion, 'any'>, Record<Formality, number>> = {
  study: { casual: 0.8, smart_casual: 1.0, formal: 0.7, unknown: 0.5 },
  presentation: { casual: 0.3, smart_casual: 0.8, formal: 1.0, unknown: 0.5 },
  leisure: { casual: 1.0, smart_casual: 0.8, formal: 0.4, unknown: 0.5 },
};

// ============================================================================
// Helper: Weather Guidance Banner (from Google Doc 4 temp thresholds + rain)
// ============================================================================
export interface WeatherAdvisory {
  tierLabel: string;
  clothingTip: string;
  reminders: string[];
  scene: 'freezing' | 'cool' | 'sunny' | 'hot' | 'rainy';
  accentColor: string;
}

export function getWeatherAdvisory(
  tempC: number | null,
  rainProb: number | null
): WeatherAdvisory {
  const t = tempC ?? 25;
  const r = rainProb ?? 0.2;
  const reminders: string[] = [];

  if (r >= 0.45) {
    reminders.push('Mang ô hoặc áo mưa (dự báo mưa trong 3 giờ tới)');
    reminders.push('Hạn chế giày trắng / vải dễ thấm nước');
  }
  if (t > 28 && r < 0.5) {
    reminders.push('Mang áo chống nắng, mũ hoặc kính râm');
  }
  if (t < 16) {
    reminders.push('Ưu tiên áo len dày, áo khoác giữ nhiệt & khăn choàng');
  } else if (t < 22) {
    reminders.push('Nên mang thêm lớp áo dài mỏng hoặc cardigan nhẹ');
  }

  if (r >= 0.55) {
    return {
      tierLabel: 'Có mưa rào',
      clothingTip: 'Ưu tiên trang phục chống thấm nhẹ, màu tối sạch sẽ',
      reminders,
      scene: 'rainy',
      accentColor: '#2c5a6c',
    };
  }
  if (t < 16) {
    return {
      tierLabel: 'Rét đậm (<16°C)',
      clothingTip: 'Chất liệu len siêu ấm, áo khoác dày giữ nhiệt tốt',
      reminders,
      scene: 'freezing',
      accentColor: '#36556b',
    };
  }
  if (t <= 22) {
    return {
      tierLabel: 'Se lạnh (16–22°C)',
      clothingTip: 'Áo tay dài mỏng, sơ mi hoặc cardigan khoác ngoài',
      reminders,
      scene: 'cool',
      accentColor: '#183f36',
    };
  }
  if (t <= 32) {
    return {
      tierLabel: 'Mát mẻ / Nắng nhẹ (22–32°C)',
      clothingTip: 'Thun mỏng, polo thoáng khí hoặc sơ mi linen mát mẻ',
      reminders: reminders.length ? reminders : ['Thời tiết dễ chịu, linh hoạt phối nhiều phong cách'],
      scene: 'sunny',
      accentColor: '#ae5c35',
    };
  }
  return {
    tierLabel: 'Nắng nóng gắt (>32°C)',
    clothingTip: 'Ưu tiên vải cotton/linen siêu mỏng mát, màu sáng thoáng khí',
    reminders,
    scene: 'hot',
    accentColor: '#c25124',
  };
}

// ============================================================================
// Step 1: Hard Constraint Filter (Section 4.3 & 5.6)
// ============================================================================
export interface FilterResult {
  validItems: WardrobeItem[];
  excludedItems: Array<{ item: WardrobeItem; reasonCode: string; reasonLabel: string }>;
  tops: WardrobeItem[];
  bottoms: WardrobeItem[];
  footwear: WardrobeItem[];
}

export function filterItems(items: WardrobeItem[], userId: string): FilterResult {
  const validItems: WardrobeItem[] = [];
  const excludedItems: Array<{ item: WardrobeItem; reasonCode: string; reasonLabel: string }> = [];

  for (const item of items) {
    if (item.user_id !== userId) {
      excludedItems.push({
        item,
        reasonCode: 'NOT_OWNER',
        reasonLabel: 'Không thuộc quyền sở hữu của người dùng hiện tại',
      });
      continue;
    }
    if (!item.available) {
      excludedItems.push({
        item,
        reasonCode: 'UNAVAILABLE_LAUNDRY',
        reasonLabel: 'Đang giặt / không sẵn sàng mặc',
      });
      continue;
    }
    validItems.push(item);
  }

  return {
    validItems,
    excludedItems,
    tops: validItems.filter((i) => i.category === 'top'),
    bottoms: validItems.filter((i) => i.category === 'bottom'),
    footwear: validItems.filter((i) => i.category === 'footwear'),
  };
}

// ============================================================================
// Step 2: Preference Counter for v3.0 (Section 7.4)
// ============================================================================
function buildPreferenceCounts(
  history: SelectionRecord[],
  itemsById: Map<string, WardrobeItem>
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const rec of history) {
    if (!rec.completed) continue;
    for (const id of rec.item_ids) {
      const item = itemsById.get(id);
      if (!item) continue;
      if (item.color_group !== 'unknown') {
        const k1 = `${item.category}|color|${item.color_group}`;
        counts.set(k1, (counts.get(k1) ?? 0) + 1);
      }
      if (item.formality !== 'unknown') {
        const k2 = `${item.category}|formality|${item.formality}`;
        counts.set(k2, (counts.get(k2) ?? 0) + 1);
      }
    }
  }
  return counts;
}

function computePreferenceScore(
  items: [WardrobeItem, WardrobeItem, WardrobeItem],
  counts: Map<string, number>
): number {
  let total = 0;
  for (const item of items) {
    const cColor =
      item.color_group === 'unknown'
        ? 0
        : counts.get(`${item.category}|color|${item.color_group}`) ?? 0;
    const cForm =
      item.formality === 'unknown'
        ? 0
        : counts.get(`${item.category}|formality|${item.formality}`) ?? 0;
    total += cColor > 0 ? cColor / (cColor + 2) : 0;
    total += cForm > 0 ? cForm / (cForm + 2) : 0;
  }
  return total / 6;
}

function computeRotationPenalty(
  items: [WardrobeItem, WardrobeItem, WardrobeItem],
  referenceTimeIso: string
): number {
  const refMs = new Date(referenceTimeIso).getTime();
  let sum = 0;
  for (const item of items) {
    if (!item.last_worn_at) continue;
    const wornMs = new Date(item.last_worn_at).getTime();
    if (Number.isNaN(wornMs)) continue;
    const daysSince = Math.max(0, (refMs - wornMs) / 86400000);
    const penalty = Math.max(0, 1 - daysSince / 3);
    sum += penalty;
  }
  return sum / 3;
}

// ============================================================================
// Chat Remix Bonus (TH2 — Soft Boost from User Note without breaking hard rules)
// ============================================================================
function computeChatBonus(
  items: [WardrobeItem, WardrobeItem, WardrobeItem],
  note?: string
): { bonus: number; matchedReason?: string } {
  if (!note || !note.trim()) return { bonus: 0 };
  const q = note.toLowerCase();
  let bonus = 0;
  const matched: string[] = [];

  const allText = items
    .map((i) => `${i.name} ${i.style_name} ${i.color_group} ${i.formality}`)
    .join(' ')
    .toLowerCase();

  if (q.includes('sáng') || q.includes('trắng') || q.includes('tươi')) {
    if (items.some((i) => i.color_group === 'white' || i.color_group === 'other')) {
      bonus += 0.14;
      matched.push('ưu tiên gam màu sáng theo ghi chú');
    }
  }
  if (q.includes('tối') || q.includes('đen') || q.includes('ngầu')) {
    if (items.some((i) => i.color_group === 'black' || i.color_group === 'gray')) {
      bonus += 0.14;
      matched.push('ưu tiên tone màu trầm theo ghi chú');
    }
  }
  if (q.includes('thể thao') || q.includes('sneaker') || q.includes('năng động')) {
    if (items[2].visual_type === 'sneakers' || items.some((i) => i.formality === 'casual')) {
      bonus += 0.16;
      matched.push('đổi sang hướng sneaker/năng động');
    }
  }
  if (q.includes('lịch sự') || q.includes('trang trọng') || q.includes('blazer') || q.includes('sơ mi')) {
    if (items.some((i) => i.formality === 'formal' || i.visual_type === 'blazer' || i.visual_type === 'oxford_shirt')) {
      bonus += 0.16;
      matched.push('tăng độ lịch sự & trang trọng');
    }
  }
  if (q.includes('không sơ mi') || q.includes('tránh sơ mi')) {
    if (!allText.includes('sơ mi')) {
      bonus += 0.14;
      matched.push('đã loại trừ áo sơ mi theo yêu cầu');
    } else {
      bonus -= 0.18;
    }
  }
  if (q.includes('ấm') || q.includes('len') || q.includes('lạnh')) {
    if (items[0].warmth === 'warm') {
      bonus += 0.15;
      matched.push('ưu tiên lớp áo giữ ấm');
    }
  }
  if (q.includes('mát') || q.includes('nhẹ') || q.includes('thun') || q.includes('polo')) {
    if (items[0].warmth === 'light' || allText.includes('polo') || allText.includes('thun')) {
      bonus += 0.14;
      matched.push('ưu tiên áo mỏng nhẹ thoáng khí');
    }
  }

  return {
    bonus,
    matchedReason: matched.length ? `Theo yêu cầu của bạn: ${matched.join(', ')}` : undefined,
  };
}

// ============================================================================
// Step 3: Score Single Outfit across v1.0 / v2.0 / v3.0
// ============================================================================
export function scoreSingleOutfit(
  top: WardrobeItem,
  bottom: WardrobeItem,
  footwear: WardrobeItem,
  context: OutfitContext,
  version: AlgoVersion,
  prefCounts: Map<string, number>,
  hasHistory: boolean
): Outfit {
  const tuple: [WardrobeItem, WardrobeItem, WardrobeItem] = [top, bottom, footwear];

  // v1.0: ColorScore & StyleScore (avg of 3 pairs)
  const colorScore =
    (COLOR_PAIR_SCORE[top.color_group][bottom.color_group] +
      COLOR_PAIR_SCORE[top.color_group][footwear.color_group] +
      COLOR_PAIR_SCORE[bottom.color_group][footwear.color_group]) /
    3;

  const styleScore =
    (STYLE_PAIR_SCORE[top.formality][bottom.formality] +
      STYLE_PAIR_SCORE[top.formality][footwear.formality] +
      STYLE_PAIR_SCORE[bottom.formality][footwear.formality]) /
    3;

  const s1 = 0.6 * colorScore + 0.4 * styleScore;

  // v2.0: WeatherFit & OccasionFit
  const temperatureFit =
    (warmthFitForTemp(top.warmth, context.temperature_c) +
      warmthFitForTemp(bottom.warmth, context.temperature_c)) /
    2;

  let rainFit = 0.5;
  if (context.rain_probability !== null && !Number.isNaN(context.rain_probability)) {
    const p = Math.min(1, Math.max(0, context.rain_probability));
    const avgR =
      (rainValue(top.rain_suitability) +
        rainValue(bottom.rain_suitability) +
        rainValue(footwear.rain_suitability)) /
      3;
    rainFit = (1 - p) * 0.5 + p * avgR;
  }

  const weatherFit = 0.7 * temperatureFit + 0.3 * rainFit;

  const occasionFit = context.occasion === 'any' ? .5 :
    (OCCASION_FORMALITY_TABLE[context.occasion][top.formality] +
      OCCASION_FORMALITY_TABLE[context.occasion][bottom.formality] +
      OCCASION_FORMALITY_TABLE[context.occasion][footwear.formality]) /
    3;

  // Soft style tag alignment bonus (small tie-enhancer for Google Doc style selector)
  const styleTagMatches = tuple.filter((i) =>
    i.style_tags.includes(context.style_preference)
  ).length;
  const styleTagNudge = version === 'v1.0' ? 0 : (styleTagMatches / 3) * 0.04;

  // Only rank by context signals that are actually available.
  const wWeather = context.temperature_c === null && context.rain_probability === null ? 0 : .3;
  const wOccasion = context.occasion === 'any' ? 0 : .3;
  const s2 = (wWeather * weatherFit + wOccasion * occasionFit + .4 * s1) / (.4 + wWeather + wOccasion) + styleTagNudge;

  // v3.0: PreferenceScore & RotationPenalty
  const preferenceScore = hasHistory ? computePreferenceScore(tuple, prefCounts) : 0;
  const rotationPenalty = computeRotationPenalty(tuple, context.reference_time);
  const s3 = hasHistory
    ? 0.75 * s2 + 0.25 * preferenceScore - 0.2 * rotationPenalty
    : s2 - 0.2 * rotationPenalty;

  const { bonus: chatBonus, matchedReason } = computeChatBonus(tuple, context.chat_note);

  let finalScore = s1;
  if (version === 'v2.0') finalScore = s2;
  if (version === 'v3.0') finalScore = s3;
  finalScore += chatBonus;

  const scoreParts: ScoreParts = {
    color_score: round4(colorScore),
    style_score: round4(styleScore),
    s1: round4(s1),
    temperature_fit: round4(temperatureFit),
    rain_fit: round4(rainFit),
    weather_fit: round4(weatherFit),
    occasion_fit: round4(occasionFit),
    s2: round4(s2),
    preference_score: round4(preferenceScore),
    rotation_penalty: round4(rotationPenalty),
    s3: round4(s3),
    chat_bonus: round4(chatBonus),
    used_cold_start: !hasHistory,
  };

  // Transparent explanations directly computed from score_parts (Section 5.5)
  const reasons: string[] = [];
  if (colorScore >= 0.88) {
    reasons.push('Màu áo, quần và giày hài hòa');
  } else {
    reasons.push('Các màu dễ phối cùng nhau');
  }

  if (version !== 'v1.0') {
    if (occasionFit >= 0.85) {
      reasons.push(`Rất phù hợp sự kiện ${OCCASION_LABEL[context.occasion]} (${Math.round(occasionFit * 100)}%)`);
    } else if (occasionFit >= 0.65) {
      reasons.push(`Đáp ứng tốt mức độ lịch sự cho ${OCCASION_LABEL[context.occasion]}`);
    }
    if (context.temperature_c !== null && weatherFit >= 0.75) {
      reasons.push(
        `Hợp thời tiết ${context.temperature_c}°C` +
          ((context.rain_probability ?? 0) >= 0.5 ? ' & khả năng có mưa' : '')
      );
    }
  } else {
    if (styleScore > .75) reasons.push('Các món có cùng phong cách');
  }

  if (version === 'v3.0') {
    if (hasHistory && preferenceScore >= 0.28) {
      reasons.push('Gần với phong cách bạn thường chọn');
    }
    if (rotationPenalty > 0.01) {
      reasons.push('Có món bạn vừa mặc gần đây');
    } else {
      reasons.push('Các món đều mới luân phiên, không bị trùng lặp gần đây');
    }
  }

  if (matchedReason) {
    reasons.unshift(matchedReason);
  }

  // Badge classification from Google Doc ("thói quen / phù hợp / xu hướng")
  let badge: OutfitBadgeType = 'context';
  if (version === 'v3.0' && hasHistory && preferenceScore >= 0.3) {
    badge = 'habit';
  } else if (styleTagMatches >= 2 && colorScore >= 0.9) {
    badge = 'trending';
  }

  return {
    outfit_id: `${top.item_id}|${bottom.item_id}|${footwear.item_id}`,
    item_ids: [top.item_id, bottom.item_id, footwear.item_id],
    items: { top, bottom, footwear },
    score: round4(finalScore),
    version,
    score_parts: scoreParts,
    reasons: reasons.slice(0, 3),
    badge,
  };
}

// ============================================================================
// Step 4: Main Pipeline `recommend()` (Section 5.6)
// ============================================================================
export interface RecommendOutput {
  outfits: Outfit[];
  totalValidOutfits: number;
  remainingCount: number;
  emptyReason: string | null;
  missingCategories: Array<'top' | 'bottom' | 'footwear'>;
  lowOccasionWarning: boolean;
  excludedLaundryCount: number;
  engineLatencyMs: number;
}

export function recommendOutfits(
  allItems: WardrobeItem[],
  context: OutfitContext,
  history: SelectionRecord[],
  version: AlgoVersion,
  excludedOutfitIds: Set<string>,
  limit = 3
): RecommendOutput {
  const t0 = performance.now();
  const filtered = filterItems(allItems, context.user_id);

  const missing: Array<'top' | 'bottom' | 'footwear'> = [];
  if (filtered.tops.length === 0) missing.push('top');
  if (filtered.bottoms.length === 0) missing.push('bottom');
  if (filtered.footwear.length === 0) missing.push('footwear');

  if (missing.length > 0) {
    const names = missing.map((m) =>
      m === 'top' ? 'Áo' : m === 'bottom' ? 'Quần' : 'Giày'
    );
    return {
      outfits: [],
      totalValidOutfits: 0,
      remainingCount: 0,
      emptyReason: `Không thể ghép bộ hoàn chỉnh vì tủ đồ hiện đang thiếu món sẵn sàng thuộc nhóm: ${names.join(', ')} (có ${filtered.excludedItems.length} món đang giặt nên hệ thống không tự ý đưa vào).`,
      missingCategories: missing,
      lowOccasionWarning: true,
      excludedLaundryCount: filtered.excludedItems.length,
      engineLatencyMs: round4(performance.now() - t0),
    };
  }

  const itemsById = new Map<string, WardrobeItem>();
  for (const i of allItems) itemsById.set(i.item_id, i);

  const prefCounts = buildPreferenceCounts(history, itemsById);
  const hasHistory = prefCounts.size > 0;

  // Build all valid (top, bottom, footwear) combinations
  const allScored: Outfit[] = [];
  for (const top of filtered.tops) {
    for (const bottom of filtered.bottoms) {
      for (const footwear of filtered.footwear) {
        allScored.push(
          scoreSingleOutfit(top, bottom, footwear, context, version, prefCounts, hasHistory)
        );
      }
    }
  }

  // Sort by score DESC, tie-break by outfit_id ASC (Section 7.1)
  allScored.sort((a, b) => {
    if (Math.abs(b.score - a.score) > 1e-9) return b.score - a.score;
    return a.outfit_id.localeCompare(b.outfit_id);
  });

  const unseen = allScored.filter((o) => !excludedOutfitIds.has(o.outfit_id));
  const picked = unseen.slice(0, limit);
  const remainingCount = Math.max(0, unseen.length - picked.length);

  // Check TH1: if presentation requires formal/smart_casual and top pick still has low occasion_fit
  const lowOccasionWarning =
    picked.length > 0 &&
    context.occasion === 'presentation' &&
    picked[0].score_parts.occasion_fit < 0.62;

  return {
    outfits: picked,
    totalValidOutfits: allScored.length,
    remainingCount,
    emptyReason:
      picked.length === 0
        ? 'Bạn đã xem hết tất cả tổ hợp khả dụng trong tủ đồ cho ngữ cảnh này.'
        : null,
    missingCategories: [],
    lowOccasionWarning,
    excludedLaundryCount: filtered.excludedItems.length,
    engineLatencyMs: round4(performance.now() - t0),
  };
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

export const OCCASION_LABEL: Record<Occasion, string> = {
  any: 'Hằng ngày',
  study: 'Đi học',
  presentation: 'Thuyết trình / Họp',
  leisure: 'Đi chơi',
};

export const STYLE_LABEL: Record<StyleTag, string> = {
  trang_trong: 'Trang trọng',
  duong_pho: 'Đường phố',
  the_thao: 'Thể thao',
  cong_so: 'Công sở',
  hoc_duong: 'Học đường',
  toi_gian: 'Tối giản',
};

export const FORMALITY_LABEL: Record<Formality, string> = {
  casual: 'Thoải mái',
  smart_casual: 'Thanh lịch',
  formal: 'Trang trọng',
  unknown: 'Chưa rõ',
};

export const WARMTH_LABEL: Record<Warmth, string> = {
  light: 'Mỏng mát',
  medium: 'Vừa phải',
  warm: 'Giữ ấm tốt',
  unknown: 'Chưa rõ',
};

export const RAIN_LABEL: Record<RainSuitability, string> = {
  low: 'Tránh mưa',
  medium: 'Chống mưa nhẹ',
  high: 'Đi mưa tốt',
  unknown: 'Chưa rõ',
};

export const COLOR_LABEL: Record<ColorGroup, string> = {
  black: 'Đen',
  white: 'Trắng',
  gray: 'Xám',
  blue: 'Xanh dương / Navy',
  other: 'Be / Đất / Khác',
  unknown: 'Chưa rõ',
};
