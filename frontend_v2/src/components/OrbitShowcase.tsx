import { useStageVisible } from './stageMotion';
import { ProductImage } from './ProductImage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ExternalLink, Plus } from 'lucide-react';

export interface OrbitShoeItem {
  id: string;
  name: string;
  tag: string;
  brand: string;
  priceVnd: number;
  originalPriceVnd?: number;
  subtitle: string;
  image: string;
  platform: 'Shopee' | 'TikTok Shop' | 'Lazada';
  extraOutfits: number;
  affiliateUrl: string;
  sizes: string[];
}

interface OrbitShowcaseProps {
  items: OrbitShoeItem[];
  hasShoe?: (item: OrbitShoeItem, size: string) => boolean;
  onAddToWardrobe?: (item: OrbitShoeItem, size: string) => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const OrbitShowcase: React.FC<OrbitShowcaseProps> = ({ items, onAddToWardrobe, hasShoe }) => {
  const n = items.length;
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('42');
  const [dragging, setDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const visible = useStageVisible(containerRef);
  const wake = useRef(() => {});
  const stageRef = useRef<HTMLDivElement | null>(null);
  const shoeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const ridgeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const ring1Ref = useRef<HTMLDivElement | null>(null);
  const ring2Ref = useRef<HTMLDivElement | null>(null);

  // Orbit physics state (exact critically-damped math from runway-main ShoeOrbit!)
  const vRef = useRef(2.2); // spins gracefully into view on mount
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const dragValRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; startV: number; wheelMode: boolean } | null>(null);
  const activeRef = useRef(-1);

  const wrapD = useCallback(
    (d: number) => {
      let r = ((d % n) + n) % n;
      if (r > n / 2) r -= n;
      return r;
    },
    [n]
  );

  const idxOf = useCallback(
    (x: number) => {
      const i = Math.round(x);
      return ((i % n) + n) % n;
    },
    [n]
  );

  useEffect(() => {
    if (!visible || !n) return;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let lastTs = 0;
    const RN = 40;

    const tick = (ts: number) => {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
      lastTs = ts;

      const goal = draggingRef.current ? dragValRef.current : targetRef.current;
      const smooth = draggingRef.current ? 0.064 : 0.23;
      const omega = 2 / smooth;
      const xStep = omega * dt;
      const e = 1 / (1 + xStep + 0.48 * xStep * xStep + 0.235 * xStep * xStep * xStep);
      const ch = vRef.current - goal;
      const tmp = (velRef.current + omega * ch) * dt;
      velRef.current = (velRef.current - omega * tmp) * e;
      vRef.current = reduceMotion.matches ? goal : goal + (ch + tmp) * e;

      const elBox = stageRef.current;
      if (elBox) {
        const W = elBox.clientWidth || 1000;
        const H = elBox.clientHeight || 560;
        const containerW = containerRef.current?.clientWidth || W;
        const mobile = containerW < 640;
        const tablet = containerW >= 640 && containerW < 1024;

        // Compute arc center & radius strictly inside the active orbital stage box
        // so hero and neighboring shoes are framed whole without edge/bottom clipping.
        const R = mobile
          ? Math.min(W * 0.68, H * 0.88)
          : tablet
            ? Math.min(W * 0.5, H * 0.92)
            : Math.min(W * 0.4, H * 0.78);
        const cx = mobile ? W * 0.5 : tablet ? W * 0.5 : W * 0.69;
        const cy = (mobile ? H * 0.49 : tablet ? H * 0.47 : H * 0.39) + R;
        const heroDeg = mobile ? 90 : tablet ? 90 : 100;
        const stepDeg = mobile ? 31 : tablet ? 23 : 21;
        const fadeStart = mobile ? 0.85 : tablet ? 1.35 : 1.5;
        const fadeSpan = mobile ? 0.7 : tablet ? 0.9 : 0.65;
        const maxVisibleAd = fadeStart + fadeSpan;

        // Position concentric orbital rings
        if (ring1Ref.current) {
          ring1Ref.current.style.width = `${R * 2}px`;
          ring1Ref.current.style.height = `${R * 2}px`;
          ring1Ref.current.style.transform = `translate(${cx - R}px, ${cy - R}px)`;
        }
        if (ring2Ref.current) {
          const r2 = Math.max(40, R - (mobile ? 56 : tablet ? 90 : 120));
          ring2Ref.current.style.width = `${r2 * 2}px`;
          ring2Ref.current.style.height = `${r2 * 2}px`;
          ring2Ref.current.style.transform = `translate(${cx - r2}px, ${cy - r2}px)`;
        }

        // Position each orbiting shoe along the circular arc
        for (let i = 0; i < n; i++) {
          const shoeEl = shoeRefs.current[i];
          if (!shoeEl) continue;
          const d = wrapD(i - vRef.current);
          const ad = Math.abs(d);
          const ang = heroDeg - d * stepDeg;
          const rad = (ang * Math.PI) / 180;
          const x = cx + R * Math.cos(rad);
          const y = cy - R * Math.sin(rad);
          const rot = -(ang - heroDeg) * (mobile ? 0.38 : tablet ? 0.46 : 0.52);
          const sc = mobile
            ? Math.max(0.45, 1 - 0.42 * ad)
            : tablet
              ? Math.max(0.38, 1 - 0.32 * ad)
              : Math.max(0.42, 1 - 0.3 * ad);
          const op = ad >= maxVisibleAd ? 0 : clamp(1 - Math.max(0, ad - fadeStart) / fadeSpan, 0, 1);


          shoeEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -56%) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
          shoeEl.style.opacity = op.toFixed(3);
          shoeEl.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
          shoeEl.style.zIndex = String(100 - Math.round(ad * 10));
          shoeEl.style.pointerEvents = op < 0.18 ? 'none' : 'auto';
        }

        // Draw 3D cylindrical knurled scroll wheel ridges
        const bw = mobile ? Math.min(200, window.innerWidth * 0.43) - 10 : 210;
        const off = vRef.current * 0.9;
        for (let k = 0; k < RN; k++) {
          const ridge = ridgeRefs.current[k];
          if (!ridge) continue;
          let phi = ((k / RN) * Math.PI * 2 + off) % (Math.PI * 2);
          if (phi < 0) phi += Math.PI * 2;
          if (phi > Math.PI) phi -= Math.PI * 2;
          if (Math.abs(phi) >= Math.PI / 2) {
            ridge.style.opacity = '0';
            continue;
          }
          const c = Math.cos(phi);
          const rw = Math.max(1, 5 * c);
          const rx = bw * (0.5 + 0.5 * Math.sin(phi)) - rw / 2;
          ridge.style.transform = `translateX(${rx.toFixed(1)}px) scaleX(${(rw / 4).toFixed(3)})`;
          ridge.style.opacity = (0.25 + 0.75 * c).toFixed(3);
        }

        const curIdx = idxOf(vRef.current);
        if (curIdx !== activeRef.current) {
          activeRef.current = curIdx;
          setActiveIdx(curIdx);
        }
      }

      const moving = Math.abs(goal - vRef.current) > .0003 || Math.abs(velRef.current) > .001;
      raf = !reduceMotion.matches && moving ? requestAnimationFrame(tick) : 0;
    };

    wake.current = () => {
      if (raf) return;
      lastTs = 0;
      raf = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(wake.current);
    if (stageRef.current) resize.observe(stageRef.current);
    reduceMotion.addEventListener('change', wake.current);
    wake.current();
    return () => {
      resize.disconnect();
      reduceMotion.removeEventListener('change', wake.current);
      cancelAnimationFrame(raf);
      wake.current = () => {};
    };
  }, [idxOf, n, wrapD, visible]);

  const stepOrbit = (dir: number) => {
    targetRef.current = Math.round(targetRef.current) + dir;
    wake.current();
  };

  const goToIndex = (i: number) => {
    const d = wrapD(i - targetRef.current);
    targetRef.current = Math.round(targetRef.current + d);
    wake.current();
  };

  const startDrag = (clientX: number, wheelMode: boolean) => {
    draggingRef.current = true;
    setDragging(true);
    dragValRef.current = vRef.current;
    wake.current();
    dragStartRef.current = { x: clientX, startV: vRef.current, wheelMode };
  };

  const moveDrag = (clientX: number) => {
    const st = dragStartRef.current;
    if (!st || !draggingRef.current) return;
    const dx = clientX - st.x;
    const sensitivity = st.wheelMode ? 95 : 190;
    dragValRef.current = st.startV - dx / sensitivity;
    wake.current();
  };

  const endDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    dragStartRef.current = null;
    targetRef.current = Math.round(dragValRef.current);
    wake.current();
  };

