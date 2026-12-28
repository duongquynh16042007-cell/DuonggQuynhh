/// <reference types="vite/client" />
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import type { Gender, StyleTag } from '../types/smartOutfit';
import { STYLE_LABEL } from '../engine/recommender';
import { ShoppingRunway } from './shopping/ShoppingRunway';
import { cleanWardrobe, completeLooks, reviewedListings, type Platform } from './shopping/catalog';
import { looks } from './shopping/looks';
import { ProductCard } from './shopping/ProductCard';
import { filterProducts, inWardrobe, platforms } from './shopping/products';

const approved = completeLooks(looks, reviewedListings);
const review = typeof window !== 'undefined' && (import.meta.env.DEV || import.meta.env.MODE === 'shopping-preview') &&
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname) && approved.length === 0;
// Model photos can be shown without a merchant link. Keep purchase actions
// limited to outfits with a complete set of verified listings.
const catalog = [...approved, ...looks.filter(look => !approved.includes(look))];
const approvedPieces = new Set(approved.flatMap(look => look.pieces.map(piece => piece.id)));
const purchaseLinks = reviewedListings.filter(link => approvedPieces.has(link.pieceId));

export const ShoppingPage: React.FC = () => {
  const { user, wardrobe: allItems } = useAppStore();
  const wardrobe = useMemo(() => cleanWardrobe(allItems), [allItems]);
  const [broken, setBroken] = useState<string[]>([]);
  const available = catalog.filter(look => !broken.includes(look.id));
  const [platformFilter, setPlatformFilter] = useState<'all' | Platform>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | Gender>(user?.gender || 'all');
  const [styleFilter, setStyleFilter] = useState<'all' | StyleTag>('all');

  useEffect(() => {
    setGenderFilter(user?.gender || 'all');
  }, [user?.gender]);

  const wardrobeGaps = useMemo(() => {
    if (!wardrobe.length || wardrobe.length !== allItems.length) return [];
    const gaps: string[] = [];
    const warmTops = wardrobe.filter((i) => i.category === 'top' && i.warmth === 'warm').length;
    const formalTops = wardrobe.filter((i) => i.category === 'top' && i.formality === 'formal').length;
    const rainShoes = wardrobe.filter(
      (i) => i.category === 'footwear' && i.rain_suitability === 'high'
    ).length;

    if (warmTops < 2) gaps.push('Ít áo giữ ấm cho ngày rét đậm (<16°C) — nên bổ sung Áo khoác / Len');
    if (formalTops < 2) gaps.push('Ít áo trang trọng cho Thuyết trình — nên thêm Sơ mi / Blazer');
    if (rainShoes < 2) gaps.push('Cân nhắc thêm giày chống nước cho ngày mưa.');
    if (gaps.length === 0) {
      gaps.push('Tủ đồ khá cân bằng. Hãy thử phối thêm các món trung tính.');
    }
    return gaps;
  }, [wardrobe, allItems.length]);

  const filtered = filterProducts(platformFilter, genderFilter, styleFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
            <ShoppingBag className="h-3.5 w-3.5" />
            Gợi ý mua sắm
          </span>
          <h1 className="mt-1 text-3xl font-bold text-[#2e1a22]">
            Bổ sung mảnh ghép còn thiếu{' '}
            <span className="font-editorial italic text-[#c94f80]">cho tủ đồ của bạn</span>
          </h1>
          {review && <p className="mt-1 text-sm text-muted">
            Bản xem thử · Các liên kết trên sàn diễn đang chờ đối chiếu.
          </p>}
        </div>
      </div>

      {available.length ? (
        <ShoppingRunway key={available.map(look => look.id).join('/')} looks={available}
          review={review} listings={purchaseLinks}
          onBroken={id => setBroken(prev => prev.includes(id) ? prev : [...prev, id])} />
      ) : (
        <div role="status" className="rounded-[26px] border border-line bg-white px-4 py-12 text-center shadow-xs">
          <ShoppingBag className="mx-auto mb-3 text-brand-deep" />
          <h2 className="text-base font-bold text-ink">Chưa có bộ đồ phù hợp</h2>
          {!!broken.length && <button className="mt-3 cursor-pointer text-sm font-semibold text-brand-deep underline"
            onClick={() => setBroken([])}>Thử tải lại ảnh</button>}
        </div>
      )}

      {!!wardrobeGaps.length && <motion.div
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
      </motion.div>}

      <section aria-label="Gợi ý sản phẩm" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f3d5e1] bg-white p-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', ...platforms] as const).map((plat) => (
              <button
                key={plat}
                type="button"
                aria-pressed={platformFilter === plat}
                onClick={() => setPlatformFilter(plat)}
                className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  platformFilter === plat
                    ? 'bg-[#d45d8a] text-white'
                    : 'bg-[#fff7fa] border border-[#f3d5e1] text-[#7a5b68] hover:border-[#d45d8a]/60'
                }`}
              >
                {plat === 'all' ? 'Tất cả sàn' : plat}
              </button>
            ))}
          </div>

          <p className="text-xs text-muted" role="status">
            {filtered.length} sản phẩm · Giá tham khảo
          </p>
          <div className="flex w-full flex-col gap-2 min-[360px]:flex-row sm:w-auto">
            <select aria-label="Giới tính trang phục"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as 'all' | Gender)}
              className="min-h-9 flex-1 cursor-pointer rounded-xl border border-line bg-[#fff7fa] px-1.5 text-xs font-medium text-ink sm:flex-none sm:px-3"
            >
              <option value="all">Mọi giới tính</option>
              <option value="male">Nam & Unisex</option>
              <option value="female">Nữ & Unisex</option>
            </select>

            <select aria-label="Phong cách"
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value as 'all' | StyleTag)}
              className="min-h-9 flex-1 cursor-pointer rounded-xl border border-line bg-[#fff7fa] px-1.5 text-xs font-medium text-ink sm:flex-none sm:px-3"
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
            {filtered.map(product => (
              <ProductCard key={product.url} product={product} added={inWardrobe(product, wardrobe)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
