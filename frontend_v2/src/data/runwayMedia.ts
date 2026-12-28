import { looks as photographedLooks, slotNames } from '../pages/shopping/looks';
import { catalogPhoto, piecePhoto } from './productPhotos';
import { Outfit, WardrobeItem } from '../types/smartOutfit';
import type { RunwayLook, RunwayPiece } from '../components/RunwayLookbookStage';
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

export function styleLabel(name: string) {
  return name.replace(/ · Kaggle$/i, '');
}

export function buildWardrobeRailItems(wardrobe: WardrobeItem[]): RailGarmentItem[] {
  const toHanger = (item: WardrobeItem): RailGarmentItem => ({
    id: item.item_id,
    name: item.name,
    subtitle: `${styleLabel(item.style_name)} · ${FORMALITY_LABEL[item.formality]}`,
    categoryLabel: item.category === 'top' ? 'Áo' : 'Quần',
    frontImage: item.image_url,
    visualType: item.visual_type,
    available: item.available,
    tagText: item.size || 'SẴN',
    metaText: `${WARMTH_LABEL[item.warmth]}${item.last_worn_at ? ' · Đã mặc gần đây' : ' · Mới luân phiên'}`,
  });
  const tops = wardrobe.filter(item => item.category === 'top').map(toHanger);
  const bottoms = wardrobe.filter(item => item.category === 'bottom').map(toHanger);

  // Small wardrobes can preview the existing photographed looks on the rail.
  // Samples never become WardrobeItems and have no editing or laundry actions.
  const seen = new Set([...tops, ...bottoms].map(item => catalogPhoto(item.frontImage ?? '')));
  for (const look of photographedLooks) {
    if (tops.length && bottoms.length && tops.length + bottoms.length >= 7) break;
    const first = tops.length <= bottoms.length ? 'top' : 'bottom';
    for (const slot of [first, first === 'top' ? 'bottom' : 'top'] as const) {
      if (tops.length && bottoms.length && tops.length + bottoms.length >= 7) break;
      const piece = look.pieces[slot === 'top' ? 0 : 1];
      const image = piecePhoto(look.id, slot);
      if (seen.has(image)) continue;
      seen.add(image);
      (slot === 'top' ? tops : bottoms).push({
        id: 'preview-' + piece.id, name: piece.name, subtitle: piece.description,
        categoryLabel: slotNames[slot], frontImage: image, visualType: piece.visual,
        tagText: 'Mẫu', available: true, previewOnly: true, metaText: 'Mẫu tham khảo',
      });
    }
  }
  const items: RailGarmentItem[] = [];
  for (let i = 0; i < Math.max(tops.length, bottoms.length); i++) {
    if (tops[i]) items.push(tops[i]);
    if (bottoms[i]) items.push(bottoms[i]);
  }
  return items;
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

// Choose a distinct model for each suggestion before building the view.
function rankModels(outfits: Outfit[]) {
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

    return bestModel;
  });
}

export function outfitsToRunwayLooks(
  outfits: Outfit[],
  occasion: 'study' | 'presentation' | 'leisure' | 'any',
  tempC: number | null,
  blindMode: boolean,
  versionLabel: string
): RunwayLook[] {
  const models = rankModels(outfits);
  return outfits.map((outfit, idx) => {
    const { top, bottom } = outfit.items;
    const pct = Math.max(0, Math.min(100, Math.round(outfit.score * 100)));

    return {
      id: outfit.outfit_id,
      indexLabel: `0${idx + 1}`,
      title: `${styleLabel(top.style_name)} × ${styleLabel(bottom.style_name)}`,
      occasionTag: occasion === 'any' ? '' : OCCASION_LABEL[occasion],
      weatherTag: tempC === null ? '' : `${tempC}°C`,
      scoreLabel: blindMode ? `${pct}% phù hợp` : `Điểm ${outfit.score.toFixed(2)}`,
      decisionTimeLabel: `Tổ hợp xếp hạng #${idx + 1} trong tủ đồ hiện tại`,
      versionLabel,
      modelImage: models[idx],
      summaryNote: outfit.reasons.join(' · '),
      pieces: [
        {
          id: outfit.items.top.item_id,
          slotLabel: '01 · Áo',
          name: outfit.items.top.name,
          subtitle: `${styleLabel(outfit.items.top.style_name)} · ${WARMTH_LABEL[outfit.items.top.warmth]}`,
          image: outfit.items.top.image_url,
          visualType: outfit.items.top.visual_type,
          swatchHex: outfit.items.top.swatch_hex,
          pinX: 50,
          pinY: 36,
        },
        {
          id: outfit.items.bottom.item_id,
          slotLabel: '02 · Quần',
          name: outfit.items.bottom.name,
          subtitle: `${styleLabel(outfit.items.bottom.style_name)} · ${WARMTH_LABEL[outfit.items.bottom.warmth]}`,
          image: outfit.items.bottom.image_url,
          visualType: outfit.items.bottom.visual_type,
          swatchHex: outfit.items.bottom.swatch_hex,
          pinX: 51,
          pinY: 65,
        },
        {
          id: outfit.items.footwear.item_id,
          slotLabel: '03 · Giày',
          name: outfit.items.footwear.name,
          subtitle: `${styleLabel(outfit.items.footwear.style_name)}`,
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

// The home and welcome stages show photographed outfits. Use one record
// for all three pins, full-length product thumbnails and detail dialogs.
function photographedRunway(images: string[], tempC: number | null): RunwayLook[] {
  return images.flatMap((modelImage, index) => {
    const look = photographedLooks.find(candidate => candidate.image === modelImage);
    if (!look) return [];
    const detail = (piece: typeof look.pieces[number], i: number): RunwayPiece => ({
      id: piece.id, name: piece.name, subtitle: piece.description,
      slotLabel: '0' + (i + 1) + ' · ' + slotNames[piece.slot],
      image: piecePhoto(look.id, piece.slot), visualType: piece.visual, swatchHex: piece.swatch,
      pinX: piece.pin[0], pinY: piece.pin[1],
    });
    return [{
      id: look.id, indexLabel: String(index + 1).padStart(2, '0'), title: look.title, modelImage: look.image,
      occasionTag: look.title, weatherTag: tempC === null ? '' : `${tempC}°C`, scoreLabel: '', versionLabel: '', summaryNote: '',
      pieces: [detail(look.pieces[0], 0), detail(look.pieces[1], 1), detail(look.pieces[2], 2)],
    } satisfies RunwayLook];
  });
}

export const LANDING_RUNWAY_LOOKS = photographedRunway(RUNWAY_MODEL_IMAGES, null);

export function homeRunwayLooks(outfits: Outfit[], tempC: number | null): RunwayLook[] {
  return photographedRunway(rankModels(outfits), tempC);
}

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
