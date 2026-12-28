import type { Category, GarmentVisualType } from '../types/smartOutfit';

// Optional values supplied only by the local research build. No source
// titles, record identifiers, product URLs or images are included.
const slots: Record<string, Category> = {
  tops: 'top', outerwear: 'top', bottoms: 'bottom', shoes: 'footwear',
};
export function slotForType(label: string): Category | undefined {
  const key = label.toLowerCase().trim();
  return Object.hasOwn(slots, key) ? slots[key] : undefined;
}

export const categories: Category[] = ['top', 'bottom', 'footwear'];
export type Evidence = Array<[number, number, number]>;
declare const __GARMENT_EVIDENCE__: Evidence | undefined;
const trained = typeof __GARMENT_EVIDENCE__ === 'undefined' ? undefined : __GARMENT_EVIDENCE__;

// A fixed, non-identifying vocabulary keeps the research output numeric.
const features = ('sweatshirt hoodie jumper blouse tee shirt vest blazer knit tank pullover tunic top sweater ' +
  'sleeve cardigan polo jacket coat outerwear parka bomber denim jean trouser chino pant legging ' +
  'jogger short cargo flare bottom cropped skinny tailored waist cuff sneaker shoe flat ' +
  'oxford boot heel sandal pump loafer trainer ballet wedge lace espadrille platform stiletto mule ' +
  'leather sole suede canvas running slip heelcap sneakerhead').split(' ');
const featureIndex = new Map(features.map((token, index) => [token, index]));
export function emptyEvidence(): Evidence { return features.map(() => [0, 0, 0]); }
export function featureIds(value: string) {
  const ids = new Set<number>();
  for (const token of value.toLowerCase().match(/[a-z]+/g) ?? []) {
    const index = featureIndex.get(token) ?? (token.endsWith('s') ? featureIndex.get(token.slice(0, -1)) : undefined);
    if (index !== undefined) ids.add(index);
  }
  return ids;
}
function learnedCategory(title: string, evidence?: Evidence): Category | undefined {
  if (!evidence) return;
  const weights = [0, 0, 0];
  for (const id of featureIds(title)) {
    const row = evidence[id];
    if (!row) continue;
    const total = row[0] + row[1] + row[2];
    if (total < 5) continue;
    for (let i = 0; i < weights.length; i++) weights[i] += row[i] / total;
  }
  const best = Math.max(...weights);
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum && best / sum >= .8) return categories[weights.indexOf(best)];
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
export function recognizeTitle(title: string, shape?: Silhouette, evidence = trained):
    { category: Category; visual?: GarmentVisualType } | undefined {
  const words = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ');
  const hint = hints.find(([type, , pattern]) => (!shape || shape[slots[type]]) && pattern.test(words));
  const learned = learnedCategory(words, evidence);
  if (learned && (!shape || shape[learned]) && (!hint || learned !== slots[hint[0]])) return { category: learned };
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
