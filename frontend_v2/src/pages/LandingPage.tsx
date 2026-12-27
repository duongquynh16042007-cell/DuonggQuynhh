import { ProductImage } from '../components/ProductImage';
import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  CloudRain,
  Layers,
  Play,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import { RunwayLookbookStage } from '../components/RunwayLookbookStage';
import { WardrobeRailStage } from '../components/WardrobeRailStage';
import { OrbitShowcase } from '../components/OrbitShowcase';
import {
  buildWardrobeRailItems,
  LANDING_RUNWAY_LOOKS,
  ORBIT_SHOES,
} from '../data/runwayMedia';
import { createSampleWardrobe } from '../data/mockData';

const MARQUEE_TAGS = [
  'Đi học', 'Công sở', 'Dạo phố', 'Thể thao', 'Tối giản', 'Thanh lịch',
];

export const LandingPage: React.FC = () => {
  const { setPage, loginDemo } = useAppStore();
  const sampleWardrobe = React.useMemo(() => createSampleWardrobe('P01'), []);
  const demoRailItems = React.useMemo(
    () => buildWardrobeRailItems(sampleWardrobe),
    [sampleWardrobe]
  );

  // 8 featured curated isolated garment-only photos from Kaggle Fashion Product Images Dataset
  const datasetShowcase = React.useMemo(
    () => [
      {
        id: '51923',
        title: 'Túi Xách Tay Hồng Pastel Abelia',
        category: 'Phụ kiện · Nữ',
        image: './fashion-dataset/cat_pink_handbag.jpg',
      },
      {
        id: '27429',
        title: 'Áo Thun Nữ Cổ Tim Hồng Dâu',
        category: 'Áo · Nữ',
        image: './fashion-dataset/isolated/pink_top_women.jpg',
      },
      {
        id: '12357',
        title: 'Áo Sơ Mi Oxford Trắng Xanh Nhạt',
        category: 'Áo · Nam',
        image: './fashion-dataset/isolated/shirt_white_oxford.jpg',
      },
      {
        id: '38630',
        title: 'Áo Polo Nữ Tím Hồng Pastel',
        category: 'Áo · Nữ',
        image: './fashion-dataset/isolated/polo_women_pastel.jpg',
      },
      {
        id: '45326',
        title: 'Sandal Đế Xuồng Hồng Pastel',
        category: 'Giày · Nữ',
        image: './fashion-dataset/cat_women_pink_shoes.jpg',
      },
      {
        id: '9967',
        title: 'Quần Đen Dáng Đứng Tối Giản',
        category: 'Quần · Nam',
        image: './fashion-dataset/isolated/pants_black_straight.jpg',
      },
      {
        id: '54518',
        title: 'Giày Sneaker Da Trắng Tối Giản',
        category: 'Giày · Unisex',
        image: './fashion-dataset/shoe_white_sneaker.jpg',
      },
      {
        id: '59263',
        title: 'Đồng Hồ Nữ Mặt Tròn Bạc Tối Giản',
        category: 'Phụ kiện · Nữ',
        image: './fashion-dataset/cat_rose_watch.jpg',
      },
    ],
    []
  );

  return (
    <div className="relative overflow-hidden pb-20">
      {/* EDITORIAL TOP INTRO BAR + CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-7">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="space-y-3 max-w-2xl"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#2e1a22] leading-[1.06]">
              Gợi ý trang phục cá nhân.{' '}
              <span className="font-editorial italic font-semibold text-[#c94f80]">
                Hôm nay mặc gì?
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#7a5b68] leading-relaxed">
              Chọn dịp và thời tiết để nhận tối đa <strong>3 gợi ý</strong> từ những món bạn có sẵn.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="flex flex-wrap items-center gap-3 shrink-0"
          >
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={loginDemo}
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#d45d8a]/30 hover:opacity-95 transition-all cursor-pointer"
            >
              <span className="absolute inset-0 w-1/3 bg-white/20 animate-shimmer pointer-events-none" />
              <Play className="h-4 w-4 fill-current" />
              <span>Thử với tủ đồ mẫu</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.button>

            <button
              type="button"
              onClick={() => setPage('register')}
              className="rounded-full border border-[#f0bdd1] bg-white px-6 py-3.5 text-sm font-semibold text-[#2e1a22] hover:border-[#d45d8a] hover:bg-[#fce8f0]/70 transition-all cursor-pointer"
            >
              Đăng ký & Nhập số đo
            </button>
          </motion.div>
        </div>

        {/* CROWN JEWEL #1: 3D DEPTH-OF-FIELD INTERACTIVE RUNWAY ("Try the Look.") */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
        >
          <RunwayLookbookStage
            looks={LANDING_RUNWAY_LOOKS}
            heading="Try the Look."
            subheading="Khám phá sáu cách phối đồ. Chạm vào số trên người mẫu để xem từng món."
            ctaLabel="Thử phối đồ trong Studio"
            onSelectLook={() => { loginDemo(); setPage('studio'); }}
            secondaryActionLabel="Đăng ký tạo tủ đồ riêng của bạn"
            onSecondaryAction={() => setPage('register')}
            autoplayDefault={true}
          />
        </motion.div>
      </section>

      {/* ANIMATED PASTEL ROSE MARQUEE RIBBON */}
      <div className="my-10 border-y border-[#f3c6d7] bg-gradient-to-r from-[#d86592] via-[#c94f80] to-[#d86592] py-3.5 text-white overflow-hidden shadow-xs">
        <div aria-hidden="true" className="flex w-max animate-marquee gap-8 items-center">
          {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map((tag, i) => (
            <div
              key={i}
              className="flex items-center gap-8 text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap"
            >
              <span>{tag}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffd6e6]" />
            </div>
          ))}
        </div>
      </div>

      {/* NEW: KAGGLE FASHION PRODUCT IMAGES DATASET LOOKBOOK SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 space-y-12">
        <div className="rounded-[32px] border border-[#f3d5e1] bg-white/95 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#2e1a22]">
                Bộ sưu tập <span className="font-editorial italic text-brand-deep">nổi bật</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#7a5b68]">
                Ảnh minh họa từ Fashion Product Images trên Kaggle.
              </p>
            </div>
            <button
              type="button"
              onClick={() => { loginDemo(); setPage('wardrobe'); }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#fce8f0] px-4 py-2 text-xs font-bold text-[#c94f80] hover:bg-[#d45d8a] hover:text-white transition-colors cursor-pointer"
            >
              Khám phá tủ đồ mẫu
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {datasetShowcase.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0.35, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.28, delay: idx * 0.03 }}
                className="group text-left rounded-3xl border border-[#f3d5e1] bg-[#fff9fb] p-3 hover:border-[#d45d8a]/60 hover:shadow-md transition-all"
              >
                <div className="relative aspect-[3/4] w-full rounded-2xl bg-white border border-[#f5dfe8] p-2 overflow-hidden">
                  <ProductImage
                    loading="lazy" src={item.image}
                    alt={item.title}
                    className="h-full w-full object-contain p-1"
                  />
                </div>
                <div className="mt-2.5 px-1">
                  <div className="text-[10px] font-mono-num uppercase tracking-wider text-[#b84572]">
                    {item.category}
                  </div>
                  <div className="text-xs font-bold text-[#2e1a22] line-clamp-2 mt-0.5">
                    {item.title}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* CROWN JEWEL #2: INTERACTIVE 3D HANGING WARDROBE RAIL ("Hand Rail Pro") */}
        <WardrobeRailStage
          items={demoRailItems}
        />

        {/* CROWN JEWEL #3: 3D ORBIT WHEEL FOOTWEAR & AFFILIATE SHOWCASE ("Orbit") */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c94f80]">
                Liên kết tiếp thị · Giá tham khảo
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#2e1a22]">
                Xoay con lăn khám phá{' '}
                <span className="font-editorial italic text-[#c94f80]">mảnh ghép còn thiếu</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => { loginDemo(); setPage('shopping'); }}
              className="text-xs font-bold text-[#c94f80] hover:text-[#9e3b63] underline underline-offset-4 cursor-pointer"
            >
              Xem gợi ý mua sắm →
            </button>
          </div>
          <OrbitShowcase items={ORBIT_SHOES} />
        </div>

        {/* 4 CORE PILLARS OF SMART OUTFIT */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 pt-4">
          {[
            {
              num: '01',
              icon: Camera,
              title: 'Tạo tủ đồ số',
              desc: 'Chụp ảnh trang phục, tải ảnh từ máy hoặc chọn một món tương tự từ bộ sưu tập mẫu.',
            },
            {
              num: '02',
              icon: CloudRain,
              title: 'Phối đồ theo thời tiết',
              desc: 'Chọn nhiệt độ và khả năng mưa để tìm chất liệu phù hợp cho ngày hôm nay.',
            },
            {
              num: '03',
              icon: Layers,
              title: 'Gợi ý theo sở thích',
              desc: 'Khám phá cách kết hợp màu sắc, phong cách và những món bạn thường chọn.',
            },
            {
              num: '04',
              icon: ShoppingBag,
              title: 'Đổi từng món',
              desc: 'Giữ lại những món bạn thích, đổi áo, quần hoặc giày rồi xem lại cả bộ.',
            },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.num}
                initial={{ opacity: 0.35, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.28, delay: i * 0.04 }}
                whileHover={{ y: -5 }}
                className="group rounded-3xl border border-[#f3d5e1] bg-white p-6 shadow-xs hover:shadow-md hover:border-[#d45d8a]/50 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fce8f0] text-[#c94f80] group-hover:bg-[#d45d8a] group-hover:text-white transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-editorial italic text-xl font-semibold text-[#e07aa0]">
                    {card.num}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#2e1a22] mb-2">{card.title}</h3>
                <p className="text-sm text-[#7a5b68] leading-relaxed">{card.desc}</p>
              </motion.div>
            );
          })}
        </div>

        {/* BOTTOM CTA */}
        <div className="rounded-[32px] bg-gradient-to-br from-[#dd6d99] via-[#c94f80] to-[#a33964] p-8 sm:p-10 text-white relative overflow-hidden shadow-lg shadow-[#d45d8a]/25">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#ffd6e6]/35 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h3 className="text-2xl sm:text-3xl font-bold">
                Tạo tủ đồ của riêng bạn
              </h3>
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#ffe8f1]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#ffd6e6]" /> Sàn diễn Runway 3D
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#ffd6e6]" /> Bộ sưu tập mẫu
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#ffd6e6]" /> Vòng quỹ đạo giày 3D
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 md:shrink-0">
              <button
                type="button"
                onClick={() => setPage('login')}
                className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setPage('register')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#b83f71] hover:bg-[#fff0f6] transition-colors cursor-pointer shadow-sm"
              >
                <Sparkles className="h-4 w-4 text-[#d45d8a]" />
                Tạo tài khoản mới
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
