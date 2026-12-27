import { ProductImage } from './ProductImage';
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

  return (
    <motion.div
      whileHover={animated ? { scale: 1.05, y: -3 } : undefined}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      className={`relative flex items-center justify-center rounded-2xl bg-white border border-[#f3d5e1]/80 overflow-hidden shadow-2xs select-none ${dimClass} ${className}`}
    >
      <ProductImage
        src={imageUrl}
        visualType={visualType}
        alt={name || ''}
        className="w-full h-full object-contain p-1.5 drop-shadow-[0_8px_12px_rgba(212,93,138,0.12)]"
      />
    </motion.div>
  );
};
