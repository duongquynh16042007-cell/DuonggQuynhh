import { advance, useStageVisible } from './stageMotion';
import type { GarmentVisualType } from '../types/smartOutfit';
import { ProductImage } from './ProductImage';
import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Edit3, WashingMachine } from 'lucide-react';

export interface RailGarmentItem {
  id: string;
  name: string;
  subtitle: string;
  categoryLabel: string;
  frontImage?: string;
  visualType: GarmentVisualType;
  available: boolean;
  tagText: string;
  metaText: string;
  previewOnly?: boolean;
}

const garmentSize = 'clamp(142px, calc((100cqw - 136px) / 7), 206px)';

interface WardrobeRailStageProps {
  items: RailGarmentItem[];
  onSelectGarment?: (item: RailGarmentItem) => void;
  onToggleAvailable?: (id: string) => void;
  onConfirmWorn?: (id: string) => void;
}

export const WardrobeRailStage: React.FC<WardrobeRailStageProps> = ({
  items,
  onSelectGarment,
  onToggleAvailable,
  onConfirmWorn,
}) => {
  const reducedMotion = useReducedMotion();
  const [liveIdx, setLiveIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const rackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const visible = useStageVisible(rackRef, items.length);
  const dragRef = useRef<{ id: number; startX: number; scrollLeft: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const [dragging, setDragging] = useState(false);
  const itemKey = items.map(i => i.id).join('|');
  const impulse = useRef((_: number) => {});
  useEffect(() => {
    const rack = rackRef.current;
    const nodes = itemRefs.current;
    if (!rack || !visible || reducedMotion) return;
    const springs = nodes.map(() => ({ position: 0, velocity: 0 }));
    let last = 0, raf = 0, previous = rack.scrollLeft;
    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      let moving = false;
      nodes.forEach((node, i) => {
        if (!node || !springs[i]) return;
        const state = springs[i] = advance(springs[i].position, springs[i].velocity, 0, dt, 77, 8.6);
        node.style.setProperty('--sw', state.position.toFixed(2) + 'deg');
        if (state.position || state.velocity) moving = true;
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    impulse.current = (amount: number) => {
      springs.forEach((state, i) => {
        state.velocity = Math.max(-46, Math.min(46, state.velocity + amount * (1 - i % 4 * .09)));
      });
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    };
    const onScroll = () => {
      const delta = rack.scrollLeft - previous;
      previous = rack.scrollLeft;
      impulse.current(-delta * .75);
    };
    rack.addEventListener('scroll', onScroll, { passive: true });
    impulse.current(9);
    return () => {
      rack.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      impulse.current = () => {};
      nodes.forEach(node => node?.style.removeProperty('--sw'));
    };
  }, [itemKey, visible, reducedMotion]);

  const activeItem = items[liveIdx ?? selectedIdx] || items[0];

  const beginDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    ignoreClick.current = false;
    if (e.pointerType === 'touch' || !e.isPrimary || e.button !== 0) return;
    dragRef.current = { id: e.pointerId, startX: e.clientX, scrollLeft: e.currentTarget.scrollLeft, moved: false };
  };
  const drag = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragRef.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.startX;
    if (!start.moved && Math.abs(dx) > 6) {
      start.moved = true;
      ignoreClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    if (start.moved) e.currentTarget.scrollLeft = start.scrollLeft - dx;
  };
  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.id !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };

  return (
    <section style={{ containerType: 'inline-size' }} className="relative isolate z-0 rounded-[32px] border border-[#f3d5e1] bg-gradient-to-b from-white via-[#fff8fb] to-[#fce8f0] overflow-hidden shadow-[0_20px_60px_-30px_rgba(212,93,138,0.22)]">
      {/* Editorial Header */}
      <div className="px-6 sm:px-9 pt-7 pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 font-mono-num text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7a5b68]">
            <span>SÀO TREO TỦ ĐỒ 3D</span>
          </div>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#2e1a22] tracking-tight">
            Tủ đồ treo tương tác
          </h2>
        </div>
        <div className="text-xs text-[#7a5b68]">
          <span className="md:hidden">
            Chạm móc để xoay mặt trước · Vuốt ngang để lướt sào đồ
          </span>
          <span className="hidden md:inline">
            Kéo ngang để xem thêm
          </span>
        </div>
      </div>

      {/* METALLIC WARDROBE ROD & HANGING GARMENTS */}
      <div className="relative pt-4 pb-6">
        {/* Brushed Rose-Gold Steel Rod (placed before rack so hangers paint cleanly over it) */}
        <div
          className="pointer-events-none absolute top-[18px] inset-x-0 h-[8px] shadow-[0_4px_12px_rgba(158,59,99,0.2)]"
          style={{
            background:
              'linear-gradient(180deg, #9a6076 0%, #f2cad8 28%, #ffffff 48%, #d494ad 75%, #7c445a 100%)',
          }}
        />
        {/* Wall mount brackets */}
        <div className="pointer-events-none absolute top-[12px] left-5 h-5 w-3 rounded-sm bg-[#7c445a]" />
        <div className="pointer-events-none absolute top-[12px] right-5 h-5 w-3 rounded-sm bg-[#7c445a]" />

        {/* Horizontal Interactive Rack (no z-index stacking trap so mix-blend-multiply works cleanly on white-bg JPGs!) */}
        <div
          ref={rackRef}
          onPointerDown={beginDrag}
          onPointerMove={drag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={finishDrag}
          onPointerLeave={e => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) finishDrag(e); }}
          className={`relative flex items-start justify-start lg:justify-center-safe gap-0.5 overflow-x-auto pt-[6px] pb-4 select-none ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ scrollbarWidth: 'none', paddingInline: `calc(${garmentSize} * 0.24)` }}
        >
          {items.map((item, idx) => {
            const isOpen = liveIdx === idx;
            const trousers = item.categoryLabel === 'Quần';

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={item.previewOnly ? item.name + ' · Mẫu' : item.name}
                aria-pressed={selectedIdx === idx}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                onPointerEnter={e => {
                  if (!dragging && e.pointerType === 'mouse') {
                    impulse.current(idx >= selectedIdx ? 12 : -12);
                    setLiveIdx(idx);
                    setSelectedIdx(idx);
                  }
                }}
                onPointerLeave={e => { if (!dragging && e.pointerType === 'mouse') setLiveIdx(null); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedIdx(idx);
                    setLiveIdx((cur) => (cur === idx ? null : idx));
                    if (!item.previewOnly) onSelectGarment?.(item);
                  }
                }}
                onClick={() => {
                  if (ignoreClick.current) return;
                  setSelectedIdx(idx);
                  setLiveIdx((cur) => (cur === idx ? null : idx));
                  if (!item.previewOnly) onSelectGarment?.(item);
                }}
                className="relative flex-none flex flex-col items-center cursor-pointer origin-top focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d45d8a] focus-visible:ring-offset-2 rounded-xl mix-blend-multiply"
                style={{
                  // Trousers have wider transparent margins. Narrow only their slot.
                  width: trousers ? `calc(${garmentSize} * 0.78)` : garmentSize,
                  zIndex: isOpen ? 30 : 10,
                  transform: 'rotate(var(--sw, 0deg))',
                }}
              >
                {/* Use the same full garment on the hanger and in its detail preview. */}
                <motion.div
                  initial={false}
                  style={{ width: garmentSize, height: `calc(70px + ${garmentSize} * 1.35)` }}
                  animate={{ rotateY: isOpen && !reducedMotion ? [0, -14, 0] : 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.42, ease: 'easeOut' }}
                  className={`relative flex-none origin-top ${
                    !item.available ? 'brightness-95 saturate-50 grayscale-[55%]' : ''
                  }`}
                >
                  {/* Minimal metallic hanger hook for flat-lay studio photos without a photographed hanger */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center"
                  >
                    <div
                      className="w-[3px] h-11 rounded-b-full"
                      style={{
                        background:
                          'linear-gradient(90deg, #6f4b5a 0%, #f3d5e1 45%, #8b5a6d 100%)',
                      }}
                    />
                    {trousers ? <svg viewBox="0 0 120 34" className="-mt-1 h-7 w-24 text-[#7c4d3a]" fill="currentColor">
                      <path d="M60 3v21M10 24h100" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                      <rect x="21" y="19" width="9" height="15" rx="2" />
                      <rect x="90" y="19" width="9" height="15" rx="2" />
                    </svg> : <svg
                      viewBox="0 0 120 34"
                      className="-mt-1 h-7 w-24 text-[#7c4d3a]"
                      fill="none"
                    >
                      <path
                        d="M60 4 L12 30 Q6 33 14 33 L106 33 Q114 33 108 30 Z"
                        stroke="currentColor"
                        strokeWidth="4.5"
                        strokeLinejoin="round"
                        fill="#8a5640"
                        fillOpacity="0.18"
                      />
                    </svg>}
                  </div>

                  <ProductImage
                    src={item.frontImage}
                    visualType={item.visualType}
                    alt={item.name}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-contain object-top mix-blend-multiply pt-[58px] motion-safe:transition-transform motion-safe:duration-500 ease-out pointer-events-none"
                    style={{
                      transformOrigin: '50% 74px',
                      transform: isOpen ? 'scale(1.44)' : 'scale(1)',
                    }}
                  />

                  {/* Dangling 3D Atelier Swing Hangtag (from runway-main .sr-tag!) */}
                  <div
                    className="pointer-events-none absolute left-1/2 top-[22px] z-30 origin-top motion-safe:transition-transform motion-safe:duration-500"
                    style={{
                      transform: isOpen
                        ? 'translateX(28px) rotate(-8deg)'
                        : 'translateX(4px) rotate(-18deg)',
                    }}
                  >
                    <div className="mx-auto h-6 w-[1px] bg-[#594b3b]/60" />
                    <div
                      className={`relative -mt-0.5 rounded-[4px] px-2 py-1 text-[9px] font-mono-num font-bold uppercase tracking-wider shadow-md border ${
                        item.available
                          ? 'bg-[#fff7fa] text-[#c94f80] border-[#f3c6d7]'
                          : 'bg-[#fde2ec] text-[#9e3b63] border-[#e49ab6]'
                      }`}
                    >
                      <span className="block mx-auto mb-0.5 h-1 w-1 rounded-full bg-black/30" />
                      {item.available ? item.tagText : 'GIẶT'}
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Editorial Peek Bar (synced live with hovered/tapped garment) */}
      {activeItem && (
        <div className="border-t border-[#f3d5e1] bg-white/95 px-6 sm:px-9 py-4 flex flex-wrap items-center justify-between gap-4">
          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-[#f3d5e1] p-1 overflow-hidden">
              <ProductImage
                src={activeItem.frontImage}
                visualType={activeItem.visualType}
                alt={activeItem.name}
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#2e1a22]">{activeItem.name}</span>
                <span className="rounded-full bg-[#fce8f0] px-2.5 py-0.5 text-[10px] font-mono-num font-bold text-[#c94f80]">
                  {activeItem.categoryLabel}
                </span>
              </div>
              <div className="text-xs text-[#7a5b68] mt-0.5">
                {activeItem.subtitle} · {activeItem.metaText}
              </div>
            </div>
          </motion.div>

          <div className="flex flex-wrap items-center gap-2">
            {!activeItem.previewOnly && onToggleAvailable && (
              <button
                type="button"
                onClick={() => onToggleAvailable(activeItem.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeItem.available
                    ? 'bg-[#fce8f0] text-[#c94f80] hover:bg-[#d45d8a] hover:text-white'
                    : 'bg-[#fde2ec] text-[#9e3b63]'
                }`}
              >
                <WashingMachine
                  className={`h-3.5 w-3.5 ${!activeItem.available ? 'animate-spin-slow' : ''}`}
                />
                {activeItem.available ? 'Đang sẵn sàng' : 'Đang giặt (Bật lại)'}
              </button>
            )}
            {!activeItem.previewOnly && onConfirmWorn && (
              <button
                type="button"
                onClick={() => onConfirmWorn(activeItem.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#f3d5e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#2e1a22] hover:border-[#d45d8a] cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#c94f80]" />
                Đã mặc hôm nay
              </button>
            )}
            {!activeItem.previewOnly && onSelectGarment && (
              <button
                type="button"
                onClick={() => onSelectGarment(activeItem)}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Chỉnh thuộc tính
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
