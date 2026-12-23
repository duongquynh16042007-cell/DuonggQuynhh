import React from 'react';
import { motion } from 'framer-motion';

interface BrandLogoProps {
  onClick?: () => void;
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  onClick,
  subtitle = 'Tủ đồ thông minh · Nhóm 2',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-3 text-left focus:outline-none cursor-pointer shrink-0"
    >
      <motion.div
        whileHover={{ rotate: -5, scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#e784aa] to-[#c94f80] text-white font-editorial font-bold text-lg shadow-sm shadow-[#d45d8a]/25 overflow-hidden"
      >
        <span className="relative z-10 tracking-tight">SO</span>
        <span className="absolute inset-0 bg-gradient-to-tr from-[#ffd6e6]/45 via-transparent to-white/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </motion.div>
      <div className="leading-tight whitespace-nowrap">
        <div className="font-bold text-[15px] tracking-tight text-[#2e1a22] group-hover:text-[#c94f80] transition-colors">
          Smart Outfit
        </div>
        <div className="hidden lg:block text-[11px] text-[#7a5b68] font-medium">{subtitle}</div>
      </div>
    </button>
  );
};
