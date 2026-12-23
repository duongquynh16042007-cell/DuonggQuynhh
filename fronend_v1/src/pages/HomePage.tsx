import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CloudRain,
  Plus,
  Shirt,
  ShoppingBag,
  Sparkles,
  Sun,
  Timer,
  Umbrella,
  WashingMachine,
} from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import { AnimatedWeatherScene } from '../components/AnimatedWeatherScene';
import { GarmentVisual } from '../components/GarmentVisual';
import { filterItems, getWeatherAdvisory, recommendOutfits } from '../engine/recommender';
import { AFFILIATE_PRODUCTS } from '../data/mockData';
import { RunwayLookbookStage } from '../components/RunwayLookbookStage';
import { outfitsToRunwayLooks } from '../data/runwayMedia';

const WEATHER_PRESETS = [
  { label: '13°C · Rét đậm', temp: 13, rain: 0.2 },
  { label: '19°C · Se lạnh', temp: 19, rain: 0.25 },
  { label: '25°C · Mát mẻ', temp: 25, rain: 0.15 },
  { label: '34°C · Nắng gắt', temp: 34, rain: 0.1 },
  { label: '21°C · Mưa 75%', temp: 21, rain: 0.75 },
];

export const HomePage: React.FC = () => {
  const {
    user,
    wardrobe,
    records,
    weather,
    setWeather,
    setPage,
    algoVersion,
    toggleItemAvailable,
  } = useAppStore();

  const userId = user?.participant_id || 'P01';
  const filtered = filterItems(wardrobe, userId);
  const comboCount = filtered.tops.length * filtered.bottoms.length * filtered.footwear.length;
  const laundryCount = wardrobe.filter((i) => !i.available).length;
  const advisory = getWeatherAdvisory(weather.temperature_c, weather.rain_probability);

  const completedRecs = records.filter((r) => r.completed);
  const avgSec =
    completedRecs.length > 0
      ? completedRecs.reduce((acc, r) => acc + r.decision_time_ms, 0) / completedRecs.length / 1000
      : 0;

  const featuredAffiliates = React.useMemo(
    () =>
      (user?.gender
        ? AFFILIATE_PRODUCTS.filter((p) => p.gender === 'unisex' || p.gender === user.gender)
        : AFFILIATE_PRODUCTS
      ).slice(0, 2),
    [user?.gender]
  );

  const liveHomeLooks = React.useMemo(() => {
    const nowIso = new Date().toISOString();
    const res = recommendOutfits(
      wardrobe,
      {
        user_id: userId,
        occasion: 'study',
        style_preference: user?.favorite_styles?.[0] || 'toi_gian',
        gender: user?.gender || 'male',
        temperature_c: weather.temperature_c,
        rain_probability: weather.rain_probability,
        weather_source: weather.source,
        observed_at: nowIso,
        reference_time: nowIso,
      },
      records,
      algoVersion,
      new Set(),
      3
    );
    return outfitsToRunwayLooks(
      res.outfits,
      'study',
      weather.temperature_c,
      false,
      `${algoVersion} · Tự động hôm nay`
    );
  }, [wardrobe, userId, user, weather, records, algoVersion]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-28 md:pb-24 sm:px-6 lg:px-8 space-y-8">
      {/* Greeting Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
            <Sparkles className="h-3.5 w-3.5" />
            Trang chủ · Mã thực nghiệm {userId}
          </span>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-[#2e1a22]">
            Xin chào,{' '}
            <span className="font-editorial italic text-[#c94f80]">
              {user?.display_name || 'Bạn'}
            </span>
          </h1>
          <p className="mt-1 text-sm text-[#7a5b68]">
            Hôm nay tủ đồ của bạn có <strong className="text-[#c94f80]">{comboCount} tổ hợp hợp lệ</strong> sẵn sàng để gợi ý nhanh trong vài giây.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => setPage('wardrobe')}
            className="inline-flex items-center gap-2 rounded-full border border-[#f3d5e1] bg-white px-4 py-2.5 text-xs font-semibold text-[#2e1a22] hover:border-[#d45d8a] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#c94f80]" />
            Quét / Thêm đồ mới
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => setPage('studio')}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#d45d8a]/25 hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#ffe4ef]" />
            Bắt đầu phối đồ ngay
            <ArrowRight className="h-3.5 w-3.5" />
          </motion.button>
        </div>
      </motion.div>

      {/* ANIMATED WEATHER & SMART REMINDER BANNER */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="relative overflow-hidden rounded-[28px] border border-[#f3d5e1] bg-gradient-to-r from-white via-[#fff7fa] to-[#fce8f0] p-6 shadow-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 flex items-center gap-3.5 sm:gap-5 min-w-0">
            <AnimatedWeatherScene scene={advisory.scene} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#7a5b68] font-medium">
                <span>{weather.city} · Dự báo 3 giờ tới</span>
                <span className="whitespace-nowrap shrink-0 rounded-full bg-[#fce8f0] px-2 py-0.5 font-mono-num text-[10px] font-semibold text-[#c94f80]">
                  {weather.source === 'api' ? 'Tự động HĐH' : 'Nhập tay'}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 mt-1">
                <span className="font-mono-num text-4xl font-extrabold text-[#2e1a22] shrink-0">
                  {weather.temperature_c}°C
                </span>
                <span className="text-sm font-bold text-[#c94f80] leading-snug">{advisory.tierLabel}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-3 text-xs text-[#7a5b68]">
                <span className="inline-flex items-center gap-1">
                  <CloudRain className="h-3.5 w-3.5 text-[#5c7c99]" />
                  Xác suất mưa: <strong className="font-mono-num text-[#2e1a22]">{Math.round(weather.rain_probability * 100)}%</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-2xl bg-white/95 border border-[#f3d5e1] p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c94f80] mb-1.5">
                {weather.rain_probability >= 0.45 ? (
                  <Umbrella className="h-4 w-4 text-[#d45d8a]" />
                ) : (
                  <Sun className="h-4 w-4 text-[#d45d8a]" />
                )}
                Gợi ý chất liệu & Nhắc nhở thông minh
              </div>
              <p className="text-sm font-medium text-[#2e1a22]">{advisory.clothingTip}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {advisory.reminders.map((rem) => (
                  <span
                    key={rem}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#fde2ec]/90 px-3 py-1 text-xs font-medium text-[#9e3b63]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    {rem}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold text-[#7a5b68]">
                Thử kịch bản thời tiết:
              </span>
              <div className="flex flex-wrap lg:flex-nowrap items-center gap-1.5">
                {WEATHER_PRESETS.map((p) => {
                  const active =
                    weather.temperature_c === p.temp &&
                    Math.abs(weather.rain_probability - p.rain) < 0.05;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() =>
                        setWeather((prev) => ({
                          ...prev,
                          temperature_c: p.temp,
                          rain_probability: p.rain,
                          source: 'manual',
                        }))
                      }
                      className={`whitespace-nowrap rounded-full px-2 xl:px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#d45d8a] text-white'
                          : 'bg-white border border-[#f3d5e1] text-[#7a5b68] hover:border-[#d45d8a]/60'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* LIVE 3D RUNWAY PREVIEW FROM YOUR ACTUAL WARDROBE & WEATHER */}
      {liveHomeLooks.length > 0 && (
        <RunwayLookbookStage
          looks={liveHomeLooks}
          heading="Gợi ý hôm nay."
          subheading={`Top ${liveHomeLooks.length} bộ được xếp hạng trực tiếp từ tủ đồ của bạn theo thời tiết ${weather.temperature_c}°C (${algoVersion}).`}
          ctaLabel="Mở Studio để đo thời gian & chốt bộ"
          onSelectLook={() => setPage('studio')}
          onInspectPiece={() => setPage('wardrobe')}
          autoplayDefault={true}
          compact={true}
        />
      )}

      {/* DUAL MODE HERO CARDS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => setPage('studio')}
          className="group relative cursor-pointer overflow-hidden rounded-[30px] bg-gradient-to-br from-[#de6e9a] via-[#c94f80] to-[#a73a66] p-7 text-white shadow-md shadow-[#d45d8a]/25"
        >
          <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-[#ffd6e6]/30 blur-3xl transition-transform group-hover:scale-125" />
          <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-mono-num uppercase tracking-wider text-white">
                  Chế độ 01 · Thuật toán {algoVersion}
                </span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-bold">
                  Gợi ý Phối đồ từ Tủ có sẵn
                </h2>
                <p className="mt-2 text-sm text-[#ffe8f1] max-w-md leading-relaxed">
                  Lọc đồ đang giặt, chấm điểm theo thời tiết & sự kiện, trả về tối đa 3 bộ tối ưu kèm đồng hồ đo thời gian chốt.
                </p>
              </div>
              <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/95 text-[#c94f80]">
                <Sparkles className="h-6 w-6" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <div className="flex -space-x-3">
                {wardrobe.slice(0, 3).map((item) => (
                  <div
                    key={item.item_id}
                    className="rounded-2xl bg-white p-1 shadow-md border-2 border-[#f8c4d8]"
                  >
                    <GarmentVisual
                      visualType={item.visual_type}
                      swatchHex={item.swatch_hex}
                      accentHex={item.accent_hex}
                      imageUrl={item.image_url}
                      size="sm"
                      animated={false}
                    />
                  </div>
                ))}
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#b83f71] group-hover:bg-[#fff0f6] transition-colors">
                Mở Studio Phối đồ
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => setPage('shopping')}
          className="group relative cursor-pointer overflow-hidden rounded-[30px] border border-[#f3d5e1] bg-white p-7 shadow-xs hover:shadow-md transition-all"
        >
          <div className="absolute -right-14 -bottom-14 h-48 w-48 rounded-full bg-[#fad4e3] blur-3xl opacity-70" />
          <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fde2ec] px-3 py-1 text-[11px] font-mono-num uppercase tracking-wider text-[#c94f80] font-semibold">
                  Chế độ 02 · Affiliate Shopee & TikTok Shop
                </span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-[#2e1a22]">
                  Gợi ý Mua đồ bổ sung tủ
                </h2>
                <p className="mt-2 text-sm text-[#7a5b68] max-w-md leading-relaxed">
                  Phát hiện món còn thiếu trong tủ đồ của bạn để mở khóa thêm hàng chục tổ hợp mới — nhấn vào ảnh chuyển thẳng tới trang mua.
                </p>
              </div>
              <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fce8f0] text-[#c94f80]">
                <ShoppingBag className="h-6 w-6" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {featuredAffiliates.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 rounded-2xl bg-[#fff7fa] border border-[#f3d5e1] px-2.5 py-1.5 min-w-0"
                  >
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="h-8 w-7 rounded-lg object-contain bg-white border border-[#f3d5e1]"
                      />
                    ) : (
                      <span
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{ backgroundColor: p.swatch_hex }}
                      />
                    )}
                    <div className="text-[11px] leading-tight">
                      <div className="font-semibold text-[#2e1a22] max-w-[105px] truncate">{p.name}</div>
                      <div className="text-[#c94f80] font-mono-num font-bold">
                        +{p.extra_outfits_unlocked} bộ mới
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#d45d8a] px-5 py-2.5 text-xs font-bold text-[#c94f80] group-hover:bg-[#d45d8a] group-hover:text-white transition-colors shrink-0">
                Xem gợi ý mua
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* KPI BENTO ROW + QUICK WARDROBE OVERVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="rounded-3xl border border-[#f3d5e1] bg-white p-5">
            <div className="flex items-center justify-between text-[#7a5b68] mb-3">
              <span className="text-xs font-semibold">Tổng tủ đồ số</span>
              <Shirt className="h-4 w-4 text-[#c94f80]" />
            </div>
            <div className="font-mono-num text-3xl font-extrabold text-[#2e1a22]">
              {wardrobe.length}
            </div>
            <div className="mt-1.5 text-xs text-[#7a5b68]">
              {filtered.tops.length} Áo · {filtered.bottoms.length} Quần · {filtered.footwear.length} Giày sẵn
            </div>
          </div>

          <div className="rounded-3xl border border-[#f3d5e1] bg-white p-5">
            <div className="flex items-center justify-between text-[#7a5b68] mb-3">
              <span className="text-xs font-semibold">Đang giặt</span>
              <WashingMachine className="h-4 w-4 text-[#d45d8a]" />
            </div>
            <div className="font-mono-num text-3xl font-extrabold text-[#c94f80]">
              {laundryCount}
            </div>
            <div className="mt-1.5 text-xs text-[#7a5b68]">
              Tự động loại trừ khi gợi ý
            </div>
          </div>

          <div
            onClick={() => setPage('research')}
            className="col-span-2 cursor-pointer rounded-3xl border border-[#f3d5e1] bg-[#fce8f0]/70 p-5 hover:border-[#d45d8a]/60 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9e3b63]">
                <Timer className="h-4 w-4 text-[#d45d8a]" />
                Hiệu suất chọn đồ trung bình (NCKH)
              </div>
              <BarChart3 className="h-4 w-4 text-[#c94f80]" />
            </div>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <div className="font-mono-num text-3xl font-extrabold text-[#b83f71]">
                {avgSec.toFixed(1)} giây
              </div>
              <span className="whitespace-nowrap shrink-0 text-xs font-semibold text-[#c94f80] underline underline-offset-4">
                Xem so sánh v1 vs v2 vs v3 →
              </span>
            </div>
            <p className="mt-1 text-xs text-[#7a5b68]">
              Dựa trên {completedRecs.length} phiên hoàn thành đã ghi nhận trong nhật ký sự kiện.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-[#f3d5e1] bg-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-[#2e1a22]">Cập nhật nhanh trạng thái tủ đồ</h3>
              <p className="text-xs text-[#7a5b68]">
                Nhấn để đánh dấu món đang giặt trước khi vào Studio phối đồ
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPage('wardrobe')}
              className="text-xs font-semibold text-[#c94f80] hover:text-[#9e3b63] cursor-pointer"
            >
              Xem tất cả ({wardrobe.length}) →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {wardrobe.slice(0, 4).map((item) => (
              <motion.button
                key={item.item_id}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => toggleItemAvailable(item.item_id)}
                className={`relative flex flex-col items-center rounded-2xl border p-3 text-center transition-all cursor-pointer ${
                  item.available
                    ? 'border-[#f3d5e1] bg-[#fff7fa] hover:border-[#d45d8a]/50'
                    : 'border-dashed border-[#d45d8a]/60 bg-[#fde2ec]/50 opacity-80'
                }`}
              >
                <span
                  className={`self-end rounded-full px-2 py-0.5 text-[10px] font-bold mb-1 ${
                    item.available
                      ? 'bg-[#fce8f0] text-[#c94f80]'
                      : 'bg-[#f8c8dc] text-[#8f3258]'
                  }`}
                >
                  {item.available ? 'Sẵn sàng' : 'Đang giặt'}
                </span>
                <GarmentVisual
                  visualType={item.visual_type}
                  swatchHex={item.swatch_hex}
                  accentHex={item.accent_hex}
                  imageUrl={item.image_url}
                  size="sm"
                  animated={false}
                />
                <span className="mt-1.5 w-full text-[11px] font-semibold text-[#2e1a22] line-clamp-2 leading-snug">
                  {item.name}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
