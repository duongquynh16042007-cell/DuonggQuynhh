import type { Category, GarmentVisualType } from '../types/smartOutfit';

// Only the public semantic types used by this wardrobe are mapped. References
// and the optional aggregate-only evaluation procedure live outside the UI.
const slots: Record<string, Category> = {
  tops: 'top', outerwear: 'top', bottoms: 'bottom', shoes: 'footwear',
};
export function slotForType(label: string): Category | undefined {
  const key = label.toLowerCase().trim();
  return Object.hasOwn(slots, key) ? slots[key] : undefined;
}

export type Silhouette = { top: boolean; bottom: boolean; footwear: boolean; aspect: number; sleeveFraction: number };
type Label = [string, GarmentVisualType, RegExp];
const hints: Label[] = [
  ['outerwear', 'blazer', /\b(blazer|jacket|ao khoac|vest)\b/],
  ['tops', 'cardigan', /\bcardigan\b/],
  ['tops', 'polo', /\bpolo\b/],
  ['tops', 'oxford_shirt', /\b(so mi|oxford)\b/],
  ['tops', 'tshirt', /\b(t ?shirt|tee|ao thun|ao phong)\b/],
  ['tops', 'sweater', /\b(hoodie|sweater|sweatshirt|ao len|ao ni)\b/],
  ['tops', 'linen_shirt', /\b(linen|vai lanh)\b/],
  ['bottoms', 'jeans', /\b(jeans?|denim|quan bo)\b/],
  ['bottoms', 'chinos', /\b(chinos?|kaki|khaki)\b/],
  ['bottoms', 'wide_pants', /\b(wide leg|ong rong|ong suong)\b/],
  ['bottoms', 'trousers', /\b(quan tay|quan au|trousers|pants)\b/],
  ['shoes', 'sneakers', /\b(sneakers?|trainers?|giay the thao)\b/],
  ['shoes', 'derby_boots', /\b(derby|boots?)\b/],
  ['shoes', 'loafers', /\b(loafers?|giay luoi)\b/],
];

// Never let a filename override incompatible image evidence. All hints run
// in memory; file paths, image pixels and titles stay on the device.
export function recognizeTitle(title: string, shape?: Silhouette) {
  const words = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ');
  const hint = hints.find(([type, , pattern]) => (!shape || shape[slots[type]]) && pattern.test(words));
  if (hint) return { category: slots[hint[0]], visual: hint[1] };
  return undefined;
}

export function recognizeProduct(shape: Silhouette, title = ''): { category: Category; visual?: GarmentVisualType } | undefined {
  const hint = recognizeTitle(title, shape);
  if (hint) return hint;
  if (shape.bottom) return { category: slots.bottoms };
  if (shape.footwear && (!shape.top || shape.aspect > 1.45 || shape.sleeveFraction < .06)) {
    return { category: slots.shoes };
  }
  if (shape.top) return { category: slots.tops };
  return undefined;
}
