import { advance, useStageVisible } from './stageMotion';
import { ProductImage } from './ProductImage';
import { dialogFocus } from './dialogFocus';
import React, { useLayoutEffect, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Expand,
  Pause,
  Play,
  Plus,
  X,
} from 'lucide-react';

import { GarmentVisual } from './GarmentVisual';
import { GarmentVisualType } from '../types/smartOutfit';

export interface RunwayPiece {
  id: string;
  slotLabel: string; // e.g. "Áo · Smart Casual"
  name: string;
  subtitle: string;
  image?: string;
  visualType?: GarmentVisualType;
  swatchHex: string;
  pinX: number; // % from left on model image
  pinY: number; // % from top on model image
  tag?: string;
}

export interface RunwayLook {
  id: string;
  indexLabel: string; // "01"
  title: string;
  occasionTag: string;
  weatherTag: string;
  scoreLabel: string;
  decisionTimeLabel?: string;
  versionLabel: string;
  modelImage: string;
  summaryNote: string;
  pieces: [RunwayPiece, RunwayPiece, RunwayPiece];
}

interface RunwayLookbookStageProps {
  looks: RunwayLook[];
  heading?: string;
  subheading?: string;
  ctaLabel?: string;
  onSelectLook?: (look: RunwayLook) => void;
  onInspectPiece?: (look: RunwayLook, piece: RunwayPiece) => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: (look: RunwayLook) => void;
  autoplayDefault?: boolean;
  compact?: boolean;
}

interface SimActor {
  idx: number;
  x: number;
  v: number;
  g: number;
  prev: number;
  trip: boolean;
  from: number;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const RunwayLookbookStage: React.FC<RunwayLookbookStageProps> = ({
  looks,
  heading = 'Thử Phong Cách.',
  subheading = 'Chạm vào ghim trên người mẫu hoặc kéo ngang sàn diễn để khám phá từng món đồ phối sẵn.',
  ctaLabel = 'Chọn trọn bộ này',
  onSelectLook,
  onInspectPiece,
  secondaryActionLabel,
  onSecondaryAction,
  autoplayDefault = true,
  compact = false,
}) => {
  const n = looks.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'classic' | 'ring'>('classic');
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(() => autoplayDefault && n > 1 && !reduced);
  const [hovering, setHovering] = useState(false);
  const [detail, setDetail] = useState<RunwayPiece | null>(null);
  const inspect = (look: RunwayLook, piece: RunwayPiece) => {
    setPlaying(false);
    if (onInspectPiece) onInspectPiece(look, piece);
    else {
      setDetail(piece);
      setZoomOpen(true);
    }
  };
  const [hotPin, setHotPin] = useState<number | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const cursor = useRef<HTMLDivElement>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const visible = useStageVisible(stageRef, n);
  const actorElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const simRef = useRef<SimActor[]>([]);
  const targetRef = useRef(0);
  const curRingRef = useRef(-1.05);
  const velRingRef = useRef(0);
  const viewModeRef = useRef(viewMode);
  const draggingRef = useRef(false);
  const dragMetaRef = useRef<{
    id: number;
    x: number;
    t: number;
    moved: boolean;
    samples: Array<{ x: number; time: number }>;
  } | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef(0);

  viewModeRef.current = viewMode;

  const mod = useCallback((i: number) => ((i % n) + n) % n, [n]);
  const looksSignature = useMemo(() => looks.map((l) => l.id).join('|'), [looks]);

  // Critically-damped physics render loop (adapted directly from runway-main)
  const renderFrame = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || n === 0) return;
    const W = stage.clientWidth || 720;
    const H = stage.clientHeight || 520;
    const mobile = W < 640;
    const mode = viewModeRef.current;

