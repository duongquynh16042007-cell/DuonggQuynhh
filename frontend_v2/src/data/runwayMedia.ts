import { looks as photographedLooks, slotNames } from '../pages/shopping/looks';
import { catalogPhoto, piecePhoto } from './productPhotos';
import { Outfit, WardrobeItem } from '../types/smartOutfit';
import type { RunwayLook, RunwayPiece } from '../components/RunwayLookbookStage';
import { RailGarmentItem } from '../components/WardrobeRailStage';
import { OrbitShoeItem } from '../components/OrbitShowcase';
import { type FilterResult, FORMALITY_LABEL, WARMTH_LABEL } from '../engine/recommender';

// The lookbook follows the source photo numbers. Never reorder the shopping catalog.
const runwayPhotos = [...photographedLooks].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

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

// A photograph and its three pins always travel together, regardless of the
// user's wardrobe, recommendation order or current viewing mode.
function photographedLook(look: typeof runwayPhotos[number], index: number, tempC: number | null): RunwayLook {
  const detail = (piece: typeof look.pieces[number], i: number): RunwayPiece => ({
    id: piece.id, name: piece.name, subtitle: piece.description,
    slotLabel: '0' + (i + 1) + ' · ' + slotNames[piece.slot],
    image: piecePhoto(look.id, piece.slot), visualType: piece.visual, swatchHex: piece.swatch,
    pinX: piece.pin[0], pinY: piece.pin[1],
  });
  return {
    id: look.id, indexLabel: String(index + 1).padStart(2, '0'), title: look.title,
    modelImage: look.image, weatherTag: tempC === null ? '' : `${tempC}°C`,
    pieces: [detail(look.pieces[0], 0), detail(look.pieces[1], 1), detail(look.pieces[2], 2)],
  };
}

export const LANDING_RUNWAY_LOOKS = runwayPhotos.map((look, i) => photographedLook(look, i, null));

type Photo = typeof runwayPhotos[number];

function pieceSimilarity(photo: Photo, piece: Photo['pieces'][number], item: WardrobeItem) {
  // A legacy wardrobe entry may be drawn with the same fallback tile.
  // Prefer an actual saved photo over a display-only substitution.
  const image = piecePhoto(photo.id, piece.slot);
  if (item.image_url === image) return 9;
  if (catalogPhoto(item.image_url ?? '') === image) return 8;
  // Prefer the same garment type, then its color. Resolve ties between shades
  // (including the broad 'other' group) with the two existing RGB swatches.
  const rgb = (hex: string) => parseInt(hex.slice(1), 16);
  const a = rgb(item.swatch_hex);
  const b = rgb(piece.swatch);
  const difference = [0, 8, 16].reduce((sum, shift) =>
    sum + Math.abs(((a >> shift) & 255) - ((b >> shift) & 255)), 0);
  const color = item.color_group === piece.color && piece.color !== 'other';
  return (item.visual_type === piece.visual ? 4 : 0) + (color ? 2 : 0) + 1 - difference / 765;
}

function similarity(photo: Photo, outfit: Outfit) {
  return photo.pieces.reduce((sum, piece) => sum + pieceSimilarity(photo, piece, outfit.items[piece.slot]), 0);
}

// Only the editor may use alternatives. Never write these items to the
// photographed look or automatically confirm a selection.
export function closestWardrobeItems(lookId: string, wardrobe: FilterResult): Outfit['items'] | undefined {
  const photo = runwayPhotos.find(candidate => candidate.id === lookId);
  if (!photo || !wardrobe.tops.length || !wardrobe.bottoms.length || !wardrobe.footwear.length) return;
  const best = (piece: Photo['pieces'][number], items: WardrobeItem[]) =>
    items.reduce((a, b) => pieceSimilarity(photo, piece, b) > pieceSimilarity(photo, piece, a) ? b : a);
  return {
    top: best(photo.pieces[0], wardrobe.tops),
    bottom: best(photo.pieces[1], wardrobe.bottoms),
    footwear: best(photo.pieces[2], wardrobe.footwear),
  };
}

// Recommendations affect the order only. Fill the remaining positions with
// other photos so even a single recommendation has the complete six-look stage.
export function recommendedRunwayLooks(outfits: Outfit[], tempC: number | null): RunwayLook[] {
  if (!outfits.length) return [];
  const remaining = [...runwayPhotos];
  const ordered: typeof runwayPhotos = [];
  for (const outfit of outfits) {
    if (!remaining.length) break;
    const best = remaining.reduce((a, b) => similarity(b, outfit) > similarity(a, outfit) ? b : a);
    ordered.push(best);
    remaining.splice(remaining.indexOf(best), 1);
  }
  return [...ordered, ...remaining].map((photo, i) => photographedLook(photo, i, tempC));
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
