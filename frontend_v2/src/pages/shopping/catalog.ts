import { isStudioPhoto } from '../../data/productPhotos';
import type { WardrobeItem } from '../../types/smartOutfit';
import type { Look, Piece } from './looks';

export type Platform = 'Shopee' | 'TikTok Shop';
export type Listing = {
  pieceId: string;
  platform: Platform;
  productId: string;
  url: string;
  variant: string;
  evidence: string;
  checkedOn: string;
  priceVnd?: number;
  sizes?: string[];
  affiliate?: boolean;
};

// Only add a listing after checking the merchant's photos and variant against
// the corresponding look. A URL pasted into the preview never populates this list.
export const reviewedListings: Listing[] = [];

export function productLink(value: string) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;
    let platform: Platform | undefined;
    let productId: string | undefined;
    if (['shopee.vn', 'www.shopee.vn'].includes(url.hostname)) {
      platform = 'Shopee';
      productId = url.pathname.match(/^\/(?:product\/[1-9]\d*\/|[^/]+-i\.[1-9]\d*\.)([1-9]\d*)\/?$/)?.[1];
    } else if (['shop.tiktok.com', 'www.tiktok.com', 'tiktok.com'].includes(url.hostname)) {
      platform = 'TikTok Shop';
      productId = url.pathname.match(/^\/(?:(?:[a-z]{2}\/)?view\/product|(?:(?:shop|[a-z]{2})\/)?pdp(?:\/[^/]+)?)\/([1-9]\d{14,20})\/?$/)?.[1];
    }
    if (!platform || !productId) return null;
    return { platform, productId, url: url.href };
  } catch {
    return null;
  }
}

export function verifiedFor(piece: Piece, listings: Listing[]) {
  return listings.filter(entry => {
    if (entry.pieceId !== piece.id || !entry.variant.trim() || !entry.evidence.trim() || !entry.checkedOn) return false;
    const link = productLink(entry.url);
    return link?.platform === entry.platform && link.productId === entry.productId;
  });
}

export function completeLooks(looks: Look[], listings: Listing[]) {
  return looks.filter(look => {
    if (!/^\.\/runway\/models\/look-[1-6]\.png$/.test(look.image) ||
      look.image !== './runway/models/' + look.id + '.png' ||
      look.pieces.map(p => p.slot).join(',') !== 'top,bottom,footwear') return false;
    const destinations = new Set<string>();
    return look.pieces.every(piece => {
      if (piece.id !== look.id + '-' + piece.slot) return false;
      const links = verifiedFor(piece, listings);
      if (!links.length) return false;
      for (const link of links) {
        const key = link.platform + '/' + link.productId;
        if (destinations.has(key)) return false;
        destinations.add(key);
      }
      return true;
    });
  });
}

// Explicitly allow only the local studio collection and user photos. Mixed
// closets are not used to infer what is missing from the full wardrobe.
export function cleanWardrobe(items: WardrobeItem[]) {
  return items.filter(item => !item.dataset_id &&
    !/kaggle|fashion-dataset/i.test([item.name, item.style_name, item.image_url?.slice(0, 100)].join(' ')) &&
    (isStudioPhoto(item.image_url ?? '') || /^(?:data:image\/(?:jpeg|png|webp);base64,|\.\/runway\/(?:rail\/(?:blazer|hoodie(?:-black)?|sweatshirt(?:-plus)?|tshirt)-(?:front|side)\.webp|orbit\/shoe-[1-7]\.png)$)/.test(item.image_url ?? '')));
}
