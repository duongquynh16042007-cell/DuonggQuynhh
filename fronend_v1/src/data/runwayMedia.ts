import { Outfit, WardrobeItem } from '../types/smartOutfit';
import { RunwayLook } from '../components/RunwayLookbookStage';
import { RailGarmentItem } from '../components/WardrobeRailStage';
import { OrbitShoeItem } from '../components/OrbitShowcase';
import { FORMALITY_LABEL, OCCASION_LABEL, WARMTH_LABEL } from '../engine/recommender';

export const RUNWAY_MODEL_IMAGES = [
  './runway/models/look-1.png',
  './runway/models/look-2.png',
  './runway/models/look-3.png',
  './runway/models/look-4.png',
  './runway/models/look-5.png',
  './runway/models/look-6.png',
];

// Mỗi bộ Look trên Sàn diễn đều hiển thị 3 ảnh đồ thật tách riêng không người mẫu!
export const LANDING_RUNWAY_LOOKS: RunwayLook[] = [
  {
    id: 'look-city',
    indexLabel: '01',
    title: 'Studio Grey · Đi học',
    occasionTag: 'Đi học · Giảng đường',
    weatherTag: '18°C · Se lạnh',
    scoreLabel: 'S3 = 0.91',
    decisionTimeLabel: 'Chốt nhanh trong 11.2 giây · v3.0',
    versionLabel: 'v3.0 Cá nhân hóa',
    modelImage: './runway/models/look-1.png',
    summaryNote:
      'Phối tông xám – xanh navy – sneaker trắng xám: áo hoodie xám tro ấm áp, quần xanh navy dáng suông và sneaker tối giản (Kaggle #38577, #54518).',
    pieces: [
      {
        id: 'p1-1',
        slotLabel: '01 · Hoodie · Studio',
        name: 'Áo Hoodie Xám Tro Nỉ Ấm',
        subtitle: 'Giữ ấm tốt · Học đường · Tối giản',
        image: './runway/rail/hoodie-front.webp',
        swatchHex: '#8C9296',
        pinX: 48,
        pinY: 32,
      },
      {
        id: 'p1-2',
        slotLabel: '02 · Quần Suông · Kaggle #38577',
        name: 'Quần Xanh Navy Dáng Suông',
        subtitle: 'Độ bền cao · Đi mưa tốt',
        image: './fashion-dataset/isolated/pants_navy_straight.jpg',
        visualType: 'jeans',
        swatchHex: '#293142',
        pinX: 50,
        pinY: 62,
      },
      {
        id: 'p1-3',
        slotLabel: '03 · Sneaker · Kaggle #54518',
        name: 'Giày Sneaker Da Trắng Tối Giản',
        subtitle: 'F-Sports · Phối sọc xám dễ đi cả ngày',
        image: './fashion-dataset/shoe_white_sneaker.jpg',
        swatchHex: '#F6F5F0',
        pinX: 56,
        pinY: 93,
      },
    ],
  },
  {
    id: 'look-campus',
    indexLabel: '02',
    title: 'Minimal White · Mát mẻ',
    occasionTag: 'Đi học · Năng động',
    weatherTag: '26°C · Nắng nhẹ',
    scoreLabel: 'S2 = 0.88',
    decisionTimeLabel: 'Chốt nhanh trong 13.4 giây · v2.0',
    versionLabel: 'v2.0 Ngữ cảnh mềm',
    modelImage: './runway/models/look-2.png',
    summaryNote:
      'Tối ưu độ thoáng mát cho ngày 26°C với áo sáng màu Oxford, quần xám khói thanh lịch và sneaker trắng phối đế đen sạch mắt (Kaggle #12357, #7507, #54518).',
    pieces: [
      {
        id: 'p2-1',
        slotLabel: '01 · Sơ Mi · Kaggle #12357',
        name: 'Áo Sơ Mi Oxford Trắng Xanh Nhạt',
        subtitle: 'Reid & Taylor · Mỏng mát · Dễ phối',
        image: './fashion-dataset/isolated/shirt_white_oxford.jpg',
        swatchHex: '#EEF3FA',
        pinX: 50,
        pinY: 32,
      },
      {
        id: 'p2-2',
        slotLabel: '02 · Quần Xám · Kaggle #7507',
        name: 'Quần Ống Đứng Xám Khói Thanh Lịch',
        subtitle: 'Phong cách Học đường / Tối giản',
        image: './fashion-dataset/isolated/pants_slate_grey.jpg',
        visualType: 'chinos',
        swatchHex: '#4E5161',
        pinX: 49,
        pinY: 64,
      },
      {
        id: 'p2-3',
        slotLabel: '03 · Sneaker · Kaggle #54518',
        name: 'Giày Sneaker Da Trắng Tối Giản',
        subtitle: 'F-Sports · Đế đen · Nhẹ chân',
        image: './fashion-dataset/shoe_white_sneaker.jpg',
        swatchHex: '#F6F5F0',
        pinX: 50,
        pinY: 94,
      },
    ],
  },
  {
    id: 'look-gallery',
    indexLabel: '03',
    title: 'Forest Atelier · Se lạnh',
    occasionTag: 'Đi học · Cuối tuần',
    weatherTag: '18°C · Se lạnh',
    scoreLabel: 'S3 = 0.94',
    decisionTimeLabel: 'Chốt nhanh trong 9.8 giây · v3.0',
    versionLabel: 'v3.0 Thói quen + Luân phiên',
    modelImage: './runway/models/look-3.png',
    summaryNote:
      'Gợi ý tông trầm ấm ngày se lạnh: áo hoodie rêu đậm Atelier phối quần ống suông xám than và giày da nâu đậm chống nước (Kaggle #30604, #4183).',
    pieces: [
      {
        id: 'p3-1',
        slotLabel: '01 · Hoodie · Studio',
        name: 'Áo Hoodie Rêu Đậm Atelier',
        subtitle: 'Nỉ dày giữ ấm tốt · Học đường · Đường phố',
        image: './runway/rail/sweatshirt-plus-front.webp',
        swatchHex: '#1E4339',
        pinX: 50,
        pinY: 32,
      },
      {
        id: 'p3-2',
        slotLabel: '02 · Quần Suông · Kaggle #30604',
        name: 'Quần Ống Suông Xám Than',
        subtitle: 'Wide-Leg · Trầm ấm · Tôn phom rộng',
        image: './fashion-dataset/isolated/pants_charcoal_wide.jpg',
        visualType: 'wide_pants',
        swatchHex: '#383C40',
        pinX: 48,
        pinY: 64,
      },
      {
        id: 'p3-3',
        slotLabel: '03 · Giày Da · Kaggle #4183',
        name: 'Giày Da Nâu Đậm Chống Nước',
        subtitle: 'Rockport · Êm chân · Chống ẩm tốt',
        image: './fashion-dataset/shoe_brown_derby.jpg',
        swatchHex: '#4F372D',
        pinX: 52,
        pinY: 94,
      },
    ],
  },
  {
    id: 'look-street',
    indexLabel: '04',
    title: 'Street Minimal · Cuối tuần',
    occasionTag: 'Đi chơi · Cà phê',
    weatherTag: '28°C · Nắng nhẹ',
    scoreLabel: 'S3 = 0.89',
    decisionTimeLabel: 'Chốt nhanh trong 10.5 giây · v3.0',
    versionLabel: 'v3.0 Xu hướng',
    modelImage: './runway/models/look-4.png',
    summaryNote:
      'Tương phản Áo thun đen boxy – Quần xanh navy – Sneaker trắng kinh điển, thoáng mát và gọn gàng cho buổi dạo phố 28°C (Kaggle #38577, #54518).',
    pieces: [
      {
        id: 'p4-1',
        slotLabel: '01 · Áo Thun · Studio',
        name: 'Áo Thun Boxy Đen Tuyền',
        subtitle: 'Heavyweight · Gọn gàng · Thoáng khí',
        image: './runway/rail/tshirt-front.webp',
        swatchHex: '#222526',
        pinX: 50,
        pinY: 32,
      },
      {
        id: 'p4-2',
        slotLabel: '02 · Quần Suông · Kaggle #38577',
        name: 'Quần Xanh Navy Dáng Suông',
        subtitle: 'Tông xanh dễ phối · Thoải mái vận động',
        image: './fashion-dataset/isolated/pants_navy_straight.jpg',
        visualType: 'jeans',
        swatchHex: '#293142',
        pinX: 50,
        pinY: 64,
      },
      {
        id: 'p4-3',
        slotLabel: '03 · Sneaker · Kaggle #54518',
        name: 'Giày Sneaker Da Trắng Tối Giản',
        subtitle: 'F-Sports · Sáng mắt · Hợp đường phố',
        image: './fashion-dataset/shoe_white_sneaker.jpg',
        swatchHex: '#F6F5F0',
        pinX: 50,
        pinY: 94,
      },
    ],
  },
  {
    id: 'look-autumn',
    indexLabel: '05',
    title: 'Espresso Smart · Thuyết trình',
    occasionTag: 'Thuyết trình · Trời mưa',
    weatherTag: '18°C · Mưa 70%',
    scoreLabel: 'S2 = 0.90',
    decisionTimeLabel: 'Chốt nhanh trong 11.8 giây · v2.0',
    versionLabel: 'v2.0 Ngữ cảnh mưa',
    modelImage: './runway/models/look-5.png',
    summaryNote:
      'Tông trầm sang trọng chống bẩn ngày mưa: sơ mi đỏ mận kẻ mảnh kết hợp quần ống suông xám than và giày Tây Derby da đen bóng (Kaggle #12369, #30604, #59435).',
    pieces: [
      {
        id: 'p5-1',
        slotLabel: '01 · Sơ Mi · Kaggle #12369',
        name: 'Áo Sơ Mi Đỏ Mận Kẻ Mảnh',
        subtitle: 'Reid & Taylor · Tông trầm ấm · Smart Casual',
        image: './fashion-dataset/isolated/shirt_plum_formal.jpg',
        swatchHex: '#593848',
        pinX: 50,
        pinY: 32,
      },
      {
        id: 'p5-2',
        slotLabel: '02 · Quần Suông · Kaggle #30604',
        name: 'Quần Ống Suông Xám Than',
        subtitle: 'Wide-Leg · Bền màu · Ít bám bẩn ngày mưa',
        image: './fashion-dataset/isolated/pants_charcoal_wide.jpg',
        visualType: 'wide_pants',
        swatchHex: '#383C40',
        pinX: 50,
        pinY: 64,
      },
      {
        id: 'p5-3',
        slotLabel: '03 · Giày Derby · Kaggle #59435',
        name: 'Giày Tây Derby Da Đen Bóng',
        subtitle: 'Arrow · Trang trọng · Dễ vệ sinh',
        image: './fashion-dataset/shoe_black_loafer.jpg',
        swatchHex: '#221E1D',
        pinX: 52,
        pinY: 94,
      },
    ],
  },
  {
    id: 'look-formal',
    indexLabel: '06',
    title: 'Clean Campus · Giảng đường',
    occasionTag: 'Đi học · Se lạnh',
    weatherTag: '17°C · Se lạnh',
    scoreLabel: 'S3 = 0.93',
    decisionTimeLabel: 'Chốt nhanh trong 8.9 giây · v3.0',
    versionLabel: 'v3.0 Tối ưu thói quen',
    modelImage: './runway/models/look-6.png',
    summaryNote:
      'Sweatshirt be kem sáng cổ tròn phối quần xanh navy dáng suông và sneaker trắng phối xám đen cho ngày se lạnh trên giảng đường (Kaggle #38577, #54518).',
    pieces: [
      {
        id: 'p6-1',
        slotLabel: '01 · Sweatshirt · Studio',
        name: 'Áo Sweatshirt Be Kem Cổ Tròn',
        subtitle: 'Nỉ sáng màu · Giữ ấm tốt · Thanh lịch',
        image: './runway/rail/sweatshirt-front.webp',
        swatchHex: '#D6C8B4',
        pinX: 50,
        pinY: 32,
      },
      {
        id: 'p6-2',
        slotLabel: '02 · Quần Navy · Kaggle #38577',
        name: 'Quần Xanh Navy Dáng Suông',
        subtitle: 'Thoải mái · Dễ vận động cả ngày',
        image: './fashion-dataset/isolated/pants_navy_straight.jpg',
        visualType: 'jeans',
        swatchHex: '#293142',
        pinX: 50,
        pinY: 64,
      },
      {
        id: 'p6-3',
        slotLabel: '03 · Sneaker · Kaggle #54518',
        name: 'Giày Sneaker Da Trắng Tối Giản',
        subtitle: 'F-Sports · Đế đen sạch sẽ · Nhẹ chân',
        image: './fashion-dataset/shoe_white_sneaker.jpg',
        swatchHex: '#F6F5F0',
        pinX: 52,
        pinY: 94,
      },
    ],
  },
];

