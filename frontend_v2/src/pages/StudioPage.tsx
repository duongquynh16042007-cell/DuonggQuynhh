import { ProductImage } from '../components/ProductImage';
import { dialogFocus } from '../components/dialogFocus';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  MessageSquarePlus,
  RefreshCw,
  Send,
  ShoppingBag,
  Sliders,
  Sparkles,
  Star,
  WashingMachine,
  X,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import {
  AlgoVersion,
  Gender,
  Occasion,
  Outfit,
  OutfitContext,
  StyleTag,
  WardrobeItem,
} from '../types/smartOutfit';
import {
  filterItems,
  getWeatherAdvisory,
  OCCASION_LABEL,
  recommendOutfits,
  scoreSingleOutfit,
  STYLE_LABEL,
} from '../engine/recommender';
import { GarmentVisual } from '../components/GarmentVisual';
import { AnimatedWeatherScene } from '../components/AnimatedWeatherScene';
import { AFFILIATE_PRODUCTS } from '../data/mockData';
import { RunwayLookbookStage } from '../components/RunwayLookbookStage';
import { outfitsToRunwayLooks } from '../data/runwayMedia';

type StudioPhase = 'context' | 'mixing' | 'results' | 'completed' | 'abandoned';

const BLIND_LABELS: Record<AlgoVersion, string> = {
  'v1.0': 'Phiên bản A',
  'v2.0': 'Phiên bản B',
  'v3.0': 'Phiên bản C',
};

const QUICK_CHAT_CHIPS = [
  'Muốn tone màu sáng hơn',
  'Đổi sang sneaker năng động',
  'Lịch sự, trang trọng hơn nữa',
  'Tránh áo sơ mi',
  'Ưu tiên đồ ấm áp',
];

const BADGE_MAP = {
  habit: { label: 'Khớp thói quen', bg: 'bg-[#fce8f0] text-[#b83f71]' },
  context: { label: 'Phù hợp ngữ cảnh', bg: 'bg-[#fde2ec] text-[#9e3b63]' },
  trending: { label: 'Xu hướng phối', bg: 'bg-[#f4e8f9] text-[#7c3d96]' },
};