  const active = items[activeIdx] || items[0];
  if (!active) return null;
  const size = active.sizes.includes(selectedSize) ? selectedSize : active.sizes[0];
  const isAdded = hasShoe?.(active, size);

  return (
    <section
      ref={containerRef}
      onPointerMove={(e) => moveDrag(e.clientX)}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      className="relative isolate z-0 flex flex-col lg:block lg:h-[640px] rounded-[32px] border border-[#f3d5e1] bg-gradient-to-br from-[#ffffff] via-[#fff7fa] to-[#fbdce8] overflow-hidden shadow-[0_24px_70px_-30px_rgba(212,93,138,0.25)] select-none"
    >
      {/* Orbital Stage: dedicated upper area on <1024px, full editorial canvas on >=1024px */}
      <div
        ref={stageRef}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button[data-shoe-btn]')) return;
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          startDrag(e.clientX, false);
        }}
        className={`relative w-full h-[270px] sm:h-[320px] shrink-0 overflow-hidden touch-pan-y lg:absolute lg:inset-0 lg:h-full z-10 ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Concentric Orbital Hairline Rings */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            ref={ring1Ref}
            className="absolute left-0 top-0 rounded-full border border-[#d45d8a]/22"
          />
          <div
            ref={ring2Ref}
            className="absolute left-0 top-0 rounded-full border border-dashed border-[#d45d8a]/18"
          />
        </div>

        {/* Orbiting Floating Shoes */}
        {items.map((item, idx) => (
          <button
            key={item.id}
            data-shoe-btn="true"
            ref={(el) => {
              shoeRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => goToIndex(idx)}
            tabIndex={idx === activeIdx ? 0 : -1} aria-label={`Xem giày ${item.name}`}
            className="absolute left-0 top-0 w-[190px] sm:w-[245px] lg:w-[270px] xl:w-[290px] border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c94f80] rounded-2xl cursor-pointer will-change-transform"
          >
            <ProductImage
              visualType="sneakers"
              src={item.image}
              alt={item.name}
              draggable={false}
              className="w-full h-auto object-contain drop-shadow-[0_24px_26px_rgba(20,25,23,0.18)] pointer-events-none"
            />
          </button>
        ))}

        {/* Subtle drag hint pill inside upper stage on <1024px */}
        <div className="pointer-events-none absolute bottom-3 right-4 lg:hidden rounded-full bg-white/80 backdrop-blur-xs border border-[#f3d5e1] px-2.5 py-1 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#7a5b68]">
          Vuốt để xoay 3D
        </div>
      </div>

      {/* Product Info + Controls: stacked solid/glass panel on <1024px, editorial overlay on >=1024px */}
      <div className="relative z-20 flex flex-col gap-5 border-t border-[#f3d5e1]/80 bg-white/88 backdrop-blur-md p-5 sm:p-7 lg:pointer-events-none lg:h-full lg:justify-between lg:gap-0 lg:border-t-0 lg:bg-transparent lg:backdrop-blur-none lg:p-9">
        {/* Top-Left Product Title & Price Morph */}
        <div className="lg:pointer-events-auto lg:max-w-[390px] xl:max-w-md">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-2"
            >
              <div className="flex items-center gap-3 font-mono-num text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7a5b68]">
                <span>
                  {String(activeIdx + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                </span>
                <span className="h-px w-8 sm:w-10 bg-[#d45d8a]/45" />
                <span className="text-[#c94f80] truncate">{active.tag}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-[42px] xl:text-5xl font-extrabold tracking-tight text-[#2e1a22] leading-[1.02] uppercase">
                {active.name}
              </h2>

              <div className="flex flex-wrap items-baseline gap-3 pt-0.5">
                <span className="font-mono-num text-xl sm:text-2xl font-bold text-[#c94f80]">
                  {active.priceVnd.toLocaleString('vi-VN')}đ
                </span>
                {active.originalPriceVnd && (
                  <span className="font-mono-num text-sm text-[#7a5b68] line-through">
                    {active.originalPriceVnd.toLocaleString('vi-VN')}đ
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[#7a5b68] max-w-md lg:max-w-xs leading-relaxed">
                {active.subtitle}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href={active.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-b border-[#2e1a22] pb-1 text-xs font-bold text-[#2e1a22] hover:text-[#c94f80] hover:border-[#c94f80] transition-colors"
                >
                  Xem trên {active.platform}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#fce8f0] px-3 py-1 text-[11px] font-bold text-[#c94f80]">
                  Giá tham khảo
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Controls: Arrows + 3D Rose-Gold Knurled Wheel + Quick Size / Add */}
        <div className="flex flex-col gap-5 sm:gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-end lg:gap-4 border-t border-[#f3d5e1]/60 pt-4 lg:border-t-0 lg:pt-0">
          {/* Desktop Left Orbit Arrows */}
          <div className="hidden lg:flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={() => stepOrbit(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f3d5e1] bg-white/90 text-[#2e1a22] hover:bg-[#d45d8a] hover:border-[#d45d8a] hover:text-white transition-colors cursor-pointer"
              aria-label="Giày trước"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => stepOrbit(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f3d5e1] bg-white/90 text-[#2e1a22] hover:bg-[#d45d8a] hover:border-[#d45d8a] hover:text-white transition-colors cursor-pointer"
              aria-label="Giày sau"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <span className="text-[11px] text-[#7a5b68] ml-1 whitespace-nowrap">
              Kéo vòng xoay 3D
            </span>
          </div>

          {/* 3D Tactile Rose-Gold Knurled Scroll Wheel (+ inline arrows on <1024px) */}
          <div className="flex flex-col items-center gap-2 lg:pointer-events-auto">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => stepOrbit(-1)}
                className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#2e1a22] hover:bg-[#d45d8a] hover:border-[#d45d8a] hover:text-white transition-colors cursor-pointer"
                aria-label="Giày trước"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="relative flex flex-col items-center">
                <span className="mb-1.5 h-1.5 w-1.5 rounded-full bg-[#d45d8a]" />
                <div
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    if (!e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    startDrag(e.clientX, true);
                  }}
                  className="relative h-7 w-[min(200px,43vw)] sm:w-[220px] rounded-full bg-[#c94f80]/12 p-1 shadow-[inset_0_0_0_1px_rgba(201,79,128,0.22)] cursor-grab active:cursor-grabbing touch-none"
                >
                  <div
                    className="relative h-full w-full rounded-full overflow-hidden"
                    style={{
                      background:
                        'linear-gradient(180deg, #8b4661 0%, #e49ab6 22%, #fde5ef 42%, #ffffff 50%, #df9ab4 72%, #7b3b55 100%)',
                    }}
                  >
                    <div className="absolute inset-0">
                      {Array.from({ length: 40 }).map((_, k) => (
                        <span
                          key={k}
                          ref={(el) => {
                            ridgeRefs.current[k] = el;
                          }}
                          className="absolute top-0 bottom-0 left-0 w-[2px] will-change-transform"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(74,25,46,0.58), rgba(74,25,46,0.16) 50%, rgba(74,25,46,0.62))',
                          }}
                        />
                      ))}
                    </div>
                    {/* Cylindrical side shading + specular line */}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(74,25,46,0.58) 0%, transparent 20%, rgba(255,255,255,0.12) 50%, transparent 80%, rgba(74,25,46,0.58) 100%)',
                      }}
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-[42%] h-px bg-white/75" />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => stepOrbit(1)}
                className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#2e1a22] hover:bg-[#d45d8a] hover:border-[#d45d8a] hover:text-white transition-colors cursor-pointer"
                aria-label="Giày sau"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex w-[min(200px,43vw)] sm:w-[220px] justify-between font-mono-num text-[10px] uppercase tracking-widest text-[#7a5b68]">
              <span>01</span>
              <span>XOAY QUỸ ĐẠO</span>
              <span>{String(n).padStart(2, '0')}</span>
            </div>
          </div>

          {/* Right: Size Selector & Add to Digital Wardrobe / Buy CTA */}
          <div className="flex flex-col items-stretch sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-end gap-2.5 lg:pointer-events-auto">
            <div className="flex flex-wrap items-center justify-center sm:justify-start lg:justify-end gap-1.5">
              {active.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                    aria-pressed={size === sz} onClick={() => setSelectedSize(sz)}
                  className={`h-9 w-11 rounded-xl border font-mono-num text-xs font-bold transition-all cursor-pointer ${
                      size === sz
                      ? 'border-[#c94f80] bg-[#c94f80] text-white'
                      : 'border-[#f3d5e1] bg-white text-[#2e1a22] hover:border-[#d45d8a]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
            <div className="flex flex-col min-[420px]:flex-row sm:flex-wrap sm:justify-end gap-2 w-full sm:w-auto">
              {onAddToWardrobe && (
                <button
                  type="button"
                  disabled={isAdded}
                  onClick={() => {
                        onAddToWardrobe(active, size);
                  }}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-full px-4 lg:px-5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    isAdded
                      ? 'bg-[#fce8f0] text-[#c94f80] border border-[#d45d8a]/35'
                      : 'bg-[#4a1f33] text-white hover:bg-[#c94f80]'
                  }`}
                >
                  {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  {isAdded ? 'Đã thêm vào tủ đồ số' : 'Thêm thử vào tủ đồ'}
                </button>
              )}
              <a
                href={active.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 transition-opacity shadow-sm"
              >
                Mở trang sàn
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
