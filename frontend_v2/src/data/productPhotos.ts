import type { GarmentVisualType } from '../types/smartOutfit';

// These IDs refer to fixed cells in the local 4×4 sheets. They stay stable
// across builds and require no duplicate base64 photo in local storage.
export function isStudioPhoto(value: string) {
  return /^studio:(shop|looks|basics):([0-9]|1[0-5])$/.test(value);
}

export const defaultPhoto: Record<GarmentVisualType, string> = {
  oxford_shirt: 'studio:basics:0',
  polo: 'studio:basics:1',
  blazer: 'studio:basics:10',
  sweater: 'studio:basics:12',
  tshirt: 'studio:shop:7',
  linen_shirt: 'studio:basics:9',
  cardigan: 'studio:basics:13',
  trousers: 'studio:shop:3',
  jeans: 'studio:shop:4',
  chinos: 'studio:shop:8',
  wide_pants: 'studio:basics:6',
  sneakers: 'studio:shop:6',
  loafers: 'studio:basics:14',
  derby_boots: 'studio:basics:15',
};

// Old wardrobes still refer to the original filenames. Resolve them only for
// display, without rewriting private photos or the user's saved collection.
const replacement: Record<string, string> = {
  'shirt_white_oxford.jpg': 'studio:basics:0',
  'shirt_striped_arrow.jpg': 'studio:shop:0',
  'shirt_plum_formal.jpg': 'studio:shop:2',
  'pink_top_women.jpg': 'studio:basics:2',
  'polo_women_pastel.jpg': 'studio:basics:3',
  'polo_men_sky.jpg': 'studio:basics:1',
  'pants_black_straight.jpg': 'studio:shop:3',
  'pants_navy_straight.jpg': 'studio:basics:4',
  'pants_slate_grey.jpg': 'studio:basics:5',
  'pants_charcoal_wide.jpg': 'studio:basics:6',
  'pants_women_black.jpg': 'studio:basics:7',
  'pants_women_pastel.jpg': 'studio:basics:8',
  'hoodie-front.webp': 'studio:shop:5',
  'hoodie-black-front.webp': './runway/rail/hoodie-black-front.webp',
  'blazer-front.webp': 'studio:basics:10',
  'tshirt-front.webp': 'studio:shop:7',
  'sweatshirt-plus-front.webp': 'studio:basics:11',
  'sweatshirt-front.webp': 'studio:basics:12',
};

export function catalogPhoto(src: string) {
  if (isStudioPhoto(src)) return src;
  if (/^\.\/runway\/orbit\/shoe-[1-7]\.png$/.test(src)) return src;
  if (/^\.\/fashion-dataset\/(?:shoe_(?:white_sneaker|black_loafer|brown_derby)|aff_brown_loafer|cat_(?:pink_handbag|rose_watch|sunglasses|women_pink_shoes))\.jpg$/.test(src)) return src;
  const file = src.match(/^\.\/(?:fashion-dataset\/(?:isolated\/)?|runway\/rail\/)([\w-]+\.(?:jpg|webp))$/)?.[1];
  return file ? replacement[file.replace('-side.webp', '-front.webp')] : undefined;
}

// Indexed by the original model photo, not the current carousel order.
const runwayPhotos: Record<string, readonly [string, string, string]> = {
  'look-1': ['studio:looks:7', 'studio:looks:8', 'studio:looks:9'],
  'look-2': ['studio:looks:0', 'studio:looks:1', 'studio:looks:2'],
  'look-3': ['studio:looks:13', 'studio:looks:14', 'studio:looks:15'],
  'look-4': ['studio:shop:7', 'studio:looks:6', 'studio:shop:6'],
  'look-5': ['studio:looks:3', 'studio:looks:4', 'studio:looks:5'],
  'look-6': ['studio:looks:10', 'studio:looks:11', 'studio:looks:12'],
};

export function piecePhoto(lookId: string, slot: 'top' | 'bottom' | 'footwear') {
  return runwayPhotos[lookId][{ top: 0, bottom: 1, footwear: 2 }[slot]];
}
