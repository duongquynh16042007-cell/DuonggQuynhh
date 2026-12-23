import React from 'react';
import { motion } from 'framer-motion';
import { GarmentVisualType } from '../types/smartOutfit';

interface GarmentVisualProps {
  visualType: GarmentVisualType;
  swatchHex: string;
  accentHex?: string;
  imageUrl?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

// 100% isolated real garment-only studio photography (zero cartoon SVGs, zero human models)
export const REAL_GARMENT_FALLBACK: Record<GarmentVisualType, string> = {
  oxford_shirt: './fashion-dataset/isolated/shirt_white_oxford.jpg',
  polo: './runway/rail/sweatshirt-plus-front.webp',
  blazer: './runway/rail/blazer-front.webp',
  sweater: './runway/rail/sweatshirt-front.webp',
  tshirt: './runway/rail/tshirt-front.webp',
  linen_shirt: './runway/rail/hoodie-front.webp',
  cardigan: './fashion-dataset/isolated/shirt_charcoal_formal.jpg',
  trousers: './fashion-dataset/isolated/pants_black_straight.jpg',
  jeans: './fashion-dataset/isolated/pants_navy_straight.jpg',
  chinos: './fashion-dataset/isolated/pants_slate_grey.jpg',
  wide_pants: './fashion-dataset/isolated/pants_charcoal_wide.jpg',
  sneakers: './fashion-dataset/shoe_white_sneaker.jpg',
  loafers: './fashion-dataset/shoe_black_loafer.jpg',
  derby_boots: './fashion-dataset/shoe_brown_derby.jpg',
};

export const GarmentVisual: React.FC<GarmentVisualProps> = ({
  visualType,
  imageUrl,
  name,
  size = 'md',
  animated = true,
  className = '',
}) => {
  const dimClass =
    size === 'sm' ? 'w-16 h-16' : size === 'lg' ? 'w-44 h-44' : 'w-28 h-28';

  const resolvedSrc = imageUrl || REAL_GARMENT_FALLBACK[visualType] || REAL_GARMENT_FALLBACK.oxford_shirt;

  return (
    <motion.div
      whileHover={animated ? { scale: 1.05, y: -3 } : undefined}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      className={`relative flex items-center justify-center rounded-2xl bg-white border border-[#f3d5e1]/80 overflow-hidden shadow-2xs select-none ${dimClass} ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={name || visualType}
        draggable={false}
        className="w-full h-full object-contain p-1.5 drop-shadow-[0_8px_12px_rgba(212,93,138,0.12)]"
      />
    </motion.div>
  );
};
