import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Edit3, Sparkles, WashingMachine } from 'lucide-react';

export interface RailGarmentItem {
  id: string;
  name: string;
  subtitle: string;
  categoryLabel: string;
  sideImage: string;
  frontImage: string;
  available: boolean;
  tagText: string;
  metaText: string;
}

interface WardrobeRailStageProps {
  items: RailGarmentItem[];
  onSelectGarment?: (item: RailGarmentItem) => void;
  onToggleAvailable?: (id: string) => void;
  onConfirmWorn?: (id: string) => void;
}

const isOpaquePhoto = (url: string) =>
  /\.(jpe?g|bmp)(\?|$)/i.test(url) ||
  url.startsWith('data:image/jpeg') ||
  url.includes('/fashion-dataset/');

export const WardrobeRailStage: React.FC<WardrobeRailStageProps> = ({
  items,
  onSelectGarment,
  onToggleAvailable,
  onConfirmWorn,
}) => {
  const [liveIdx, setLiveIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const rackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dragRef = useRef<{ down: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    down: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });
  const [dragging, setDragging] = useState(false);

  // Subtle ambient breeze + pendulum swing physics (inspired by runway-main Hand Rail Pro!)
  useEffect(() => {
    let raf = 0;
    const phases = items.map((_, i) => i * 1.15);

    const loop = (t: number) => {
      const sec = t / 1000;
      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const isLive = liveIdx === idx;
        const breeze = isLive ? 0 : Math.sin(sec * 1.45 + phases[idx]) * 1.35;
        el.style.setProperty('--sw', `${breeze.toFixed(2)}deg`);
      });
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [items, liveIdx]);

  const activeItem = items[liveIdx ?? selectedIdx] || items[0];

  const handleMouseDown = (e: React.MouseEvent) => {
    const rack = rackRef.current;
    if (!rack) return;
    dragRef.current = {
      down: true,
      startX: e.pageX,
      scrollLeft: rack.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rack = rackRef.current;
    if (!rack || !dragRef.current.down) return;
    const dx = e.pageX - dragRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragRef.current.moved = true;
      setDragging(true);
    }
    if (dragRef.current.moved) {
      rack.scrollLeft = dragRef.current.scrollLeft - dx;
    }
  };

  const handleMouseUp = () => {
    dragRef.current.down = false;
    setTimeout(() => setDragging(false), 40);
  };

  return (
    <section className="relative isolate z-0 rounded-[32px] border border-[#f3d5e1] bg-gradient-to-b from-white via-[#fff8fb] to-[#fce8f0] overflow-hidden shadow-[0_20px_60px_-30px_rgba(212,93,138,0.22)]">
      {/* Editorial Header */}
      <div className="px-6 sm:px-9 pt-7 pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 font-mono-num text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7a5b68]">
            <span>SÀO TREO TỦ ĐỒ 3D</span>
            <span className="h-3 w-px bg-[#e7b8ca]" />
            <span className="text-[#c94f80] md:hidden">CHẠM MÓC ĐỂ XOAY</span>
            <span className="hidden md:inline text-[#c94f80]">DI CHUỘT ĐỂ XOAY MÓC TREO</span>
          </div>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#2e1a22] tracking-tight">
            Tủ đồ treo tương tác{' '}
            <span className="font-editorial italic font-semibold text-[#c94f80]">
              như chạm ngoài đời thực.
            </span>
          </h2>
        </div>
        <div className="text-xs text-[#7a5b68]">
          <span className="md:hidden">
            Chạm móc để xoay mặt trước · Vuốt ngang để lướt sào đồ
          </span>
          <span className="hidden md:inline">
            Rê chuột qua từng móc để xoay mặt trước 90° · Kéo ngang để lướt sào đồ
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
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`relative flex items-start justify-start lg:justify-center gap-2 sm:gap-3 overflow-x-auto px-6 sm:px-8 pt-[6px] pb-4 select-none ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ scrollbarWidth: 'none' }}
        >
          {items.map((item, idx) => {
            const isOpen = liveIdx === idx;
            const sideIsOpaque = isOpaquePhoto(item.sideImage);
            const frontIsOpaque = isOpaquePhoto(item.frontImage);
            const hasWhiteBg = sideIsOpaque || frontIsOpaque;
            const sameImage = item.sideImage === item.frontImage;

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={item.name}
                aria-pressed={selectedIdx === idx}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                onMouseEnter={() => {
                  if (!dragging) {
                    setLiveIdx(idx);
                    setSelectedIdx(idx);
                  }
                }}
                onMouseLeave={() => setLiveIdx(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedIdx(idx);
                    setLiveIdx((cur) => (cur === idx ? null : idx));
                    onSelectGarment?.(item);
                  }
                }}
                onClick={() => {
                  if (dragRef.current.moved) return;
                  setSelectedIdx(idx);
                  setLiveIdx((cur) => (cur === idx ? null : idx));
                  onSelectGarment?.(item);
                }}
                className={`relative flex-none flex flex-col items-center cursor-pointer origin-top focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d45d8a] focus-visible:ring-offset-2 rounded-xl ${
                  hasWhiteBg ? 'mix-blend-multiply' : ''
                }`}
                style={{
                  width: isOpen ? '220px' : '96px',
                  marginLeft: isOpen ? '14px' : '0px',
                  marginRight: isOpen ? '14px' : '0px',
                  zIndex: isOpen ? 30 : 10,
                  transform: 'rotate(var(--sw, 0deg))',
                  transition:
                    'width 540ms cubic-bezier(.25,.46,.45,.94), margin 540ms cubic-bezier(.25,.46,.45,.94)',
                }}
              >
                {/* Hanger Garment Frame (Side Profile -> Crossfades & Turns 90deg to Front View!) */}
                <div
                  className={`relative w-full h-[270px] sm:h-[315px] origin-top ${
                    !item.available ? 'brightness-95 saturate-50 grayscale-[55%]' : ''
                  }`}
                >
                  {/* Minimal metallic hanger hook for flat-lay studio photos without a photographed hanger */}
                  {hasWhiteBg && (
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
                      <svg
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
                      </svg>
                    </div>
                  )}

                  {sameImage && hasWhiteBg ? (
                    <img
                      src={item.frontImage}
                      alt={item.name}
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-contain object-top pt-[54px] px-1.5 pb-4 transition-transform duration-500 ease-out pointer-events-none"
                      style={{
                        transform: isOpen ? 'scale(1.03)' : 'scale(0.95)',
                      }}
                    />
                  ) : (
                    <>
                      {/* Side-profile hanging view (pos=0) */}
                      <img
                        src={item.sideImage}
                        alt={`${item.name} nhìn nghiêng`}
                        draggable={false}
                        className={`absolute inset-0 h-full w-full object-contain object-top transition-all duration-500 ease-out pointer-events-none ${
                          sideIsOpaque ? 'pt-[54px] px-1 pb-4' : ''
                        }`}
                        style={{
                          opacity: isOpen ? 0 : 1,
                          transform: isOpen
                            ? 'scaleX(1.35) rotateY(-65deg)'
                            : 'scaleX(1) rotateY(0deg)',
                        }}
                      />

                      {/* Full front-facing view (pos=1) */}
                      <img
                        src={item.frontImage}
                        alt={item.name}
                        draggable={false}
                        className={`absolute inset-0 h-full w-full object-contain object-top transition-all duration-500 ease-out pointer-events-none ${
                          frontIsOpaque
                            ? 'pt-[54px] px-1.5 pb-4'
                            : 'drop-shadow-[0_18px_20px_rgba(20,25,23,0.14)]'
                        }`}
                        style={{
                          opacity: isOpen ? 1 : 0,
                          transform: isOpen
                            ? 'scale(1.02) rotateY(0deg)'
                            : 'scaleX(0.45) rotateY(65deg)',
                        }}
                      />
                    </>
                  )}

                  {/* Dangling 3D Atelier Swing Hangtag (from runway-main .sr-tag!) */}
                  <div
                    className="pointer-events-none absolute left-1/2 top-[22px] z-30 origin-top transition-transform duration-500"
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
                </div>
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
              <img
                src={activeItem.frontImage}
                alt={activeItem.name}
                className={`h-full w-full object-contain ${
                  isOpaquePhoto(activeItem.frontImage) ? 'mix-blend-multiply' : ''
                }`}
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
            {onToggleAvailable && (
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
            {onConfirmWorn && (
              <button
                type="button"
                onClick={() => onConfirmWorn(activeItem.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#f3d5e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#2e1a22] hover:border-[#d45d8a] cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#c94f80]" />
                Đã mặc hôm nay
              </button>
            )}
            {onSelectGarment && (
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