export const StudioPage: React.FC = () => {
  const {
    user,
    wardrobe,
    records,
    weather,
    setWeather,
    algoVersion,
    storageError,
    blindMode,
    toggleItemAvailable,
    confirmItemsWorn,
    logEvent,
    addSelectionRecord,
    updateSelectionFeedback,
    setPage,
  } = useAppStore();

  const userId = user?.participant_id || 'P01';

  const [occasion, setOccasion] = useState<Occasion>('presentation');
  const [stylePref, setStylePref] = useState<StyleTag>(
    user?.favorite_styles?.[0] || 'toi_gian'
  );
  const [gender, setGender] = useState<Gender>(user?.gender || 'male');
  const [showLaundryQuickCheck, setShowLaundryQuickCheck] = useState(false);

  const [phase, setPhase] = useState<StudioPhase>('context');
  const [sessionId, setSessionId] = useState('');
  const startPerfRef = useRef<number | null>(null);
  const mixingTimerRef = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());
  const [frozenContext, setFrozenContext] = useState<OutfitContext | null>(null);

  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [remainingCount, setRemainingCount] = useState(0);
  const [totalValid, setTotalValid] = useState(0);
  const [emptyReason, setEmptyReason] = useState<string | null>(null);
  const [lowOccasionWarn, setLowOccasionWarn] = useState(false);
  const [resultView, setResultView] = useState<'runway' | 'cards'>('runway');

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'ai'; text: string }>>([]);

  const [editingOutfit, setEditingOutfit] = useState<Outfit | null>(null);
  const [editTopId, setEditTopId] = useState('');
  const [editBottomId, setEditBottomId] = useState('');
  const [editFootwearId, setEditFootwearId] = useState('');
  const [lockedSlots, setLockedSlots] = useState<{ top: boolean; bottom: boolean; footwear: boolean }>({
    top: false,
    bottom: false,
    footwear: false,
  });

  const [selectedOutfit, setSelectedOutfit] = useState<Outfit | null>(null);
  const [finalDecisionMs, setFinalDecisionMs] = useState(0);
  const [suitability, setSuitability] = useState(5);
  const [satisfaction, setSatisfaction] = useState(5);
  const [wearConfirmed, setWearConfirmed] = useState(false);
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  const filteredWardrobe = useMemo(() => filterItems(wardrobe, userId), [wardrobe, userId]);
  const advisory = getWeatherAdvisory(weather.temperature_c, weather.rain_probability);
  const tempPct = ((weather.temperature_c - 10) / (38 - 10)) * 100;
  const rainPct = Math.round(weather.rain_probability * 100);

  const { prefCounts, hasHistory } = useMemo(() => {
    const itemsById = new Map<string, WardrobeItem>();
    for (const item of wardrobe) itemsById.set(item.item_id, item);

    const counts = new Map<string, number>();
    for (const rec of records) {
      if (!rec.completed) continue;
      for (const id of rec.item_ids) {
        const item = itemsById.get(id);
        if (!item) continue;
        if (item.color_group !== 'unknown') {
          const k1 = `${item.category}|color|${item.color_group}`;
          counts.set(k1, (counts.get(k1) ?? 0) + 1);
        }
        if (item.formality !== 'unknown') {
          const k2 = `${item.category}|formality|${item.formality}`;
          counts.set(k2, (counts.get(k2) ?? 0) + 1);
        }
      }
    }
    return { prefCounts: counts, hasHistory: counts.size > 0 };
  }, [wardrobe, records]);

  useEffect(() => {
    return () => {
      if (mixingTimerRef.current !== null) {
        window.clearTimeout(mixingTimerRef.current);
        mixingTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!editingOutfit && !chatOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingOutfit) setEditingOutfit(null);
        else if (chatOpen) setChatOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingOutfit, chatOpen]);

  useEffect(() => {
    if (chatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatOpen, chatMessages]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [phase]);

  const clearMixingTimer = () => {
    if (mixingTimerRef.current !== null) {
      window.clearTimeout(mixingTimerRef.current);
      mixingTimerRef.current = null;
    }
  };

  const startSession = () => {
    clearMixingTimer();
    const newSid = `sess_${crypto.randomUUID()}`;
    const nowIso = new Date().toISOString();
    const ctx: OutfitContext = {
      user_id: userId,
      occasion,
      style_preference: stylePref,
      gender,
      temperature_c: weather.temperature_c,
      rain_probability: weather.rain_probability,
      weather_source: weather.source,
      observed_at: nowIso,
      reference_time: nowIso,
    };

    setSessionId(newSid);
    setFrozenContext(ctx);
    setRefreshCount(0);
    setExcludedIds(new Set());
    setChatMessages([
      {
        role: 'ai',
        text: `Đã phân tích ngữ cảnh ${OCCASION_LABEL[occasion]} (${weather.temperature_c}°C). Nếu chưa ưng hoàn toàn, hãy nhập yêu cầu để mình phối lượt mới nhé!`,
      },
    ]);
    setChatOpen(false);
    setSelectedOutfit(null);
    setFeedbackSaved(false);
    setWearConfirmed(false);

    const tStart = performance.now();
    startPerfRef.current = tStart;
    setChatInput('');
    setSatisfaction(5);
    setSuitability(5);

    logEvent(newSid, 'session_started', 0, {
      version: algoVersion,
      blind_mode: blindMode,
      context: ctx,
    });

    setPhase('mixing');

    mixingTimerRef.current = window.setTimeout(() => {
      mixingTimerRef.current = null;
      const res = recommendOutfits(wardrobe, ctx, records, algoVersion, new Set(), 3);
      setOutfits(res.outfits);
      setRemainingCount(res.remainingCount);
      setTotalValid(res.totalValidOutfits);
      setEmptyReason(res.emptyReason);
      setLowOccasionWarn(res.lowOccasionWarning);

      const newExcl = new Set(res.outfits.map((o) => o.outfit_id));
      setExcludedIds(newExcl);

      const nowElapsed = performance.now() - tStart;
      logEvent(newSid, 'recommendations_served', nowElapsed, {
        version: algoVersion,
        outfit_ids: res.outfits.map((o) => o.outfit_id),
        remaining_count: res.remainingCount,
        engine_latency_ms: res.engineLatencyMs,
      });

      setPhase('results');
    }, 650);
  };

  const handleRemix = (customNote?: string) => {
    if (!frozenContext || remainingCount === 0) return;
    const noteText = (customNote ?? '').trim();
    const updatedCtx: OutfitContext = {
      ...frozenContext,
      chat_note: noteText || frozenContext.chat_note,
    };
    setFrozenContext(updatedCtx);

    const nextRefresh = refreshCount + 1;
    setRefreshCount(nextRefresh);
    const nowElapsed = startPerfRef.current ? performance.now() - startPerfRef.current : 0;

    logEvent(sessionId, 'refresh_requested', nowElapsed, {
      refresh_count: nextRefresh,
      chat_note: noteText || null,
    });

    const res = recommendOutfits(wardrobe, updatedCtx, records, algoVersion, excludedIds, 3);
    if (res.outfits.length > 0) {
      setOutfits(res.outfits);
      setRemainingCount(res.remainingCount);
      setEmptyReason(null);
      const merged = new Set(excludedIds);
      res.outfits.forEach((o) => merged.add(o.outfit_id));
      setExcludedIds(merged);

      if (noteText) {
        setChatMessages((prev) => [
          ...prev,
          { role: 'user', text: noteText },
          {
            role: 'ai',
            text: `Đã cập nhật lượt phối #${nextRefresh + 1} theo yêu cầu "${noteText}" (còn ${res.remainingCount} tổ hợp mới chưa xem).`,
          },
        ]);
        setChatInput('');
      }
    } else {
      setRemainingCount(0);
      setEmptyReason('Đã hết lựa chọn mới trong tủ đồ. Bạn có thể chọn trong nhóm hiện tại, chỉnh sửa món hoặc xem gợi ý mua thêm.');
      if (noteText) {
        setChatMessages((prev) => [
          ...prev,
          { role: 'user', text: noteText },
          {
            role: 'ai',
            text: 'Bạn đã xem hết tất cả tổ hợp khả dụng trong tủ đồ cho ngữ cảnh này.',
          },
        ]);
        setChatInput('');
      }
    }
  };

  const handleSelectOutfit = (outfit: Outfit) => {
    clearMixingTimer();
    const decisionMs = startPerfRef.current
      ? Math.round(performance.now() - startPerfRef.current)
      : 0;
    startPerfRef.current = null;
    setChatOpen(false);
    setEditingOutfit(null);
    setFinalDecisionMs(decisionMs);
    setSelectedOutfit(outfit);
    setPhase('completed');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    logEvent(sessionId, 'outfit_selected', decisionMs, {
      outfit_id: outfit.outfit_id,
      score: outfit.score,
      version: algoVersion,
      refresh_count: refreshCount,
    });

    addSelectionRecord({
      session_id: sessionId,
      outfit_id: outfit.outfit_id,
      item_ids: outfit.item_ids,
      version: algoVersion,
      occasion: frozenContext?.occasion || occasion,
      decision_time_ms: decisionMs,
      refresh_count: refreshCount,
      completed: true,
      wear_confirmed: false,
      created_at: new Date().toISOString(),
    });
  };

  const handleAbandon = () => {
    if (phase !== 'results') return;
    clearMixingTimer();
    const decisionMs = startPerfRef.current
      ? Math.round(performance.now() - startPerfRef.current)
      : 0;
    startPerfRef.current = null;
    setChatOpen(false);
    setEditingOutfit(null);
    setFinalDecisionMs(decisionMs);
    setPhase('abandoned');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    logEvent(sessionId, 'session_abandoned', decisionMs, {
      version: algoVersion,
      refresh_count: refreshCount,
      reason: 'user_clicked_end_without_selecting',
    });

    addSelectionRecord({
      session_id: sessionId,
      outfit_id: 'ABANDONED',
      item_ids: ['', '', ''],
      version: algoVersion,
      occasion: frozenContext?.occasion || occasion,
      decision_time_ms: decisionMs,
      refresh_count: refreshCount,
      completed: false,
      wear_confirmed: false,
      created_at: new Date().toISOString(),
    });
  };

  const openEditOutfit = (outfit: Outfit) => {
    setEditingOutfit(outfit);
    setEditTopId(outfit.items.top.item_id);
    setEditBottomId(outfit.items.bottom.item_id);
    setEditFootwearId(outfit.items.footwear.item_id);
    setLockedSlots({ top: false, bottom: false, footwear: false });
  };

  const editedPreviewOutfit: Outfit | null = useMemo(() => {
    if (!editingOutfit || !frozenContext) return null;
    const t = filteredWardrobe.tops.find((i) => i.item_id === editTopId);
    const b = filteredWardrobe.bottoms.find((i) => i.item_id === editBottomId);
    const f = filteredWardrobe.footwear.find((i) => i.item_id === editFootwearId);
    if (!t || !b || !f) return null;
    return scoreSingleOutfit(t, b, f, frozenContext, algoVersion, prefCounts, hasHistory);
  }, [
    editingOutfit,
    frozenContext,
    editTopId,
    editBottomId,
    editFootwearId,
    filteredWardrobe,
    algoVersion,
    prefCounts,
    hasHistory,
  ]);

  const handleSaveFeedback = () => {
    if (!selectedOutfit) return;
    logEvent(sessionId, 'feedback_submitted', finalDecisionMs, {
      suitability,
      satisfaction,
    });
    if (wearConfirmed) {
      confirmItemsWorn(selectedOutfit.item_ids, sessionId);
    }
    updateSelectionFeedback(sessionId, suitability, satisfaction, wearConfirmed);
    setFeedbackSaved(true);
  };

  const missingGroups = [
    !filteredWardrobe.tops.length && 'áo',
    !filteredWardrobe.bottoms.length && 'quần',
    !filteredWardrobe.footwear.length && 'giày',
  ].filter(Boolean);
  const missingProducts = AFFILIATE_PRODUCTS.filter(p =>
    (p.gender === 'unisex' || p.gender === gender) &&
    ((p.category === 'top' && !filteredWardrobe.tops.length) ||
      (p.category === 'bottom' && !filteredWardrobe.bottoms.length) ||
      (p.category === 'footwear' && !filteredWardrobe.footwear.length))
  ).slice(0, 3);

  const versionDisplay = blindMode ? BLIND_LABELS[algoVersion] : algoVersion;

  const studioRunwayLooks = useMemo(
    () =>
      outfitsToRunwayLooks(
        outfits,
        frozenContext?.occasion || occasion,
        frozenContext?.temperature_c ?? weather.temperature_c,
        blindMode,
        versionDisplay
      ),
    [outfits, frozenContext, occasion, weather.temperature_c, blindMode, versionDisplay]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Outfit Studio · Tối đa 3 bộ / lượt
          </span>
          <h1 className="mt-1 text-3xl font-bold text-[#2e1a22]">
            Phối đồ thông minh theo{' '}
            <span className="font-editorial italic text-[#c94f80]">Ngữ cảnh & Thời tiết</span>
          </h1>
        </div>
      </div>

      {phase === 'context' && (
          <motion.div
            key="phase-context"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-8 space-y-5 rounded-[30px] border border-[#f3d5e1] bg-white p-6 sm:p-7 shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                <div className="sm:col-span-8">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#7a5b68] mb-2.5">
                  1. Dịp hôm nay
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['study', 'presentation', 'leisure'] as Occasion[]).map((occ) => {
                      const active = occasion === occ;
                      return (
                        <button
                          key={occ}
                          type="button"
                          aria-pressed={active} onClick={() => setOccasion(occ)}
                          className={`rounded-2xl border px-3 py-3 text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? 'border-[#d45d8a] bg-gradient-to-r from-[#df709b] to-[#c94f80] text-white shadow-xs'
                              : 'border-[#f3d5e1] bg-[#fff7fa] text-[#2e1a22] hover:border-[#d45d8a]/50'
                          }`}
                        >
                          {OCCASION_LABEL[occ]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#7a5b68] mb-2.5">
                    Giới tính phối
                  </label>
                  <div className="grid grid-cols-2 rounded-2xl bg-[#fce8f0] p-1 border border-[#f3d5e1]">
                    {(['male', 'female'] as Gender[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={gender === g} onClick={() => setGender(g)}
                        className={`rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
                          gender === g ? 'bg-[#d45d8a] text-white shadow-xs' : 'text-[#7a5b68]'
                        }`}
                      >
                        {g === 'male' ? '♂ Nam' : '♀ Nữ'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#7a5b68] mb-2.5">
                  2. Phong cách mong muốn
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {(Object.keys(STYLE_LABEL) as StyleTag[]).map((st) => {
                    const active = stylePref === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        aria-pressed={active} onClick={() => setStylePref(st)}
                        className={`flex items-center justify-between rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'border-[#d45d8a] bg-[#fce8f0] text-[#b83f71]'
                            : 'border-[#f3d5e1] bg-[#fff7fa] text-[#2e1a22] hover:bg-white'
                        }`}
                      >
                        <span>{STYLE_LABEL[st]}</span>
                        {active && <Check className="h-3.5 w-3.5 text-[#c94f80]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#7a5b68]">
                    3. Thời tiết
                  </span>
                  <div className="flex gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setWeather({
                          temperature_c: 24,
                          rain_probability: 0.3,
                          city: 'Hà Nội',
                          source: 'api',
                        })
                      }
                      className={`rounded-full px-3 py-1 font-semibold cursor-pointer ${
                        weather.source === 'api'
                          ? 'bg-[#d45d8a] text-white'
                          : 'bg-white border border-[#f3d5e1] text-[#7a5b68]'
                      }`}
                    >
                      Mẫu Hà Nội
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeather((w) => ({ ...w, source: 'manual' }))}
                      className={`rounded-full px-3 py-1 font-semibold cursor-pointer ${
                        weather.source === 'manual'
                          ? 'bg-[#d45d8a] text-white'
                          : 'bg-white border border-[#f3d5e1] text-[#7a5b68]'
                      }`}
                    >
                      Tự điều chỉnh
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs font-semibold mb-1">
                      <span className="whitespace-nowrap text-[#2e1a22]">Nhiệt độ hiện tại</span>
                      <span className="font-mono-num font-bold text-[#c94f80] whitespace-nowrap">
                        {weather.temperature_c}°C
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-[#9e3b63] mb-2 min-h-[16px]">
                      {advisory.tierLabel}
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={38}
                      value={weather.temperature_c}
                      onChange={(e) =>
                        setWeather((w) => ({
                          ...w,
                          temperature_c: Number(e.target.value),
                          source: 'manual',
                        }))
                      }
                      aria-label="Nhiệt độ hiện tại"
                      style={{
                        background: `linear-gradient(to right, #d45d8a 0%, #c94f80 ${tempPct}%, #f5d8e4 ${tempPct}%, #f5d8e4 100%)`,
                      }}
                      className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#c94f80] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#c94f80] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#c94f80] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white"
                    />
                    <div className="flex justify-between text-[10px] font-mono-num text-[#7a5b68] mt-1.5">
                      <span>&lt;16°C Rét</span>
                      <span>16-22°C Lạnh</span>
                      <span>22-32°C Mát</span>
                      <span>&gt;32°C Nóng</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs font-semibold mb-1">
                      <span className="whitespace-nowrap text-[#2e1a22]">Xác suất mưa (3 giờ tới)</span>
                      <span className="font-mono-num font-bold text-[#c94f80] whitespace-nowrap">
                        {rainPct}%
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-[#7a5b68] mb-2 min-h-[16px]">
                      {weather.rain_probability >= 0.55
                        ? 'Khả năng mưa cao — ưu tiên đồ tối màu'
                        : weather.rain_probability >= 0.35
                          ? 'Có thể mưa nhẹ — chọn giày dễ vệ sinh'
                          : 'Trời khô ráo — linh hoạt phối nhiều kiểu'}
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={rainPct}
                      onChange={(e) =>
                        setWeather((w) => ({
                          ...w,
                          rain_probability: Number(e.target.value) / 100,
                          source: 'manual',
                        }))
                      }
                      aria-label="Xác suất mưa 3 giờ tới"
                      style={{
                        background: `linear-gradient(to right, #d45d8a 0%, #c94f80 ${rainPct}%, #f5d8e4 ${rainPct}%, #f5d8e4 100%)`,
                      }}
                      className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#c94f80] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#c94f80] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#c94f80] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white"
                    />
                    <div className="text-[10px] text-[#7a5b68] mt-1.5">
                      Mưa cao sẽ tự động giảm ưu tiên giày trắng &amp; vải dễ thấm
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#f3d5e1] overflow-hidden">
                <button
                  type="button"
                  aria-expanded={showLaundryQuickCheck} onClick={() => setShowLaundryQuickCheck((v) => !v)}
                  className="w-full flex items-center justify-between bg-[#fce8f0]/75 px-4 py-3 text-xs font-semibold text-[#b83f71] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <WashingMachine className="h-4 w-4 text-[#d45d8a]" />
                    Kiểm tra nhanh trạng thái sẵn sàng ({filteredWardrobe.validItems.length}/{wardrobe.length} món sạch)
                  </span>
                  {showLaundryQuickCheck ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                <AnimatePresence>
                  {showLaundryQuickCheck && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="p-3.5 flex flex-wrap gap-2 bg-white"
                    >
                      {wardrobe.map((item) => (
                        <button
                          key={item.item_id}
                          type="button"
                          onClick={() => toggleItemAvailable(item.item_id)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                            item.available
                              ? 'border-[#f0bdd1] bg-[#fce8f0]/65 text-[#b83f71]'
                              : 'border-dashed border-[#d45d8a] bg-[#fde2ec] text-[#9e3b63] line-through'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: item.swatch_hex }}
                          />
                          {item.name}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="lg:col-span-4 lg:sticky lg:top-[88px] flex flex-col gap-5 rounded-[30px] bg-gradient-to-br from-[#de6e9a] via-[#c94f80] to-[#a73a66] p-6 sm:p-7 text-white shadow-md shadow-[#d45d8a]/25 relative overflow-hidden">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#ffd6e6]/30 blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-5">
                <div className="flex items-center gap-3.5">
                  <div className="shrink-0">
                    <AnimatedWeatherScene scene={advisory.scene} size="md" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-mono-num uppercase tracking-wider text-[#ffe4ef]">
                      Lựa chọn của bạn
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-lg sm:text-xl font-bold leading-snug">
                      <span className="whitespace-nowrap">{OCCASION_LABEL[occasion]}</span>
                      <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 font-mono-num text-sm font-bold text-white whitespace-nowrap">
                        {weather.temperature_c}°C
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#ffe8f1]">{STYLE_LABEL[stylePref]}</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-[#ffe8f1]">
                  <div className="flex justify-between">
                    <span>Có thể phối</span>
                    <strong className="font-mono-num text-white">
                      {filteredWardrobe.tops.length * filteredWardrobe.bottoms.length * filteredWardrobe.footwear.length} bộ
                    </strong>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/15 p-3 text-xs text-white">
                  💡 {advisory.reminders[0] || advisory.clothingTip}
                </div>
              </div>

              <div className="relative z-10 space-y-2.5">
                <div className="relative">
                  <span className="absolute inset-0 rounded-2xl bg-white/40 animate-pulse-ring pointer-events-none" />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={startSession}
                    className="relative w-full flex items-center justify-center gap-2 rounded-2xl bg-white py-4 text-sm font-extrabold text-[#b83f71] shadow-lg hover:bg-[#fff0f6] transition-colors cursor-pointer"
                  >
                    <Sparkles className="size-4" />
                    <span>Gợi ý phối đồ</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

      {phase === 'mixing' && (
          <motion.div
            key="phase-mixing"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center justify-center rounded-[32px] border border-[#f3d5e1] bg-white py-20 px-6 text-center shadow-sm"
          >
            <div className="flex items-center gap-4 mb-6">
              {[0, 1, 2].map((slot) => (
                <motion.div
                  key={slot}
                  animate={{ y: [-12, 12, -12], rotate: [-4, 4, -4] }}
                  transition={{ duration: 0.55, delay: slot * 0.1, repeat: Infinity }}
                  className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[#fce8f0] border border-[#f0bdd1]"
                >
                  <Sparkles className="h-8 w-8 text-[#c94f80]" />
                </motion.div>
              ))}
            </div>
            <h2 className="text-xl font-bold text-[#2e1a22]">
              Đang phối đồ cho bạn…
            </h2>
            <p className="mt-1 text-xs text-[#7a5b68] font-mono-num">
              Chọn những món sẵn sàng phù hợp với thời tiết và dịp bạn chọn.
            </p>
          </motion.div>
        )}

      {phase === 'results' && (
          <motion.div
            key="phase-results"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="lg:sticky lg:top-[78px] z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f0bdd1] glass-panel px-4 py-3 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-xs text-[#7a5b68]">
                  {OCCASION_LABEL[frozenContext?.occasion || occasion]} ·{' '}
                  {frozenContext?.temperature_c}°C
                  {totalValid > 0 && <span> · Còn {remainingCount} bộ chưa xem</span>}
                </div>
              </div>

              {outfits.length > 0 && <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl bg-[#fce8f0] p-1 border border-[#f3d5e1] text-[11px] font-bold">
                  <button
                    type="button"
                    aria-pressed={resultView === 'runway'} onClick={() => setResultView('runway')}
                    className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                      resultView === 'runway'
                        ? 'bg-[#c94f80] text-white'
                        : 'text-[#7a5b68] hover:text-[#2e1a22]'
                    }`}
                  >
                    Sàn diễn 3D
                  </button>
                  <button
                    type="button"
                    aria-pressed={resultView === 'cards'} onClick={() => setResultView('cards')}
                    className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                      resultView === 'cards'
                        ? 'bg-[#c94f80] text-white'
                        : 'text-[#7a5b68] hover:text-[#2e1a22]'
                    }`}
                  >
                    {outfits.length} bộ chi tiết
                  </button>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  disabled={remainingCount === 0}
                  onClick={() => setChatOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#df709b] to-[#c94f80] px-4 py-2 text-xs font-bold text-white hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed transition-opacity cursor-pointer"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  Phối lại + Chat yêu cầu
                </motion.button>

                <button
                  type="button"
                  disabled={remainingCount === 0}
                  onClick={() => handleRemix()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#f0bdd1] bg-white px-3.5 py-2 text-xs font-semibold text-[#c94f80] hover:bg-[#fce8f0] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Đổi bộ khác
                </button>

                <button
                  type="button"
                  onClick={handleAbandon}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#f3d5e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#7a5b68] hover:border-[#c94a6a] hover:text-[#c94a6a] transition-colors cursor-pointer"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Kết thúc mà không chọn
                </button>
              </div>}
            </div>

            {emptyReason && (
              <div className="rounded-3xl border border-[#f0bdd1] bg-[#fff3f8] p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-6 w-6 text-[#c94f80] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-[#2e1a22]">
                      {outfits.length === 0
                      ? 'Chưa đủ món để phối thành bộ'
                        : 'Đã hết lựa chọn mới trong tủ đồ'}
                    </h3>
                  <p className="text-sm text-muted mt-1 leading-relaxed">
                    {outfits.length ? emptyReason : `Cần thêm hoặc đánh dấu sẵn sàng: ${missingGroups.join(', ')}.`}
                  </p>
                  </div>
                </div>

                {outfits.length === 0 && (
                  <div className="pt-2 space-y-3">
                    {missingProducts.length > 0 && <>
                    <div className="text-xs font-bold text-[#b83f71]">
                      Một số món tham khảo để bổ sung cho tủ đồ:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {missingProducts.map((prod) => (
                        <div
                          key={prod.id}
                          className="flex items-center gap-3 rounded-2xl border border-[#f3d5e1] bg-white p-3"
                        >
                          {prod.image_url ? (
                            <ProductImage
                              src={prod.image_url}
                              alt={prod.name}
                              className="h-14 w-12 rounded-xl object-contain bg-[#fff7fa] border border-[#f3d5e1] p-1 shrink-0"
                            />
                          ) : (
                            prod.visual_type && (
                              <GarmentVisual
                                visualType={prod.visual_type}
                                swatchHex={prod.swatch_hex}
                                accentHex={prod.accent_hex}
                                size="sm"
                                animated={false}
                              />
                            )
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-[#2e1a22] truncate">{prod.name}</div>
                            <div className="text-[11px] font-mono-num text-[#c94f80] font-bold">
                              Giá mẫu {prod.price_vnd.toLocaleString('vi-VN')}đ · {prod.platform}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    </>}
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button type="button"
                        onClick={() => setPage('wardrobe')}
                        className="rounded-full bg-brand-deep px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Mở tủ đồ
                      </button>
                      <button
                        type="button"
                        onClick={() => setPage('shopping')}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <ShoppingBag className="h-4 w-4" />
                      Xem gợi ý mua đồ
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhase('context')}
                        className="rounded-full border border-[#f3d5e1] bg-white px-5 py-2.5 text-xs font-semibold text-[#2e1a22] cursor-pointer"
                      >
                      Điều chỉnh lựa chọn
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {lowOccasionWarn && outfits.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f0bdd1] bg-[#fce8f0]/70 px-4 py-3 text-xs text-[#9e3b63]">
                <span>
                  Tủ đồ hiện có ít món trang trọng. Bạn có thể tham khảo áo khoác hoặc sơ mi.
                </span>
                <button
                  type="button"
                  onClick={() => setPage('shopping')}
                  className="font-bold underline cursor-pointer"
                >
                  Xem món lẻ nên bổ sung →
                </button>
              </div>
            )}

            {studioRunwayLooks.length > 0 && resultView === 'runway' && (
              <RunwayLookbookStage
                  key={refreshCount}
                  looks={studioRunwayLooks}
                heading="Try the Look."
                  subheading="Chạm vào số trên người mẫu để đổi từng món."
                  ctaLabel="Chọn bộ này"
                onSelectLook={(look) => {
                  const found = outfits.find((o) => o.outfit_id === look.id);
                  if (found) handleSelectOutfit(found);
                }}
                onInspectPiece={(look) => {
                  const found = outfits.find((o) => o.outfit_id === look.id);
                  if (found) openEditOutfit(found);
                }}
                  secondaryActionLabel="Chỉnh sửa từng món"
                onSecondaryAction={(look) => {
                  const found = outfits.find((o) => o.outfit_id === look.id);
                  if (found) openEditOutfit(found);
                }}
                autoplayDefault={false}
              />
            )}

            {outfits.length > 0 && resultView === 'cards' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {outfits.map((outfit, idx) => {
                  const badgeStyle = BADGE_MAP[outfit.badge];

                  return (
                    <motion.div
                      key={`${outfit.outfit_id}-${refreshCount}`}
                      initial={{ opacity: 0, y: 26, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: idx * 0.1,
                        type: 'spring',
                        stiffness: 280,
                        damping: 26,
                      }}
                      whileHover={{ y: -5 }}
                      className="flex flex-col rounded-[30px] border border-[#f3d5e1] bg-white p-5 shadow-xs hover:shadow-xl hover:shadow-[#d45d8a]/12 hover:border-[#d45d8a]/50 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="font-editorial italic text-xl font-bold text-[#d45d8a]">
                            0{idx + 1}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badgeStyle.bg}`}
                          >
                            {badgeStyle.label}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#fff5f9] p-3 mb-4">
                        {[
                          { label: 'Áo', item: outfit.items.top },
                          { label: 'Quần', item: outfit.items.bottom },
                          { label: 'Giày', item: outfit.items.footwear },
                        ].map((slot) => (
                          <div
                            key={slot.label}
                            className="flex flex-col items-center rounded-xl bg-white border border-[#f5dfe8] p-2 text-center"
                          >
                            <span className="text-[9px] font-mono-num uppercase text-[#7a5b68] mb-1">
                              {slot.label}
                            </span>
                            <GarmentVisual
                              visualType={slot.item.visual_type}
                              swatchHex={slot.item.swatch_hex}
                              accentHex={slot.item.accent_hex}
                              name={slot.item.name}
                              imageUrl={slot.item.image_url}
                              size="sm"
                            />
                            <span className="mt-1.5 text-[10px] font-semibold text-[#2e1a22] line-clamp-2 leading-tight">
                              {slot.item.name}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1.5 flex-1">
                        {outfit.reasons.map((r, rIdx) => (
                          <div
                            key={rIdx}
                            className="flex items-start gap-2 text-xs text-[#2e1a22] leading-snug"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#d45d8a] shrink-0 mt-0.5" />
                            <span>{r.replace(' quy tắc S1', '').replace(/ \(giảm nhẹ ưu tiên.*$/, '')}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#f3d5e1] flex items-center gap-2">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          type="button"
                          onClick={() => handleSelectOutfit(outfit)}
                          className="flex-1 flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#df709b] to-[#c94f80] py-3 text-xs font-bold text-white hover:opacity-95 transition-opacity cursor-pointer"
                        >
                          <Check className="h-4 w-4" />
                          Chọn bộ này
                        </motion.button>
                        <button
                          type="button"
                          onClick={() => openEditOutfit(outfit)}
                          className="flex items-center gap-1 rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] px-3.5 py-3 text-xs font-semibold text-[#2e1a22] hover:border-[#d45d8a] hover:text-[#c94f80] transition-colors cursor-pointer"
                            title="Chỉnh sửa các món trong bộ này"
                        >
                          <Sliders className="h-3.5 w-3.5" />
                          Chỉnh sửa
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {phase === 'completed' && selectedOutfit && (
          <motion.div
            key="phase-completed"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto max-w-3xl rounded-[32px] border border-[#f3d5e1] bg-white p-7 sm:p-9 shadow-md space-y-6"
          >
            <div className="text-center space-y-2">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fce8f0] text-[#c94f80]"
              >
                <CheckCircle2 className="h-8 w-8 text-[#c94f80]" />
              </motion.div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#2e1a22]">
                Bạn đã chọn bộ này
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-3xl bg-[#fff7fa] border border-[#f3d5e1] p-4">
              {[selectedOutfit.items.top, selectedOutfit.items.bottom, selectedOutfit.items.footwear].map(
                (item) => (
                  <div key={item.item_id} className="flex flex-col items-center text-center">
                    <GarmentVisual
                      visualType={item.visual_type}
                      swatchHex={item.swatch_hex}
                      accentHex={item.accent_hex}
                      name={item.name}
                      imageUrl={item.image_url}
                      size="md"
                    />
                    <span className="mt-1.5 text-xs font-bold text-[#2e1a22]">{item.name}</span>
                  </div>
                )
              )}
            </div>

            {!feedbackSaved ? (
              <div className="rounded-3xl bg-[#fce8f0]/65 border border-[#f3d5e1] p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#9e3b63]">
                    Đánh giá bộ đồ
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-4 border border-[#f3d5e1]">
                    <div className="text-xs font-semibold text-[#2e1a22] mb-2">
                      1. Bộ đồ có phù hợp với dịp bạn chọn?
                    </div>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          aria-label={`Độ phù hợp ${n} sao`} aria-pressed={suitability === n} onClick={() => setSuitability(n)}
                          className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all cursor-pointer ${
                            suitability >= n
                              ? 'bg-[#c94f80] text-white'
                              : 'bg-[#fff7fa] text-[#7a5b68] border border-[#f3d5e1]'
                          }`}
                        >
                          <Star className={`h-4 w-4 ${suitability >= n ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white p-4 border border-[#f3d5e1]">
                    <div className="text-xs font-semibold text-[#2e1a22] mb-2">
                      2. Bạn hài lòng đến mức nào?
                    </div>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          aria-label={`Mức hài lòng ${n} sao`} aria-pressed={satisfaction === n} onClick={() => setSatisfaction(n)}
                          className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all cursor-pointer ${
                            satisfaction >= n
                              ? 'bg-[#e274a0] text-white'
                              : 'bg-[#fff7fa] text-[#7a5b68] border border-[#f3d5e1]'
                          }`}
                        >
                          <Star className={`h-4 w-4 ${satisfaction >= n ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 rounded-2xl bg-white p-3.5 border border-[#f3d5e1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wearConfirmed}
                    onChange={(e) => setWearConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#c94f80]"
                  />
                  <div className="text-xs">
                    <strong className="text-[#c94f80]">Xác nhận đã mặc bộ này hôm nay</strong>
                    <div className="text-[#7a5b68]">
                          Chúng tôi sẽ giảm ưu tiên các món vừa mặc trong những lần gợi ý tới.
                    </div>
                  </div>
                </label>

                <button
                  type="button"
                  onClick={handleSaveFeedback}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#df709b] to-[#c94f80] py-3.5 text-sm font-bold text-white hover:opacity-95 transition-opacity cursor-pointer"
                >
                      Lưu đánh giá
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#fce8f0] p-4 text-center text-sm font-semibold text-[#9e3b63]">
                    <span role="status">{storageError ? 'Đánh giá chỉ được giữ trong phiên này.' : 'Đã lưu đánh giá.'}</span>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPhase('context')}
                className="rounded-full bg-[#c94f80] px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Phối bộ mới
              </button>
            </div>
          </motion.div>
        )}

      {phase === 'abandoned' && (
          <motion.div
            key="phase-abandoned"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mx-auto max-w-2xl rounded-[32px] border border-[#f3d5e1] bg-white p-8 text-center shadow-sm space-y-5"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fde2ec] text-[#c94f80]">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <div>
              <h2 className="mt-1 text-2xl font-bold text-[#2e1a22]">
                Chưa tìm được bộ đồ ưng ý từ tủ hiện tại?
              </h2>
              <p className="mt-2 text-sm text-[#7a5b68]">
                Bạn có thể phối lại, xem gợi ý mua sắm hoặc quay về trang chủ.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  startPerfRef.current = null;
                  setPhase('context');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-6 py-3 text-xs font-bold text-white cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Phối bộ mới
              </button>
              <button
                type="button"
                onClick={() => setPage('shopping')}
                className="inline-flex items-center gap-2 rounded-full border border-[#d45d8a] bg-[#fff7fa] px-6 py-3 text-xs font-bold text-[#b83f71] hover:bg-[#fce8f0] transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                Xem gợi ý mua
              </button>
              <button
                type="button"
                onClick={() => setPage('home')}
                className="rounded-full border border-[#f3d5e1] bg-white px-6 py-3 text-xs font-semibold text-[#2e1a22] hover:bg-[#fff7fa] transition-colors cursor-pointer"
              >
                Về Trang chủ
              </button>
            </div>
          </motion.div>
        )}

      {/* CHAT REMIX SLIDE-OVER DRAWER (TH2) */}
      <AnimatePresence>
        {chatOpen && phase === 'results' && (
          <div className="fixed inset-0 z-[75] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setChatOpen(false)}
              className="absolute inset-0 bg-[#2e1a22]/40 backdrop-blur-[2px]"
            />
            <motion.aside
              ref={dialogFocus} role="dialog"
              aria-modal="true"
              aria-label="Trợ lý Phối lại"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-[76] flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#f3d5e1]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#f3d5e1] bg-[#fff7fa] px-5 py-4">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-[#2e1a22]">
                    <Sparkles className="h-4 w-4 text-[#d45d8a] shrink-0" />
                    Trợ lý phối đồ
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#7a5b68]">
                  Gợi ý màu sắc, kiểu giày hoặc độ ấm bạn muốn.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Đóng"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#7a5b68] hover:text-[#2e1a22] hover:border-[#d45d8a]/60 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-2.5 bg-[#fffafd]">
                {chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-[#c94f80] text-white'
                          : 'bg-white border border-[#f3d5e1] text-[#2e1a22] shadow-2xs'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <div className="border-t border-[#f3d5e1] bg-white p-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_CHAT_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      disabled={remainingCount === 0}
                      onClick={() => handleRemix(chip)}
                      className="rounded-full border border-[#f3d5e1] bg-[#fff7fa] px-3 py-1 text-[11px] font-medium text-[#b83f71] hover:border-[#d45d8a] hover:bg-[#fce8f0] transition-colors cursor-pointer disabled:opacity-45"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text" aria-label="Yêu cầu phối lại" disabled={!remainingCount}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.nativeEvent.isComposing && chatInput.trim()) handleRemix(chatInput);
                    }}
                    placeholder="Nhập yêu cầu phối lại..."
                    className="flex-1 min-w-0 rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] px-4 py-2.5 text-xs focus:border-[#d45d8a] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!remainingCount || !chatInput.trim()}
                    onClick={() => handleRemix(chatInput)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-[#c94f80] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#b83f71] disabled:opacity-45 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Phối lại
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* TH3 MODAL */}
      <AnimatePresence>
        {editingOutfit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingOutfit(null);
            }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2e1a22]/50 backdrop-blur-xs p-4 overflow-y-auto"
          >
            <motion.div
              ref={dialogFocus} role="dialog"
              aria-modal="true"
              aria-label="Chỉnh sửa từng món trong bộ đồ"
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              className="w-full max-w-3xl rounded-[32px] bg-white p-6 shadow-2xl border border-[#f3d5e1] space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#f3d5e1] pb-4">
                <div>
                  <span className="text-[11px] font-mono-num font-bold uppercase text-[#c94f80]">
                    Chỉnh sửa từng món trong bộ đồ
                  </span>
                  <h3 className="text-lg font-bold text-[#2e1a22]">
                    Giữ lại món bạn thích & hoán đổi món chưa ưng
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingOutfit(null)}
                  aria-label="Đóng"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#7a5b68] hover:text-[#2e1a22] hover:border-[#d45d8a]/60 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(
                  [
                    {
                      key: 'top' as const,
                      label: '01 · Áo',
                      options: filteredWardrobe.tops,
                      value: editTopId,
                      setter: setEditTopId,
                    },
                    {
                      key: 'bottom' as const,
                      label: '02 · Quần',
                      options: filteredWardrobe.bottoms,
                      value: editBottomId,
                      setter: setEditBottomId,
                    },
                    {
                      key: 'footwear' as const,
                      label: '03 · Giày',
                      options: filteredWardrobe.footwear,
                      value: editFootwearId,
                      setter: setEditFootwearId,
                    },
                  ] as const
                ).map((slot) => {
                  const chosen = slot.options.find((o) => o.item_id === slot.value);
                  const isLocked = lockedSlots[slot.key];
                  return (
                    <div
                      key={slot.key}
                      className={`rounded-2xl border p-3.5 space-y-3 ${
                        isLocked ? 'border-[#d45d8a] bg-[#fce8f0]/65' : 'border-[#f3d5e1] bg-[#fff7fa]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#2e1a22]">{slot.label}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setLockedSlots((prev) => ({ ...prev, [slot.key]: !prev[slot.key] }))
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                            isLocked ? 'bg-[#c94f80] text-white' : 'bg-white text-[#7a5b68] border border-[#f3d5e1]'
                          }`}
                        >
                          <Lock className="h-2.5 w-2.5" />
                          {isLocked ? 'Đã khóa' : 'Khóa'}
                        </button>
                      </div>

                      {chosen && (
                        <div className="flex justify-center py-1">
                          <GarmentVisual
                            visualType={chosen.visual_type}
                            swatchHex={chosen.swatch_hex}
                            accentHex={chosen.accent_hex}
                            name={chosen.name}
                            imageUrl={chosen.image_url}
                            size="sm"
                          />
                        </div>
                      )}

                      <select
                          aria-label={slot.label} disabled={isLocked}
                        value={slot.value}
                        onChange={(e) => slot.setter(e.target.value)}
                        className="w-full rounded-xl border border-[#f3d5e1] bg-white px-2.5 py-2 text-xs disabled:opacity-60"
                      >
                        {slot.options.map((opt: WardrobeItem) => (
                          <option key={opt.item_id} value={opt.item_id}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              {editedPreviewOutfit && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#fce8f0]/75 px-4 py-3 text-xs">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingOutfit(null)}
                      className="rounded-full border border-[#f3d5e1] bg-white px-4 py-2 font-semibold text-[#7a5b68] cursor-pointer"
                    >
                      Đóng
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const finalChoice = editedPreviewOutfit;
                        setEditingOutfit(null);
                        handleSelectOutfit(finalChoice);
                      }}
                      className="rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-5 py-2 font-bold text-white hover:opacity-95 cursor-pointer"
                    >
                      Chốt bộ sau khi chỉnh sửa
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
