import { useEffect, useState, type RefObject } from 'react';

// Adapted from the supplied runway-main RunwaySection and rail swing loops.
// Substeps limit drift on slower displays; stop updating settled objects.
export function advance(position: number, velocity: number, target: number, dt: number, stiffness: number, damping = 2 * Math.sqrt(stiffness)) {
  const h = Math.max(0, Math.min(dt, .034)) / 3;
  for (let i = 0; i < 3; i++) {
    velocity += ((target - position) * stiffness - damping * velocity) * h;
    position += velocity * h;
  }
  return Math.abs(position - target) < .0006 && Math.abs(velocity) < .001
    ? { position: target, velocity: 0 } : { position, velocity };
}

export function useStageVisible(ref: RefObject<HTMLElement | null>, key?: unknown) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let inView = true;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer?.observe(node);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [ref, key]);
  return visible;
}