// Real hanging pairs on the 3D Hand Rail Pro rod (multi-angle transparent hangers for smooth 90° rotation)
const RAIL_ASSET_PAIRS: Array<{ side: string; front: string }> = [
  { side: './runway/rail/blazer-side.webp', front: './runway/rail/blazer-front.webp' },
  { side: './runway/rail/sweatshirt-side.webp', front: './runway/rail/sweatshirt-front.webp' },
  { side: './runway/rail/tshirt-side.webp', front: './runway/rail/tshirt-front.webp' },
  { side: './runway/rail/hoodie-black-side.webp', front: './runway/rail/hoodie-black-front.webp' },
  { side: './runway/rail/sweatshirt-plus-side.webp', front: './runway/rail/sweatshirt-plus-front.webp' },
  { side: './runway/rail/hoodie-side.webp', front: './runway/rail/hoodie-front.webp' },
];

export function buildWardrobeRailItems(wardrobe: WardrobeItem[]): RailGarmentItem[] {
  const tops = wardrobe.filter((w) => w.category === 'top');
  const source = tops.length > 0 ? tops : wardrobe.slice(0, 6);

  return source.map((item, idx) => {
    let pair: { side: string; front: string } | undefined;

    // 1. Exact match against multi-angle studio rail pairs by the item's own image_url
    if (item.image_url) {
      pair = RAIL_ASSET_PAIRS.find((p) => p.front === item.image_url);
      // 2. Otherwise preserve the item's actual image (e.g. Oxford shirt, Kaggle, or uploaded photo)
      if (!pair) {
        pair = { side: item.image_url, front: item.image_url };
      }
    }

    // 3. Fallback only when an item has no image_url at all
    if (!pair) {
      if (item.visual_type === 'blazer') pair = RAIL_ASSET_PAIRS[0];
      else if (item.visual_type === 'oxford_shirt') {
        pair = {
          side: './fashion-dataset/isolated/shirt_white_oxford.jpg',
          front: './fashion-dataset/isolated/shirt_white_oxford.jpg',
        };
      } else if (item.visual_type === 'polo') {
        pair = {
          side: './fashion-dataset/isolated/polo_men_sky.jpg',
          front: './fashion-dataset/isolated/polo_men_sky.jpg',
        };
      } else if (item.visual_type === 'tshirt') pair = RAIL_ASSET_PAIRS[2];
      else if (item.visual_type === 'linen_shirt') pair = RAIL_ASSET_PAIRS[5];
      else if (item.visual_type === 'cardigan') pair = RAIL_ASSET_PAIRS[3];
      else if (item.visual_type === 'sweater') {
        const lower = `${item.name} ${item.style_name}`.toLowerCase();
        if (lower.includes('rêu') || lower.includes('xanh lá') || lower.includes('olive')) {
          pair = RAIL_ASSET_PAIRS[4];
        } else if (lower.includes('xám') || lower.includes('grey') || lower.includes('tro')) {
          pair = RAIL_ASSET_PAIRS[5];
        } else if (lower.includes('đen') || lower.includes('black')) {
          pair = RAIL_ASSET_PAIRS[3];
        } else {
          pair = RAIL_ASSET_PAIRS[1];
        }
      } else {
        pair = RAIL_ASSET_PAIRS[idx % RAIL_ASSET_PAIRS.length];
      }
    }

    return {
      id: item.item_id,
      name: item.name,
      subtitle: `${item.style_name} · ${FORMALITY_LABEL[item.formality]}`,
      categoryLabel: item.category === 'top' ? 'Áo' : item.category === 'bottom' ? 'Quần' : 'Giày',
      sideImage: pair.side,
      frontImage: pair.front,
      available: item.available,
      tagText: item.size || 'SẴN',
      metaText: `${WARMTH_LABEL[item.warmth]}${item.last_worn_at ? ' · Đã mặc gần đây' : ' · Mới luân phiên'}`,
    };
  });
}

