import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Database,
  ExternalLink,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import { AFFILIATE_PRODUCTS } from '../data/mockData';
import { useAppStore } from '../context/AppStore';
import { AffiliateProduct, Gender, StyleTag } from '../types/smartOutfit';
import { GarmentVisual } from '../components/GarmentVisual';
import { STYLE_LABEL } from '../engine/recommender';
import { OrbitShowcase, OrbitShoeItem } from '../components/OrbitShowcase';
import { ORBIT_SHOES } from '../data/runwayMedia';

export const ShoppingPage: React.FC = () => {
  const { user, wardrobe, addWardrobeItem } = useAppStore();
  const [platformFilter, setPlatformFilter] = useState<'all' | 'Shopee' | 'TikTok Shop' | 'Lazada'>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | Gender>(user?.gender || 'all');
  const [styleFilter, setStyleFilter] = useState<'all' | StyleTag>('all');
  const [addedIds, setAddedIds] = useState<string[]>([]);

  useEffect(() => {
    setGenderFilter(user?.gender || 'all');
  }, [user?.gender]);

  const wardrobeGaps = useMemo(() => {
    const gaps: string[] = [];
    const warmTops = wardrobe.filter((i) => i.category === 'top' && i.warmth === 'warm').length;
    const formalTops = wardrobe.filter((i) => i.category === 'top' && i.formality === 'formal').length;
    const rainShoes = wardrobe.filter(
      (i) => i.category === 'footwear' && i.rain_suitability === 'high'
    ).length;

    if (warmTops < 2) gaps.push('Ít áo giữ ấm cho ngày rét đậm (<16°C) — nên bổ sung Áo khoác / Len');
    if (formalTops < 2) gaps.push('Ít áo trang trọng cho Thuyết trình — nên thêm Sơ mi / Blazer');
    if (rainShoes < 2) gaps.push('Thiếu giày chống nước dự phòng cho ngày mưa 3 giờ tới');
    if (gaps.length === 0) {
      gaps.push('Tủ đồ khá cân bằng! Gợi ý các món trung tính & pastel giúp nhân đôi số tổ hợp phối.');
    }
    return gaps;
  }, [wardrobe]);

  const filtered = AFFILIATE_PRODUCTS.filter((p) => {
    if (platformFilter !== 'all' && p.platform !== platformFilter) return false;
    if (genderFilter !== 'all' && p.gender !== 'unisex' && p.gender !== genderFilter) return false;
    if (styleFilter !== 'all' && !p.style_tags.includes(styleFilter)) return false;
    return true;
  });

  const handleSimulateAddToWardrobe = (p: AffiliateProduct) => {
    if (!p.visual_type || p.category === 'accessory' || addedIds.includes(p.id)) return;
    addWardrobeItem({
      name: p.name,
      category: p.category,
      style_name: p.brand,
      visual_type: p.visual_type,
      image_url: p.image_url,
      dataset_id: p.dataset_id,
      swatch_hex: p.swatch_hex,
      accent_hex: p.accent_hex,
      color_group: 'other',
      formality: p.style_tags.includes('trang_trong') ? 'formal' : 'smart_casual',
      warmth: p.badge.includes('lạnh') ? 'warm' : 'medium',
      rain_suitability: p.badge.includes('mưa') ? 'high' : 'medium',
      size: 'L',
      style_tags: p.style_tags,
      available: true,
      last_worn_at: null,
    });
    setAddedIds((prev) => [...prev, p.id]);
  };

  const handleAddOrbitShoe = (shoe: OrbitShoeItem, size: string) => {
    addWardrobeItem({
      name: shoe.name,
      category: 'footwear',
      style_name: shoe.brand,
      visual_type: 'sneakers',
      image_url: shoe.image,
      swatch_hex: '#2D302F',
      accent_hex: '#181A1A',
      color_group: shoe.name.toLowerCase().includes('shadow') ? 'black' : 'gray',
      formality: shoe.tag.includes('CÔNG SỞ') ? 'smart_casual' : 'casual',
      warmth: 'medium',
      rain_suitability: shoe.tag.includes('MƯA') ? 'high' : 'medium',
      size,
      style_tags: ['duong_pho', 'hoc_duong', 'the_thao', 'toi_gian'],
      available: true,
      last_worn_at: null,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
            <ShoppingBag className="h-3.5 w-3.5" />
            Gợi ý Mua đồ Affiliate · Ảnh chuẩn Kaggle Fashion Dataset
          </span>
          <h1 className="mt-1 text-3xl font-bold text-[#2e1a22]">
            Bổ sung mảnh ghép còn thiếu{' '}
            <span className="font-editorial italic text-[#c94f80]">cho tủ đồ của bạn</span>
          </h1>
          <p className="mt-1 text-sm text-[#7a5b68]">
            Nhấn trực tiếp vào ảnh sản phẩm từ kho Kaggle Dataset hoặc nút mua để mở trang sản phẩm trên sàn TMĐT.
          </p>
        </div>

        <div className="rounded-2xl border border-[#f3d5e1] bg-white px-4 py-2.5 text-xs text-[#7a5b68]">
          Hồ sơ: <strong className="text-[#c94f80]">{user?.gender === 'female' ? 'Nữ' : 'Nam'}</strong> ·{' '}
          {user?.measurements.height_cm}cm / {user?.measurements.weight_kg}kg
        </div>
      </div>

      {/* 3D ORBIT WHEEL SHOWCASE */}
      <OrbitShowcase items={ORBIT_SHOES} onAddToWardrobe={handleAddOrbitShoe} />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-r from-[#dc6b97] via-[#c94f80] to-[#ae3d6b] p-5 sm:p-6 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md shadow-[#d45d8a]/20"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#ffe4ef]">
            <Sparkles className="h-4 w-4" />
            Phân tích khoảng trống tủ đồ ({wardrobe.length} món hiện có)
          </div>
          <ul className="space-y-1 text-xs sm:text-sm text-[#fff0f6]">
            {wardrobeGaps.map((g) => (
              <li key={g} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ffd6e6]" />
                {g}
              </li>
            ))}
          </ul>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2 text-[11px] font-mono-num text-white">
          <Database className="h-3.5 w-3.5" />
          Kaggle Fashion Dataset · Affiliate minh bạch
        </span>
      </motion.div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f3d5e1] bg-white p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'Shopee', 'TikTok Shop', 'Lazada'] as const).map((plat) => (
            <button
              key={plat}
              type="button"
              onClick={() => setPlatformFilter(plat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                platformFilter === plat
                  ? 'bg-[#d45d8a] text-white'
                  : 'bg-[#fff7fa] border border-[#f3d5e1] text-[#7a5b68] hover:border-[#d45d8a]/60'
              }`}
            >
              {plat === 'all' ? 'Tất cả sàn' : plat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value as 'all' | Gender)}
            className="rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3 py-1.5 text-xs font-medium text-[#2e1a22]"
          >
            <option value="all">Giới tính: Tất cả</option>
            <option value="male">Nam & Unisex</option>
            <option value="female">Nữ & Unisex</option>
          </select>

          <select
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value as 'all' | StyleTag)}
            className="rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3 py-1.5 text-xs font-medium text-[#2e1a22]"
          >
            <option value="all">Mọi phong cách</option>
            {(Object.keys(STYLE_LABEL) as StyleTag[]).map((st) => (
              <option key={st} value={st}>
                {STYLE_LABEL[st]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[26px] border border-[#f3d5e1] bg-white p-10 text-center space-y-3 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fce8f0] text-[#c94f80]">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#2e1a22]">
              Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại
            </p>
            <p className="text-xs text-[#7a5b68]">
              Thử đặt lại sàn, giới tính hoặc phong cách để xem toàn bộ gợi ý mua sắm.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPlatformFilter('all');
              setGenderFilter('all');
              setStyleFilter('all');
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
          >
            Hiển thị tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((prod, idx) => {
          const added = addedIds.includes(prod.id);
          return (
            <motion.div
              key={prod.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -5 }}
              className="group flex flex-col rounded-[26px] border border-[#f3d5e1] bg-white overflow-hidden shadow-xs hover:shadow-lg hover:shadow-[#d45d8a]/12 hover:border-[#d45d8a]/50 transition-all"
            >
              <a
                href={prod.affiliate_url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex flex-col items-center justify-center bg-[#fff5f9] p-4 overflow-hidden"
                title={`Mở sản phẩm trên ${prod.platform}`}
              >
                <span className="absolute top-3 left-3 z-10 rounded-full bg-white/95 border border-[#f3d5e1] px-2.5 py-0.5 text-[10px] font-bold text-[#c94f80] shadow-2xs">
                  {prod.badge}
                </span>
                <span className="absolute top-3 right-3 z-10 rounded-full bg-[#c94f80] px-2.5 py-0.5 text-[10px] font-mono-num font-semibold text-white">
                  {prod.platform}
                </span>

                {prod.image_url ? (
                  <div className="w-full h-52 rounded-2xl bg-white border border-[#f3d5e1]/80 p-2 flex items-center justify-center overflow-hidden">
                    <img
                      src={prod.image_url}
                      alt={prod.name}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  prod.visual_type && (
                    <GarmentVisual
                      visualType={prod.visual_type}
                      swatchHex={prod.swatch_hex}
                      accentHex={prod.accent_hex}
                      size="md"
                    />
                  )
                )}

                {prod.dataset_id && (
                  <span className="absolute bottom-2.5 left-3 rounded-full bg-white/95 border border-[#f3d5e1] px-2 py-0.5 font-mono-num text-[9px] font-bold text-[#7a5b68]">
                    Kaggle #{prod.dataset_id}
                  </span>
                )}

                <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#c94f80] opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
                  Mở trang mua <ExternalLink className="h-3 w-3" />
                </span>
              </a>

              <div className="flex-1 p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#7a5b68]">
                    <span className="font-semibold">{prod.brand}</span>
                    <span className="inline-flex items-center gap-0.5 font-mono-num text-[#d45d8a] font-bold">
                      <Star className="h-3 w-3 fill-current" /> {prod.rating}
                    </span>
                  </div>

                  <a
                    href={prod.affiliate_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block font-bold text-sm text-[#2e1a22] hover:text-[#c94f80] leading-snug line-clamp-2"
                  >
                    {prod.name}
                  </a>

                  <div className="flex items-baseline gap-2 pt-0.5">
                    <span className="font-mono-num text-base font-extrabold text-[#c94f80]">
                      {prod.price_vnd.toLocaleString('vi-VN')}đ
                    </span>
                    {prod.original_price_vnd && (
                      <span className="font-mono-num text-xs text-[#7a5b68] line-through">
                        {prod.original_price_vnd.toLocaleString('vi-VN')}đ
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-[#7a5b68] leading-relaxed">{prod.gap_reason}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#f3d5e1]/80">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9e3b63]">
                    <Tag className="h-3.5 w-3.5 text-[#d45d8a]" />
                    Phối được thêm +{prod.extra_outfits_unlocked} bộ với tủ của bạn
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={prod.affiliate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#df709b] to-[#c94f80] py-2.5 text-xs font-bold text-white hover:opacity-95 transition-opacity"
                    >
                      Mua trên {prod.platform}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    {prod.category !== 'accessory' && (
                      <button
                        type="button"
                        onClick={() => handleSimulateAddToWardrobe(prod)}
                        disabled={added}
                        title="Thêm thử vào tủ đồ số để phối ngay"
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                          added
                            ? 'border-[#d45d8a] bg-[#fce8f0] text-[#c94f80]'
                            : 'border-[#f3d5e1] bg-[#fff7fa] text-[#2e1a22] hover:border-[#d45d8a]'
                        }`}
                      >
                        {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
        </div>
      )}
    </div>
  );
};
