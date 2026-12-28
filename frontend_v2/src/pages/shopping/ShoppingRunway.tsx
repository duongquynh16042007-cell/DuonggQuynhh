import { useStageVisible } from '../../components/stageMotion';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Expand, Link2, Minus, Pause, Play, Plus, X } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { dialogFocus } from '../../components/dialogFocus';
import { type Look, slotNames } from './looks';
import { type Listing, verifiedFor } from './catalog';
import { AddPiece, LinkDraft, PiecePhoto, ShopLinks } from './PieceDetails';

type Props = {
  looks: Look[];
  listings: Listing[];
  review: boolean;
  onBroken: (id: string) => void;
};

const circle = 'grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-white text-ink hover:bg-wash';
const number = (n: number) => String(n).padStart(2, '0');

export function ShoppingRunway({ looks, listings, review, onBroken }: Props) {
  const reduced = useReducedMotion();
  const [activeLookId, setActiveLookId] = useState(looks[0].id);
  const [ring, setRing] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [selected, setSelected] = useState('');
  const [hot, setHot] = useState('');
  const [moving, setMoving] = useState(false);
  const dragX = useMotionValue(0);
  const offset = useSpring(dragX, { stiffness: 580, damping: 47, mass: 0.9 });
  const pointer = useRef<{ id: number; start: number; side: number } | null>(null);
  const stage = useRef<HTMLElement>(null);
  const inView = useStageVisible(stage, zoom);
  const expand = useRef<HTMLButtonElement>(null);
  const previousHeight = useRef(0);
  const rows = useRef(new Map<string, HTMLDivElement>());
  const n = looks.length;
  const index = Math.max(0, looks.findIndex(l => l.id === activeLookId));
  const current = looks[index];

  useLayoutEffect(() => {
    if (!zoom && previousHeight.current) {
      expand.current?.focus({ preventScroll: true });
      previousHeight.current = 0;
    }
  }, [zoom]);

  function choose(next: number) {
    const id = looks[(next + n) % n].id;
    if (id === current.id) return;
    setHot('');
    setSelected('');
    setMoving(!reduced);
    setActiveLookId(id);
  }

  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => setMoving(false), 440);
    return () => window.clearTimeout(timer);
  }, [activeLookId, moving]);

  useEffect(() => {
    if (!inView || !playing || n < 2 || selected || pointer.current) return;
    const timer = window.setTimeout(() => choose(index + 1), 5200);
    return () => window.clearTimeout(timer);
  }, [playing, current.id, selected, n, inView]);

  useEffect(() => {
    const stop = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', stop);
    return () => document.removeEventListener('visibilitychange', stop);
  }, []);

  function inspect(id: string, fromPin = false) {
    if (moving) return;
    setPlaying(false);
    const next = selected === id ? '' : id;
    setSelected(next);
    if (fromPin && next) requestAnimationFrame(() => {
      const row = rows.current.get(next);
      if (!row) return;
      const rect = row.getBoundingClientRect();
      if (rect.top < 76 || rect.bottom > window.innerHeight - 84) {
        row.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' });
      }
    });
  }

  function dragStart(e: PointerEvent<HTMLDivElement>) {
    if (n < 2 || !e.isPrimary || e.button !== 0 || (e.target as Element).closest('button')) return;
    setPlaying(false);
    const side = (e.target as HTMLElement).closest<HTMLElement>('[data-side]');
    pointer.current = { id: e.pointerId, start: e.clientX, side: Number(side?.dataset.side || 0) };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function dragEnd(e: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== e.pointerId) return;
    const delta = e.clientX - pointer.current.start;
    if (e.type === 'pointerup') {
      if (Math.abs(delta) > 35) choose(index + (delta > 0 ? -1 : 1));
      else if (Math.abs(delta) < 8 && pointer.current.side) choose(index + pointer.current.side);
    }
    pointer.current = null;
    dragX.set(0);
    e.currentTarget.style.cursor = 'grab';
  }

  const content = (
    <section ref={stage} aria-label="Sàn diễn gợi ý mua" aria-roledescription="trình chiếu"
      onFocusCapture={() => setPlaying(false)}
      onKeyDown={e => {
        if (e.key === 'Escape') {
          if (zoom) setZoom(false);
          else setSelected('');
          return;
        }
        if ((e.target as Element).closest('input,select,textarea') || n < 2) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setPlaying(false);
          choose(index + (e.key === 'ArrowRight' ? 1 : -1));
        }
      }}
      className="isolate overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_24px_70px_-32px_rgba(212,93,138,0.22)] sm:rounded-[32px]">
      <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(340px,1fr)]">
        <div className="relative flex min-w-0 flex-col justify-between bg-gradient-to-b from-[#fffafc] via-[#fff5f9] to-[#fce8f0]">
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-3 px-4 pt-5 sm:px-8 sm:pt-7">
            <div>
              <h2 className="text-3xl font-bold leading-[1.06] tracking-tight text-ink sm:text-[40px]">Gợi ý hôm nay.</h2>
              <p className="mt-2 text-xs text-muted sm:text-sm">Chạm vào số để xem từng món.</p>
            </div>
            <div className="flex items-center gap-2">
              {n > 1 && <div className="flex rounded-full border border-line bg-wash p-1 text-[11px] font-semibold">
                {['Sàn diễn', 'Vòng 3D'].map((name, i) => (
                  <button key={name} type="button" aria-pressed={ring === !!i}
                    onClick={() => { setRing(!!i); setPlaying(false); }}
                    className="min-h-7 cursor-pointer rounded-full px-3 text-muted aria-pressed:bg-brand-deep aria-pressed:text-white">
                    {name}
                  </button>
                ))}
              </div>}
              <button ref={expand} type="button" className={circle} aria-label={zoom ? 'Đóng toàn màn hình' : 'Phóng to toàn màn hình'}
                onClick={() => {
                  if (!zoom) previousHeight.current = stage.current?.offsetHeight ?? 0;
                  setPlaying(false);
                  setZoom(!zoom);
                }}>
                {zoom ? <X size={17}/> : <Expand size={15}/>}
              </button>
            </div>
          </div>

          <div className={'relative my-2 min-h-0 flex-1 ' + (zoom ? 'min-h-[54dvh] sm:min-h-[62dvh]' : 'min-h-[320px] sm:min-h-[390px] lg:min-h-[380px] xl:min-h-[414px]')}>
            <div className="absolute inset-0 touch-pan-y select-none overflow-hidden"
              style={{ cursor: n > 1 ? 'grab' : undefined, containerType: 'size' }}
              onPointerDown={dragStart} onPointerMove={e => {
                if (pointer.current?.id === e.pointerId && !reduced) {
                  e.currentTarget.style.cursor = 'grabbing';
                  dragX.set(Math.max(-90, Math.min(90, e.clientX - pointer.current.start)));
                }
              }}
              onPointerUp={dragEnd} onPointerCancel={dragEnd} onLostPointerCapture={dragEnd}>
              <motion.div className="absolute inset-0" style={{ x: reduced ? 0 : offset }}>
              {looks.map((look, i) => {
                let distance = (i - index + n) % n;
                if (distance > n / 2) distance -= n;
                const front = !distance;
                const visible = front || Math.abs(distance) === 1;
                const side = Math.sign(distance);
                const x = ring ? 50 + side * 31 : front ? 58 : side < 0 ? 24 : 82;
                const shrink = front ? 1 : ring ? 0.64 : side < 0 ? 0.74 : 0.46;
                const lift = front ? 0 : ring ? 19 : side < 0 ? 10 : 38;
                return (
                  <div key={look.id} data-side={visible ? side : 0} className="absolute h-[93%] origin-bottom"
                    style={{
                      pointerEvents: visible && !front ? 'auto' : 'none',
                      aspectRatio: '9 / 16', maxHeight: zoom ? '72dvh' : '465px', left: '50%', bottom: '4%',
                      opacity: visible ? front ? 1 : 0.36 : 0, zIndex: front ? 3 : visible ? 2 : 1,
                      transform: 'translate3d(calc(-50% + ' + (x - 50) + 'cqw), ' + (-lift) + 'cqh, 0) scale(' + shrink + ')',
                      filter: front ? 'none' : 'blur(2.6px)',
                      transition: reduced ? 'none' : 'transform .44s cubic-bezier(.22,1,.36,1), opacity .28s, filter .32s',
                    }}>
                    <div className="absolute -bottom-[2%] left-[15%] h-[5%] w-[70%]"
                      style={{ background: 'radial-gradient(ellipse, rgba(53,26,32,.38), transparent 70%)' }}/>
                    <img src={look.image} draggable={false} alt={front ? look.title : ''} onError={() => onBroken(look.id)}
                      className="relative h-full w-full object-contain" />
                    {front && look.pieces.map((piece, j) => {
                      const active = selected === piece.id || hot === piece.id;
                      return <button key={piece.id} type="button" aria-label={'Ghim ' + (j + 1) + ' · ' + piece.name}
                        aria-expanded={selected === piece.id} aria-controls={'row-' + piece.id}
                        onPointerEnter={() => setHot(piece.id)} onPointerLeave={() => setHot('')}
                        onClick={() => inspect(piece.id, true)}
                        style={{ left: piece.pin[0] + '%', top: piece.pin[1] + '%' }}
                        className={'pointer-events-auto absolute grid size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full font-mono-num text-xs font-bold shadow-lg ring-2 transition-colors ' +
                          (active ? 'bg-brand-deep text-white ring-[#f7b7cf]' : 'bg-white/95 text-ink ring-[#d45d8a]/35')}>
                        {j + 1}
                      </button>;
                    })}
                  </div>
                );
              })}
              </motion.div>
            </div>
          </div>

          {n > 1 && <div className="flex items-center gap-1 border-t border-line bg-[#fff9fb]/90 px-2 py-3.5 sm:gap-3 sm:px-7">
            <button type="button" className={circle} aria-label="Bộ trước" onClick={() => { setPlaying(false); choose(index - 1); }}><ArrowLeft size={16}/></button>
            <div className="flex min-w-0 flex-1 overflow-x-auto sm:gap-3 sm:px-1">
              {looks.map((look, i) => (
                <button type="button" key={look.id} aria-current={index === i ? 'true' : undefined}
                  aria-label={'Bộ ' + number(i + 1) + ' · ' + look.title} onClick={() => { setPlaying(false); choose(i); }}
                  className={'min-w-6 cursor-pointer py-2 text-left text-[11px] focus-visible:-outline-offset-2 ' +
                    (index === i ? 'flex-1 font-bold text-brand-deep sm:flex-[2.5]' : 'flex-1 text-muted')}>
                  <span className={'mb-1 block h-0.5 rounded-full ' + (index === i ? 'bg-brand-deep' : 'bg-line')}/>
                  <span className="block truncate"><span className="font-mono-num">{number(i + 1)}</span>
                    {index === i && <span className="ml-2 hidden sm:inline">{look.title}</span>}
                  </span>
                </button>
              ))}
            </div>
            <button type="button" className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-brand-deep hover:bg-wash"
              aria-label={playing ? 'Tạm dừng trình diễn' : 'Tự động trình diễn'}
              onClick={() => { setSelected(''); setPlaying(!playing); }}>
              {playing ? <Pause size={16}/> : <Play size={16}/>}
            </button>
            <button type="button" className={circle} aria-label="Bộ tiếp theo" onClick={() => { setPlaying(false); choose(index + 1); }}><ArrowRight size={16}/></button>
          </div>}
        </div>

        <div className="min-w-0 border-t border-line bg-white p-4 sm:p-6 lg:border-t-0 lg:border-l lg:p-5 xl:p-6"
          onMouseEnter={() => setPlaying(false)}>
          <div className="flex items-center justify-between gap-2 border-b border-line pb-4">
            <div>
              <h3 className="text-base font-bold text-ink">Trong bộ này</h3>
              <p aria-live={playing ? 'off' : 'polite'} className="mt-1 text-xs text-muted">{number(index + 1)} · {current.title}</p>
            </div>
            <span className="font-mono-num text-[11px] font-semibold tracking-widest text-brand-deep">3 MÓN</span>
          </div>
          <div key={current.id} className="mt-2 divide-y divide-[#f7e2ea]" aria-busy={moving}>
            {current.pieces.map((piece, j) => {
              const open = selected === piece.id;
              const links = verifiedFor(piece, listings);
              return <div key={piece.id} id={'row-' + piece.id}
                ref={el => { if (el) rows.current.set(piece.id, el); else rows.current.delete(piece.id); }}
                className={'relative rounded-2xl py-3.5 sm:py-5 ' + (open || hot === piece.id ? 'bg-[#fff7fa]' : '')}
                onMouseEnter={() => setHot(piece.id)} onMouseLeave={() => setHot('')}>
                <button type="button" className="flex w-full cursor-pointer items-center gap-3 rounded-xl text-left"
                  aria-label={'Chi tiết ' + piece.name} aria-expanded={open} onClick={() => inspect(piece.id)}>
                  <span className="relative size-[66px] shrink-0 overflow-hidden rounded-[14px] border border-line sm:size-20">
                    <PiecePhoto look={current} piece={piece}/>
                    <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full border border-line bg-white text-[10px] font-semibold">{j + 1}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono-num text-[10px] tracking-widest text-muted uppercase">{number(j + 1)} · {slotNames[piece.slot]}</span>
                    <span className="mt-1 block text-sm leading-snug font-bold text-ink">{piece.name}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted">{piece.description}</span>
                  </span>
                  {open ? <Minus size={16} className="shrink-0 text-brand-deep"/> : <Plus size={16} className="shrink-0 text-muted"/>}
                </button>
                {!moving && !review && <div className="mt-2 ml-[78px] sm:ml-[92px]"><ShopLinks piece={piece} links={links}/></div>}
                {review && !open && <button type="button" onClick={() => inspect(piece.id)}
                  aria-label={'Gắn link Shopee hoặc TikTok Shop cho ' + piece.name}
                  className="mt-1 ml-[78px] inline-flex min-h-7 cursor-pointer items-center gap-1.5 text-left text-[11px] font-semibold text-brand-deep hover:underline sm:ml-[92px]">
                  <Link2 size={14} className="shrink-0" />Gắn link Shopee / TikTok Shop
                </button>}
                {open && !moving && <div className="mt-3 px-2 pb-1">
                  {review && <LinkDraft piece={piece} />}
                  <AddPiece look={current} piece={piece} links={links}/>
                </div>}
              </div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );

  if (!zoom) return content;
  return <>
    <div aria-hidden="true" style={{ height: previousHeight.current }} />
    {createPortal(
    <div className="fixed inset-0 z-[100] grid place-items-center bg-[#29141f]/65 p-2 backdrop-blur-sm sm:p-4"
      onClick={e => { if (e.target === e.currentTarget) setZoom(false); }}>
      <div ref={dialogFocus} role="dialog" aria-modal="true" aria-label="Sàn diễn phóng to"
        className="w-full max-w-[1600px] overflow-auto rounded-[28px]" onKeyDown={e => {
          if (e.key === 'Escape') setZoom(false);
        }}>
        {content}
      </div>
    </div>, document.body)}
  </>;
}