type TopSilhouetteKind = 'hoodie' | 'sweater' | 'shirt' | 'tee' | 'blazer' | 'polo';

function inferTopKind(item: WardrobeItem): TopSilhouetteKind {
  const txt = `${item.name} ${item.style_name}`.toLowerCase();
  if (item.visual_type === 'blazer' || txt.includes('blazer') || txt.includes('khoác')) {
    return 'blazer';
  }
  if (txt.includes('hoodie')) return 'hoodie';
  if (
    item.visual_type === 'sweater' ||
    item.visual_type === 'cardigan' ||
    txt.includes('sweatshirt') ||
    txt.includes('áo len') ||
    txt.includes('nỉ')
  ) {
    return 'sweater';
  }
  if (item.visual_type === 'polo' || txt.includes('polo')) return 'polo';
  if (item.visual_type === 'tshirt' || txt.includes('áo thun') || txt.includes('boxy')) {
    return 'tee';
  }
  return 'shirt';
}

interface RunwayModelProfile {
  image: string;
  topColors: string[];
  bottomColors: string[];
  topKinds: TopSilhouetteKind[];
  formalities: string[];
  warmths: string[];
  shoeTypes: string[];
  shoeColors: string[];
  colorHints?: string[];
}

const RUNWAY_MODEL_PROFILES: RunwayModelProfile[] = [
  {
    // Charcoal/dark-grey knit crewneck + blue jeans + grey/white sneakers
    image: './runway/models/look-1.png',
    topColors: ['gray', 'blue'],
    bottomColors: ['blue', 'gray'],
    topKinds: ['hoodie', 'sweater'],
    formalities: ['casual', 'smart_casual'],
    warmths: ['warm', 'medium'],
    shoeTypes: ['sneakers'],
    shoeColors: ['white', 'gray'],
    colorHints: ['xám', 'tro', 'grey', 'charcoal'],
  },
  {
    // Bright white short-sleeve top + washed blue/grey wide denim + light/black sneakers
    image: './runway/models/look-2.png',
    topColors: ['white'],
    bottomColors: ['gray', 'blue'],
    topKinds: ['shirt', 'tee'],
    formalities: ['formal', 'smart_casual', 'casual'],
    warmths: ['light'],
    shoeTypes: ['sneakers'],
    shoeColors: ['white', 'black'],
    colorHints: ['trắng', 'white', 'oxford'],
  },
  {
    // Olive green chunky ribbed sweater + brown tailored wide pants + brown leather derby/boots
    image: './runway/models/look-3.png',
    topColors: ['other'],
    bottomColors: ['other', 'gray', 'black'],
    topKinds: ['hoodie', 'sweater'],
    formalities: ['casual', 'smart_casual'],
    warmths: ['warm', 'medium'],
    shoeTypes: ['derby_boots'],
    shoeColors: ['other'],
    colorHints: ['rêu', 'xanh lá', 'olive', 'moss'],
  },
  {
    // Black boxy short-sleeve tee + wide light-blue denim + all-white sneakers
    image: './runway/models/look-4.png',
    topColors: ['black'],
    bottomColors: ['blue', 'black'],
    topKinds: ['tee', 'polo'],
    formalities: ['casual'],
    warmths: ['light'],
    shoeTypes: ['sneakers'],
    shoeColors: ['white'],
    colorHints: ['đen', 'black', 'boxy'],
  },
  {
    // Deep brown/espresso top + charcoal dark wide trousers + black leather derby/formal shoes
    image: './runway/models/look-5.png',
    topColors: ['blue', 'black', 'other'],
    bottomColors: ['black', 'gray'],
    topKinds: ['blazer', 'shirt'],
    formalities: ['formal', 'smart_casual'],
    warmths: ['medium', 'warm'],
    shoeTypes: ['loafers', 'derby_boots'],
    shoeColors: ['black'],
    colorHints: ['navy', 'blazer', 'mận', 'nâu', 'plum'],
  },
  {
    // Light grey/cream minimal crewneck sweatshirt + blue jeans + white/black-accent sneakers
    image: './runway/models/look-6.png',
    topColors: ['other', 'gray', 'white'],
    bottomColors: ['blue', 'gray'],
    topKinds: ['sweater', 'hoodie'],
    formalities: ['smart_casual', 'casual'],
    warmths: ['warm', 'medium'],
    shoeTypes: ['sneakers'],
    shoeColors: ['white'],
    colorHints: ['be kem', 'kem', 'cream', 'beige', 'sáng'],
  },
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

// Convert dynamically scored Top-3 Studio Outfits into Live Runway Looks!
// Always assigns a DISTINCT best-matched runway model to each look (never 3 identical clones!).
export function outfitsToRunwayLooks(
  outfits: Outfit[],
  occasion: 'study' | 'presentation' | 'leisure',
  tempC: number | null,
  blindMode: boolean,
  versionLabel: string
): RunwayLook[] {
  const usedModels = new Set<string>();

  return outfits.map((outfit, idx) => {
    if (usedModels.size >= RUNWAY_MODEL_PROFILES.length) {
      usedModels.clear();
    }

    const { top, bottom, footwear } = outfit.items;
    const topKind = inferTopKind(top);
    const topText = `${top.name} ${top.style_name}`.toLowerCase();
    const idSeed = hashString(outfit.outfit_id);

    let bestModel = RUNWAY_MODEL_IMAGES[idx % RUNWAY_MODEL_IMAGES.length];
    let bestScore = -1;

    for (let mIdx = 0; mIdx < RUNWAY_MODEL_PROFILES.length; mIdx++) {
      const profile = RUNWAY_MODEL_PROFILES[mIdx];
      if (usedModels.has(profile.image)) continue;

      let score = 0;
      if (profile.topColors.includes(top.color_group)) score += 3.5;
      if (profile.topKinds.includes(topKind)) score += 4;
      if (profile.colorHints?.some((hint) => topText.includes(hint))) score += 2.5;
      if (profile.bottomColors.includes(bottom.color_group)) score += 2;
      if (profile.shoeTypes.includes(footwear.visual_type)) score += 3;
      if (profile.shoeColors.includes(footwear.color_group)) score += 1.5;
      if (profile.formalities.includes(top.formality)) score += 1.2;
      if (profile.warmths.includes(top.warmth)) score += 1;
      // Deterministic tiny tie-breaker so different outfits with similar tops distribute cleanly
      score += ((idSeed + mIdx * 7) % 10) * 0.04;

      if (score > bestScore) {
        bestScore = score;
        bestModel = profile.image;
      }
    }

    usedModels.add(bestModel);

    const pct = Math.max(0, Math.min(100, Math.round(outfit.score * 100)));

    return {
      id: outfit.outfit_id,
      indexLabel: `0${idx + 1}`,
      title: `${top.style_name} × ${bottom.style_name}`,
      occasionTag: OCCASION_LABEL[occasion],
      weatherTag: `${tempC ?? 24}°C`,
      scoreLabel: blindMode ? `${pct}% phù hợp` : `Điểm ${outfit.score.toFixed(2)}`,
      decisionTimeLabel: `Tổ hợp xếp hạng #${idx + 1} trong tủ đồ hiện tại`,
      versionLabel,
      modelImage: bestModel,
      summaryNote: outfit.reasons.join(' · '),
      pieces: [
        {
          id: outfit.items.top.item_id,
          slotLabel: `01 · Áo${outfit.items.top.dataset_id ? ` · #${outfit.items.top.dataset_id}` : ''}`,
          name: outfit.items.top.name,
          subtitle: `${outfit.items.top.style_name} · ${WARMTH_LABEL[outfit.items.top.warmth]}`,
          image: outfit.items.top.image_url,
          visualType: outfit.items.top.visual_type,
          swatchHex: outfit.items.top.swatch_hex,
          pinX: 50,
          pinY: 36,
        },
        {
          id: outfit.items.bottom.item_id,
          slotLabel: `02 · Quần${outfit.items.bottom.dataset_id ? ` · #${outfit.items.bottom.dataset_id}` : ''}`,
          name: outfit.items.bottom.name,
          subtitle: `${outfit.items.bottom.style_name} · ${WARMTH_LABEL[outfit.items.bottom.warmth]}`,
          image: outfit.items.bottom.image_url,
          visualType: outfit.items.bottom.visual_type,
          swatchHex: outfit.items.bottom.swatch_hex,
          pinX: 51,
          pinY: 65,
        },
        {
          id: outfit.items.footwear.item_id,
          slotLabel: `03 · Giày${outfit.items.footwear.dataset_id ? ` · #${outfit.items.footwear.dataset_id}` : ''}`,
          name: outfit.items.footwear.name,
          subtitle: `${outfit.items.footwear.style_name}`,
          image: outfit.items.footwear.image_url,
          visualType: outfit.items.footwear.visual_type,
          swatchHex: outfit.items.footwear.swatch_hex,
          pinX: 52,
          pinY: 91,
        },
      ],
    };
  });
}

// 7 Real High-Res Studio Cutout Shoes for the 3D Orbit Wheel
export const ORBIT_SHOES: OrbitShoeItem[] = [
  {
    id: 'orb_01',
    name: 'Air Jordan 12 Retro',
    tag: 'ĐƯỜNG PHỐ · ĐỀ XUẤT AI',
    brand: 'Jordan Studio',
    priceVnd: 2490000,
    originalPriceVnd: 2950000,
    subtitle: 'Phối màu trung tính cực dễ ghép với Quần Suông, Blazer Navy và Áo Thun Boxy.',
    image: './runway/orbit/shoe-1.png',
    platform: 'Shopee',
    extraOutfits: 18,
    affiliateUrl: 'https://shopee.vn/search?keyword=air+jordan+12+retro',
    sizes: ['40', '41', '42', '43'],
  },
  {
    id: 'orb_02',
    name: 'Luka 5 Street Knit',
    tag: 'THỂ THAO · HỌC ĐƯỜNG',
    brand: 'Nike Orbit',
    priceVnd: 2150000,
    originalPriceVnd: 2590000,
    subtitle: 'Đế êm nâng đỡ di chuyển cả ngày trên giảng đường, chống trơn nhẹ khi trời ẩm.',
    image: './runway/orbit/shoe-2.png',
    platform: 'TikTok Shop',
    extraOutfits: 15,
    affiliateUrl: 'https://www.tiktok.com/shop',
    sizes: ['39', '40', '41', '42'],
  },
  {
    id: 'orb_03',
    name: 'Tatum 5 Orbit Edition',
    tag: 'XU HƯỚNG THỊNH HÀNH',
    brand: 'Jordan Orbit',
    priceVnd: 2690000,
    originalPriceVnd: 3100000,
    subtitle: 'Tạo điểm nhấn thị giác mạnh cho phong cách Streetwear & Tối giản hiện đại.',
    image: './runway/orbit/shoe-3.png',
    platform: 'Shopee',
    extraOutfits: 16,
    affiliateUrl: 'https://shopee.vn/search?keyword=tatum+sneaker',
    sizes: ['40', '41', '42', '43'],
  },
  {
    id: 'orb_04',
    name: 'Shadow Weather Runner',
    tag: 'CHỐNG MƯA 3 GIỜ TỚI',
    brand: 'Atelier Tech',
    priceVnd: 1390000,
    originalPriceVnd: 1750000,
    subtitle: 'Tông tối kháng nước bắn, giải pháp hoàn hảo thay thế giày trắng vào ngày mưa.',
    image: './runway/orbit/shoe-4.png',
    platform: 'Shopee',
    extraOutfits: 22,
    affiliateUrl: 'https://shopee.vn/search?keyword=giay+sneaker+den+chong+nuoc',
    sizes: ['39', '40', '41', '42'],
  },
  {
    id: 'orb_05',
    name: 'Luka 5 Minimal Slate',
    tag: 'TỐI GIẢN · SMART CASUAL',
    brand: 'Nike Studio',
    priceVnd: 2290000,
    subtitle: 'Gọn dáng, màu xám đá sạch mắt phù hợp cả Đi học lẫn Đi chơi cuối tuần.',
    image: './runway/orbit/shoe-5.png',
    platform: 'Lazada',
    extraOutfits: 19,
    affiliateUrl: 'https://www.lazada.vn/catalog/?q=sneaker+toi+gian',
    sizes: ['40', '41', '42', '43'],
  },
  {
    id: 'orb_06',
    name: 'Tatum 5 Monochrome',
    tag: 'CÔNG SỞ NĂNG ĐỘNG',
    brand: 'Orbit Line',
    priceVnd: 2550000,
    originalPriceVnd: 2890000,
    subtitle: 'Cân bằng hoàn hảo giữa blazer lịch sự và cảm giác năng động của sneaker.',
    image: './runway/orbit/shoe-6.png',
    platform: 'TikTok Shop',
    extraOutfits: 20,
    affiliateUrl: 'https://www.tiktok.com/shop',
    sizes: ['40', '41', '42', '43'],
  },
  {
    id: 'orb_07',
    name: 'Orbit Aero Glide',
    tag: 'NẮNG NÓNG >32°C',
    brand: 'Nike Air',
    priceVnd: 1890000,
    subtitle: 'Thân vải lưới siêu thoáng khí tối ưu cho những ngày nắng nóng trên 32°C.',
    image: './runway/orbit/shoe-7.png',
    platform: 'Shopee',
    extraOutfits: 14,
    affiliateUrl: 'https://shopee.vn/search?keyword=giay+the+thao+thoang+khi',
    sizes: ['39', '40', '41', '42'],
  },
];
