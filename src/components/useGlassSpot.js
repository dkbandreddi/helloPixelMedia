import { useEffect } from 'react';

// Cursor light for a glass panel. Writes --mx/--my on the small .lg-spot child only (never the panel), so moving the pointer
// restyles one element, not the whole subtree. One passive listener, rAF-throttled; off for touch and reduced motion.
export default function useGlassSpot(panelRef, spotRef) {
  useEffect(() => {
    const panel = panelRef.current, spot = spotRef.current;
    if (!panel || !spot || matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0, x = 0, y = 0;
    const paint = () => { raf = 0; spot.style.setProperty('--mx', x); spot.style.setProperty('--my', y); };
    const move = e => {
      const r = panel.getBoundingClientRect();
      x = e.clientX - r.left; y = e.clientY - r.top;
      spot.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => spot.classList.remove('is-on');
    panel.addEventListener('pointermove', move, { passive: true });
    panel.addEventListener('pointerleave', leave);
    return () => { panel.removeEventListener('pointermove', move); panel.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf); };
  }, [panelRef, spotRef]);
}
