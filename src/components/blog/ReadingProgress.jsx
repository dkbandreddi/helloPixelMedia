import { useEffect, useRef } from 'react';

// A thin bar that tracks how far through the ARTICLE BODY (not the page, not the footer) the reader is. One passive scroll listener, throttled to a frame; removed on route exit.
export default function ReadingProgress({ target }) {
  const bar = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = target.current; if (!el || !bar.current) return;
      const r = el.getBoundingClientRect(), span = r.height - innerHeight * 0.55;
      const p = span > 0 ? Math.min(1, Math.max(0, (innerHeight * 0.15 - r.top) / span)) : 0;
      bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, [target]);
  return <div className="bl-progress" aria-hidden="true"><i ref={bar} /></div>;
}