    if (mode === 'classic') {
      const Cl = mobile
        ? { ax: 0.34, ay: 18, sx: 0.24, sy: 26, sr: 0.77, ex: 0.48, d: Math.min(4, n) }
        : { ax: 0.34, ay: 22, sx: 0.145, sy: 48, sr: 0.77, ex: 0.38, d: Math.min(5, n) };

      for (const s of simRef.current) {
        const el = actorElsRef.current[s.idx];
        if (!el) continue;

        let k = s.x;
        let e = -1;
        if (s.trip) {
          const goal = s.prev;
          const fwd = goal > s.from;
          const u = clamp(Math.abs(s.x - s.from) / (Math.abs(goal - s.from) || 1), 0, 1);
          if (fwd) {
            if (u < 0.5) e = u * 2 * 1.4;
            else k = goal + (1 - u) * 2;
          } else {
            if (u < 0.5) k = s.from + u * 2;
            else e = (1 - u) * 2 * 1.4;
          }
        } else if (k < 0) {
          e = Math.min(-k, 1.4);
        }

        let x: number;
        let bottom: number;
        let sc: number;
        let op: number;
        let blur = 0;
        let z: number;

        if (e >= 0) {
          x = W * (Cl.ax - Cl.ex * e);
          bottom = Cl.ay - 18 * e;
          sc = 1 + 0.14 * e;
          op = Math.max(0, 1 - e * 1.15);
          blur = 4.2 * Math.min(e, 1);
          z = 35;
        } else {
          x = W * (Cl.ax + Cl.sx * k);
          bottom = Cl.ay + Cl.sy * k;
          sc = Math.pow(Cl.sr, k);
          op =
            k <= Cl.d - 1
              ? Math.max(0.22, 1 - 0.14 * k)
              : Math.max(0, (1 - 0.14 * (Cl.d - 1)) * (Cl.d - k));
          blur = k < 0.06 ? 0 : Math.min(k * 1.05, 3.6);
          z = Math.max(1, 30 - Math.round(k * 5));
        }

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(-bottom).toFixed(1)}px, 0) translateX(-50%) scale(${sc.toFixed(4)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(z);
        el.style.filter = blur > 0.08 ? `blur(${blur.toFixed(1)}px)` : 'none';
        el.style.pointerEvents = op < 0.25 ? 'none' : 'auto';
      }
    } else {
      // 3D Orbital Ring runway mode
      const TAU = Math.PI * 2;
      const step = TAU / Math.max(n, 1);
      const cx = W * 0.5;
      const R = W * (mobile ? 0.58 : 0.44);
      const P = W * (mobile ? 1.8 : 1.55);
      const floor = H - 24;
      const horizon = H * 0.34;

      for (const s of simRef.current) {
        const el = actorElsRef.current[s.idx];
        if (!el) continue;
        let phi = ((s.idx - curRingRef.current) * step) % TAU;
        if (phi > Math.PI) phi -= TAU;
        if (phi < -Math.PI) phi += TAU;
        const zDepth = R * (1 - Math.cos(phi));
        const sl = Math.abs(phi) / step;
        const persp = (P / (P + zDepth)) * (1 + 0.08 * clamp(1 - sl, 0, 1));
        const x = cx + R * Math.sin(phi) * (P / (P + zDepth));
        const feet = horizon + (floor - horizon) * (P / (P + zDepth));
        const blur = sl <= 0.08 ? 0 : sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 1.9, 5.5);
        const op = clamp((Math.cos(phi) + 0.65) / 0.35, 0.15, 1);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(-(H - feet)).toFixed(1)}px, 0) translateX(-50%) scale(${persp.toFixed(4)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.max(1, Math.round(persp * 26)));
        el.style.filter = blur > 0.08 ? `blur(${blur.toFixed(1)}px)` : 'none';
        el.style.pointerEvents = op < 0.3 ? 'none' : 'auto';
      }
    }
  }, [n]);

  const kick = useCallback(() => {
    if (!n || !visible || rafRef.current !== null) return;
    if (reduced) {
      velRingRef.current = 0;
      curRingRef.current = targetRef.current;
      simRef.current.forEach(s => {
        s.x = s.g = s.prev = ((s.idx - targetRef.current) % n + n) % n;
        s.trip = false;
        s.v = 0;
      });
      renderFrame();
      return;
    }
    lastTsRef.current = 0;

    const tick = (t: number) => {
      const dt = lastTsRef.current ? Math.min(0.034, (t - lastTsRef.current) / 1000) : 1 / 60;
      lastTsRef.current = t;
      const K = draggingRef.current ? 760 : 205;
      let busy = false;

      if (viewModeRef.current === 'ring') {
        const ring = advance(curRingRef.current, velRingRef.current, targetRef.current, dt, K);
        curRingRef.current = ring.position;
        velRingRef.current = ring.velocity;
        if (Math.abs(curRingRef.current - targetRef.current) > 0.0005 || Math.abs(velRingRef.current) > 0.0005) {
          busy = true;
        } else {
          curRingRef.current = targetRef.current;
          velRingRef.current = 0;
        }
      } else {
        for (const s of simRef.current) {
          const goal = ((s.idx - targetRef.current) % n + n) % n;
          if (Math.abs(goal - s.prev) > n / 2 || (n === 2 && Math.abs(goal - s.prev) >= 1)) {
            s.trip = true;
            s.from = s.x;
          }
          s.prev = goal;
          const tau = draggingRef.current ? 0.012 : s.trip ? 0.056 : 0.025 + 0.022 * Math.min(goal, 4);
          s.g += (goal - s.g) * (1 - Math.exp(-dt / tau));
          const result = advance(s.x, s.v, s.g, dt, K);
          s.x = result.position;
          s.v = result.velocity;
          if (s.trip && Math.abs(s.x - goal) < 0.025) s.trip = false;
          if (Math.abs(s.x - goal) > 0.0008 || Math.abs(s.v) > 0.0008 || Math.abs(s.g - goal) > 0.0008) {
            busy = true;
          } else {
            s.x = s.g = goal;
            s.v = 0;
            s.trip = false;
          }
        }
      }

      renderFrame();

      if (busy) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [n, renderFrame, reduced, visible]);

  // Initialize spring queue actors ONLY when look IDs actually change (immune to parent timer re-renders!)
  useLayoutEffect(() => {
    const startOffset = reduced ? 0 : 0.42;
    simRef.current = Array.from({ length: n }, (_, idx) => ({
      idx,
      x: idx + startOffset,
      v: 0,
      g: idx + startOffset,
      prev: idx,
      trip: false,
      from: 0,
    }));
    targetRef.current = 0;
    curRingRef.current = -startOffset;
    velRingRef.current = 0;
    setActiveIndex(0);
    setHotPin(null);
    dragMetaRef.current = null;
    draggingRef.current = false;
    setIsDragging(false);
    setDetail(null);
    setZoomOpen(false);
    renderFrame();
  }, [looksSignature, n, renderFrame, reduced]);

  // Keep classic & ring physics cleanly synced when toggling between the two modes
  const switchViewMode = useCallback(
    (nextMode: 'classic' | 'ring') => {
      if (nextMode === viewModeRef.current) return;
      if (nextMode === 'ring') {
        curRingRef.current = targetRef.current - 0.35;
        velRingRef.current = 0;
      } else {
        for (const s of simRef.current) {
          const goal = ((s.idx - targetRef.current) % n + n) % n;
          s.x = goal + 0.25;
          s.g = goal;
          s.prev = goal;
          s.v = 0;
          s.trip = false;
        }
      }
      viewModeRef.current = nextMode;
      setViewMode(nextMode);
      kick();
    },
    [kick, n]
  );

  useEffect(() => {
    if (!visible) return;
    if (reduced) setPlaying(false);
    kick();
    const onResize = () => {
      renderFrame();
    };
    window.addEventListener('resize', onResize);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stageRef.current) {
      ro = new ResizeObserver(() => renderFrame());
      ro.observe(stageRef.current);
    }
    return () => {
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [kick, renderFrame, viewMode, looksSignature, visible, reduced]);

  const moveTo = useCallback(
    (nextTarget: number) => {
      targetRef.current = nextTarget;
      setActiveIndex(mod(Math.round(nextTarget)));
      setHotPin(null);
      kick();
    },
    [kick, mod]
  );

  const goToLook = useCallback(
    (idx: number) => {
      if (n <= 1) return;
      let diff = mod(idx - activeIndex);
      if (diff > n / 2) diff -= n;
      moveTo(Math.round(targetRef.current) + diff);
    },
    [activeIndex, mod, moveTo, n]
  );

  const nextLook = useCallback(() => {
    if (n <= 1) return;
    moveTo(Math.round(targetRef.current) + 1);
  }, [moveTo, n]);

  const prevLook = useCallback(() => {
    if (n <= 1) return;
    moveTo(Math.round(targetRef.current) - 1);
  }, [moveTo, n]);

  // Autoplay loop
  useEffect(() => {
    if (!visible || !playing || hovering || n <= 1 || zoomOpen) return;
    const id = setTimeout(() => {
      if (!draggingRef.current) nextLook();
    }, 5200);
    return () => clearTimeout(id);
  }, [playing, hovering, activeIndex, n, zoomOpen, nextLook, visible]);

  // Pointer drag / swipe with momentum
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!e.isPrimary || e.button !== 0 || n <= 1) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragMetaRef.current = {
      id: e.pointerId,
      x: e.clientX,
      t: targetRef.current,
      moved: false,
      samples: [{ x: e.clientX, time: e.timeStamp }],
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const rect = stageRef.current?.getBoundingClientRect();
    const d = dragMetaRef.current;
    if (d && d.id !== e.pointerId) return;
    if (rect && e.pointerType === 'mouse' && cursor.current) {
      const label = draggingRef.current ? '↔' : (e.target as Element).closest('[data-pin-btn]') ? 'Xem' : 'Kéo';
      const node = cursor.current;
      node.style.visibility = 'visible';
      node.style.transform = 'translate3d(' + (e.clientX - rect.left) + 'px,' + (e.clientY - rect.top) + 'px,0)';
      if (node.textContent !== label) node.textContent = label;
    }
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 7) {
      e.currentTarget.setPointerCapture(e.pointerId);
      d.moved = true;
      draggingRef.current = true;
      setIsDragging(true);
      setPlaying(false);
    }
    if (!d.moved) return;

    d.samples.push({ x: e.clientX, time: e.timeStamp });
    if (d.samples.length > 6) d.samples.shift();

    const unit = Math.max(140, (rect?.width || 650) * 0.28);
    targetRef.current = d.t - dx / unit;
    const nearest = mod(Math.round(targetRef.current));
    if (nearest !== activeIndex) { setActiveIndex(nearest); setHotPin(null); }
    kick();
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const d = dragMetaRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragMetaRef.current = null;
    if (!d || !d.moved) return;

    draggingRef.current = false;
    setIsDragging(false);

    const a = d.samples[0];
    const z = d.samples[d.samples.length - 1];
    const vx = e.type === 'pointerup' && e.timeStamp - z.time < 85 && z.time > a.time ? (z.x - a.x) / (z.time - a.time) : 0;
    const momentumSteps = clamp(-vx * 0.45, -1.2, 1.2);
    moveTo(Math.round(targetRef.current + momentumSteps));
  };

  // Close fullscreen zoom lightbox on Escape
  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  const currentLook = looks[activeIndex] || looks[0];
  if (!currentLook) return null;

  return (
    <>
    <section
      onFocusCapture={(e) => { if (e.target.matches(':focus-visible')) setPlaying(false); }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="relative isolate z-0 rounded-[32px] border border-[#f3d5e1] bg-white shadow-[0_24px_70px_-32px_rgba(212,93,138,0.22)] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* LEFT: PASTEL BLUSH 3D RUNWAY STAGE */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-gradient-to-b from-[#fffafc] via-[#fff5f9] to-[#fce8f0] relative">
          {/* Editorial Top Header */}
          <div className="relative z-20 flex flex-wrap items-start justify-between gap-3 px-4 sm:px-9 pt-5 sm:pt-7 pb-2">
            <div>
              <h2 className="text-3xl sm:text-[42px] font-bold tracking-tight text-[#2e1a22] leading-[1.06]">
                {heading}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#7a5b68] max-w-md">{subheading}</p>
              {onInspectPiece && <p className="mt-2 text-xs text-muted">Ảnh người mẫu chỉ minh họa phom dáng.</p>}
            </div>

            <div className="flex items-center gap-2">
              {/* Classic Diagonal Runway vs 3D Ring Toggle */}
              {n > 1 && (
                <div className="inline-flex rounded-full bg-[#fce8f0] p-1 border border-[#f3d5e1] text-[11px] font-semibold">
                  <button
                    type="button"
                    aria-pressed={viewMode === 'classic'} onClick={() => switchViewMode('classic')}
                    className={`rounded-full px-3 py-1 transition-all cursor-pointer ${
                      viewMode === 'classic'
                        ? 'bg-[#d45d8a] text-white shadow-2xs'
                        : 'text-[#7a5b68] hover:text-[#c94f80]'
                    }`}
                  >
                    Sàn diễn
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'ring'} onClick={() => switchViewMode('ring')}
                    className={`rounded-full px-3 py-1 transition-all cursor-pointer ${
                      viewMode === 'ring'
                        ? 'bg-[#d45d8a] text-white shadow-2xs'
                        : 'text-[#7a5b68] hover:text-[#c94f80]'
                    }`}
                  >
                    Vòng 3D
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => { setDetail(null); setZoomOpen(true); }}
                title="Phóng to toàn màn hình"
                aria-label="Phóng to toàn màn hình"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#2e1a22] hover:border-[#d45d8a] hover:text-[#c94f80] transition-colors cursor-pointer"
              >
                <Expand className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 3D Depth-of-Field Runway Stage */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onLostPointerCapture={handlePointerUp}
            onPointerLeave={e => {
              if (cursor.current) cursor.current.style.visibility = 'hidden';
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) handlePointerUp(e);
            }}
            className={`relative isolate z-0 w-full select-none touch-pan-y overflow-hidden ${
              compact ? 'h-[410px] sm:h-[450px]' : 'h-[440px] sm:h-[510px]'
            } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          >
            {/* Subtle studio radial floor glow */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
              style={{
                background:
                  'radial-gradient(ellipse 65% 55% at 45% 82%, rgba(212,93,138,0.16) 0%, transparent 72%)',
              }}
            />

            {/* Floating custom cursor pill on desktop hover */}
            {n > 1 && <div ref={cursor} aria-hidden="true"
              className="pointer-events-none hidden lg:flex absolute left-0 top-0 z-40 h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#d45d8a]/35 bg-white/90 text-[10px] font-bold text-[#c94f80] shadow-md"
              style={{ visibility: 'hidden' }}
            />}

            {/* Runway Actors (All Models Positioned in 3D Depth Queue) */}
            {looks.map((look, idx) => {
              const isFront = idx === activeIndex;
              return (
                <div
                  key={look.id}
                  role="group"
                  aria-label={`${look.indexLabel} · ${look.title}`}
                  ref={(el) => {
                    actorElsRef.current[idx] = el;
                  }}
                  onClick={() => {
                    if (!isFront) {
                      setPlaying(false);
                      goToLook(idx);
                    }
                  }}
                  className={`absolute bottom-0 left-0 origin-bottom will-change-transform ${
                    compact ? 'h-[345px] sm:h-[385px]' : 'h-[375px] sm:h-[445px]'
                  } ${isFront ? '' : 'cursor-pointer'}`}
                >
                  {/* Contact Floor Shadow */}
                  <div
                    className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 h-5 w-36 rounded-full"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(20,25,23,0.34) 0%, rgba(20,25,23,0) 70%)',
                    }}
                  />

                  <div className="relative h-full w-auto inline-block">
                    <img
                      src={look.modelImage}
                      alt={look.title}
                      draggable={false}
                      className="h-full w-auto max-w-none object-contain select-none pointer-events-none"
                    />

                    {/* Interactive Numbered Hotspot Pins on the Active Foreground Model */}
                    {isFront &&
                      look.pieces.map((piece, pIdx) => {
                        const pinNum = pIdx + 1;
                        const isHot = hotPin === pinNum;
                        return (
                          <motion.button
                            key={piece.id}
                            data-pin-btn="true"
                            type="button"
                          initial={reduced ? false : { scale: 0, opacity: 0 }}
                            animate={{ scale: isHot ? 1.22 : 1, opacity: 1 }}
                            transition={{
                            delay: reduced || isDragging ? 0 : 0.075 + pIdx * 0.04,
                              type: 'spring',
                              stiffness: 420,
                              damping: 22,
                            }}
                            onMouseEnter={() => setHotPin(pinNum)}
                            onMouseLeave={() => setHotPin(null)}
                            onClick={(e) => {
                              e.stopPropagation();
                              setHotPin(pinNum);
                              inspect(look, piece);
                            }}
                            style={{ left: `${piece.pinX}%`, top: `${piece.pinY}%` }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 z-30 flex h-7 w-7 items-center justify-center rounded-full font-mono-num text-[11px] font-bold shadow-lg transition-colors cursor-pointer ${
                              isHot
                                ? 'bg-[#d45d8a] text-white ring-4 ring-[#f7b7cf]/60'
                                : 'bg-white/95 text-[#2e1a22] ring-2 ring-[#d45d8a]/25 hover:bg-[#d45d8a] hover:text-white'
                            }`}
                            title={piece.name}
                            aria-label={piece.name}
                          >
                            <span className="absolute inset-0 rounded-full bg-white/60 animate-ping opacity-35 pointer-events-none" />
                            <span className="relative z-10">{pinNum}</span>
                          </motion.button>
                        );
                      })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Editorial Bottom Timeline Progress Bar (exact runway-main signature!) */}
          <div className="relative z-20 flex items-center justify-between gap-1.5 sm:gap-4 border-t border-[#f3d5e1] bg-[#fff9fb]/90 px-3 sm:px-8 py-3.5 sm:py-4 backdrop-blur-xs">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                prevLook();
              }}
              disabled={n <= 1}
              className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full text-[#2e1a22] hover:bg-[#fce8f0] disabled:opacity-30 transition-colors cursor-pointer"
              aria-label="Bộ trước"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
              {looks.map((look, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      goToLook(idx);
                    }}
                    aria-label={`${look.indexLabel} · ${look.title}`}
                    aria-current={active ? 'true' : undefined}
                    className={`group box-border flex flex-col items-start justify-center overflow-hidden px-0 py-1 text-left transition-colors cursor-pointer ${
                      active
                        ? 'flex-1 min-w-[32px] sm:flex-[2.4]'
                        : 'shrink-0 w-[28px] sm:w-auto sm:flex-1 sm:min-w-[34px]'
                    }`}
                  >
                    <div className="relative h-[2px] w-full bg-[#f3d5e1] overflow-hidden rounded-full mb-1.5">
                      {active && (
                        <motion.div
                          key={`${activeIndex}-${playing}`}
                          initial={{ width: playing ? '0%' : '100%' }}
                          animate={{ width: '100%' }}
                          transition={{
                            duration: playing ? 5.2 : 0.35,
                            ease: 'linear',
                          }}
                          className="absolute inset-y-0 left-0 bg-[#d45d8a]"
                        />
                      )}
                    </div>
                    <div className="flex w-full min-w-0 items-center gap-1.5 overflow-hidden">
                      <span
                        className={`shrink-0 font-mono-num text-[11px] font-bold ${
                          active ? 'text-[#c94f80]' : 'text-[#b58d9d] group-hover:text-[#c94f80]'
                        }`}
                      >
                        {look.indexLabel}
                      </span>
                      {active && (
                        <span className="hidden sm:inline min-w-0 flex-1 truncate text-[11px] font-medium text-[#7a5b68]">
                          {look.title}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {n > 1 && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  title={playing ? 'Tạm dừng trình diễn' : 'Tự động trình diễn'}
                  aria-label={playing ? 'Tạm dừng trình diễn' : 'Tự động trình diễn'}
                  className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#2e1a22] hover:bg-[#fce8f0] transition-colors cursor-pointer"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  nextLook();
                }}
                disabled={n <= 1}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#2e1a22] hover:bg-[#fce8f0] disabled:opacity-30 transition-colors cursor-pointer"
                aria-label="Bộ tiếp theo"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: EDITORIAL STICKY "IN THIS LOOK · 3 PIECES" INSPECTOR PANEL */}
        <div className="lg:col-span-4 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#f3d5e1] bg-white">
          <div className="p-4 xl:p-6 flex-1 flex flex-col">
            {/* Panel Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#f7e2ea]">
              <div>
                <div className="text-base font-bold text-[#2e1a22]">Trong bộ này</div>
                <div className="text-[11px] text-[#7a5b68] mt-0.5">
                  {[currentLook.occasionTag, currentLook.weatherTag].filter(Boolean).join(' · ')}
                </div>
              </div>
              <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[#c94f80]">
                3 MÓN
              </span>
            </div>

              <motion.div
                key={currentLook.id}
                  initial={reduced || isDragging ? false : { opacity: 0.65, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                className="mt-4 flex-1 flex flex-col"
              >
                {/* 3 Piece Rows (hover syncs with pins on model!) */}
                <div className="divide-y divide-[#f7e2ea] flex-1">
                  {currentLook.pieces.map((piece, pIdx) => {
                    const pinNum = pIdx + 1;
                    const isHot = hotPin === pinNum;
                    return (
                      <div
                        key={piece.id}
                        onMouseEnter={() => setHotPin(pinNum)}
                        onMouseLeave={() => setHotPin(null)}
                        onClick={() => inspect(currentLook, piece)}
                        className={`group flex items-center gap-3.5 py-4 px-2 -mx-2 rounded-2xl transition-colors cursor-pointer ${
                          isHot ? 'bg-[#fce8f0]/80' : 'hover:bg-[#fff7fa]'
                        }`}
                      >
                        {/* Thumbnail with numbered corner pill */}
                        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white border border-[#f3d5e1] p-1 overflow-hidden shadow-2xs">
                          {piece.image ? (
                            <ProductImage
                              src={piece.image} visualType={piece.visualType}
                              alt={piece.name}
                              className="h-full w-full object-contain p-1"
                            />
                          ) : piece.visualType ? (
                            <GarmentVisual
                              visualType={piece.visualType}
                              name={piece.name}
                              swatchHex={piece.swatchHex}
                              size="sm"
                              animated={false}
                            />
                          ) : (
                            <span
                              className="h-10 w-10 rounded-xl shadow-inner border border-black/10"
                              style={{ backgroundColor: piece.swatchHex }}
                            />
                          )}
                          <span
                            className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full font-mono-num text-[10px] font-bold transition-colors ${
                              isHot
                                ? 'bg-[#d45d8a] text-white'
                                : 'bg-white text-[#2e1a22] shadow-xs border border-[#f3d5e1]'
                            }`}
                          >
                            {pinNum}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#7a5b68]">
                            {piece.slotLabel.split(' · ').slice(0, 2).join(' · ')}
                          </div>
                          <div className="text-sm font-bold text-[#2e1a22] break-words mt-0.5">
                            {piece.name}
                          </div>
                          <div className="text-xs text-[#7a5b68] mt-0.5 break-words">
                            {piece.subtitle}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            inspect(currentLook, piece);
                          }}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#7a5b68] hover:bg-[#d45d8a] hover:text-white transition-colors cursor-pointer"
                          title={onInspectPiece ? 'Chỉnh món này' : 'Xem món này'}
                          aria-label={`${onInspectPiece ? 'Chỉnh' : 'Xem'} ${piece.name}`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

              </motion.div>
          </div>

          {/* Pinned High-Contrast Footer CTA (mirrors runway-main bottom bar) */}
          <div className="border-t border-[#f3d5e1] bg-[#fff9fb] p-5 space-y-3">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={() => onSelectLook?.(currentLook)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#df709b] to-[#c94f80] py-3.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer shadow-sm shadow-[#d45d8a]/25"
            >
              <Check className="h-4 w-4" />
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>

            {secondaryActionLabel && onSecondaryAction && (
              <button
                type="button"
                onClick={() => onSecondaryAction(currentLook)}
                className="w-full rounded-xl border border-[#f3d5e1] bg-white py-2.5 text-xs font-semibold text-[#2e1a22] hover:border-[#d45d8a] hover:text-[#c94f80] transition-colors cursor-pointer"
              >
                {secondaryActionLabel}
              </button>
            )}
          </div>
        </div>
      </div>

      </section>

      {/* Fullscreen Model Zoom Lightbox (portaled to body above z-50 Navbar!) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {zoomOpen && (
              <motion.div
                ref={dialogFocus} role="dialog" aria-modal="true" aria-label={detail?.name || currentLook.title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setZoomOpen(false)}
                className="fixed inset-0 z-[80] flex items-center justify-center bg-[#fff7fa]/95 backdrop-blur-md p-6"
              >
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  aria-label="Đóng phóng to"
                  className="fixed top-6 right-6 flex h-11 w-11 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#2e1a22] shadow-md cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.92, y: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex flex-col items-center max-h-[88vh]"
                >
                  {detail ? (
                    <div className="max-w-md rounded-3xl bg-white p-6 text-center">
                      {detail.image ? (
                        <ProductImage src={detail.image} visualType={detail.visualType} alt={detail.name} className="mx-auto size-[min(70vw,20rem)] max-h-[55vh] object-contain" />
                      ) : detail.visualType && (
                        <GarmentVisual visualType={detail.visualType} swatchHex={detail.swatchHex} name={detail.name} size="lg" />
                      )}
                      <h3 className="mt-4 font-bold">{detail.name}</h3>
                      <p className="mt-1 text-sm text-muted">{detail.subtitle}</p>
                    </div>
                  ) : (
                    <>
                      <img src={currentLook.modelImage} alt={currentLook.title} className="max-h-[78vh] w-auto object-contain drop-shadow-2xl" />
                      <div className="mt-3 text-center font-bold">{currentLook.indexLabel} · {currentLook.title}</div>
                    </>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
