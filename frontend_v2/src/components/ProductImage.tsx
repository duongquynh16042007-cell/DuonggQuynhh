import React, { useState } from 'react';
import type { GarmentVisualType } from '../types/smartOutfit';
import { catalogPhoto, defaultPhoto, isStudioPhoto, piecePhoto } from '../data/productPhotos';
import { products } from '../pages/shopping/products';
import { looks as runwayLooks } from '../pages/shopping/looks';
import shop from '../pages/shopping/products.png';
import basics from '../data/essentials.png';
import looks from '../data/looks.png';
import { checkPhoto } from './photoQuality';

const sheets = { shop, basics, looks };

// Earlier versions saved square model crops and shop thumbnails as JPEGs.
// If one fails screening, show the matching item where it can be identified.
const savedItems = new Map<string, string>();
for (const product of products) savedItems.set(product.name, 'studio:shop:' + product.tile);
for (const look of runwayLooks) {
  for (const piece of look.pieces) savedItems.set(piece.name, piecePhoto(look.id, piece.slot));
}

function categoryFor(visual?: GarmentVisualType) {
  if (!visual) return;
  if (['trousers', 'jeans', 'chinos', 'wide_pants'].includes(visual)) return 'bottom';
  if (['sneakers', 'loafers', 'derby_boots'].includes(visual)) return 'footwear';
  return 'top';
}

type Props = {
  src?: string;
  alt: string;
  visualType?: GarmentVisualType;
  className?: string;
  style?: React.CSSProperties;
  loading?: 'lazy' | 'eager';
  draggable?: boolean;
};

// Never render an unverified URL or flash an old, rejected upload. The original
// file remains in the user's wardrobe when the display falls back to an illustration.
export function ProductImage({ src = '', alt, visualType, className, style, loading }: Props) {
  const [failed, setFailed] = useState('');
  const [checked, setChecked] = useState('');
  const upload = /^data:image\/(?:jpeg|png|webp);base64,/i.test(src);
  const fallback = savedItems.get(alt) ?? (visualType ? defaultPhoto[visualType] : undefined);
  const original = upload ? src : catalogPhoto(src);
  const photo = (original !== failed && original) || fallback;

  if (!photo || photo === failed) {
    return <span role="img" aria-label={alt} className="text-center text-xs text-muted">Thiếu ảnh toàn dáng</span>;
  }
  if (isStudioPhoto(photo)) {
    const [, sheet, index] = photo.split(':');
    const tile = Number(index);
    // An inner viewport clips just one tile. The outer square letterboxes it
    // in non-square cards without ever exposing a neighbouring garment.
    return (
      <svg role="img" aria-label={alt} viewBox="0 0 100 100" className={className}
        preserveAspectRatio={className?.includes('object-top') ? 'xMidYMin meet' : 'xMidYMid meet'}
        style={style}>
        <svg width="100" height="100" overflow="hidden">
          <image href={sheets[sheet as keyof typeof sheets]} width="400" height="400"
            x={-(tile % 4) * 100} y={-Math.floor(tile / 4) * 100} onError={() => setFailed(photo)} />
        </svg>
      </svg>
    );
  }

  return <img src={photo} alt={alt} draggable={false} loading={loading} className={className}
    style={upload && checked !== photo ? { ...style, visibility: 'hidden' } : style}
    onLoad={upload ? e => {
      try {
        if (checkPhoto(e.currentTarget, categoryFor(visualType))) setFailed(photo);
        else setChecked(photo);
      } catch { setFailed(photo); }
    } : undefined}
    onError={() => setFailed(photo)} />;
}
