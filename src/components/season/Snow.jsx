// Light snow that falls out from under the header and fades within the upper part of the screen. One 2D canvas, about 30 frames a second,
// stopped while the tab is hidden and released on unmount. Never rendered with reduced motion.
import { useEffect, useRef } from 'react';

const rand = (a, b) => a + Math.random() * (b - a);

export default function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, g = cv.getContext('2d');
    if (!g) return undefined;
    let w = 0, h = 0, top = 0, flakes = [], raf = 0, last = 0;
    const make = (anywhere) => {
      const kind = Math.random(), spark = kind > 0.965;
      return { x: rand(0, w), y: anywhere ? rand(top, h) : rand(top - 24, top), r: spark ? rand(2.2, 3.4) : rand(0.7, 2.3), vy: rand(12, 34), sway: rand(4, 18), ph: rand(0, 6.3), a: rand(0.35, 0.9), spark,
        c: spark ? '#E8D3A0' : kind < 0.22 ? '#C4B5FD' : '#FFFFFF' };
    };
    const size = () => {
      const dpr = Math.min(1.5, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight; top = (document.getElementById('nav')?.getBoundingClientRect().bottom ?? 80) - 10;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = w < 600 ? 22 : w < 1000 ? 34 : 54;
      flakes = Array.from({ length: n }, () => make(true));
    };
    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 32) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      g.clearRect(0, 0, w, h);
      flakes.forEach((f, i) => {
        f.y += f.vy * dt; f.ph += dt;
        if (f.y > h) flakes[i] = f = make(false);
        const x = f.x + Math.sin(f.ph) * f.sway;
        const fade = Math.max(0, Math.min(1, (f.y - top + 24) / 30, (h - f.y) / ((h - top) * 0.55))); // in as it leaves the header, out well before the lower half
        g.globalAlpha = f.a * fade * (f.spark ? 0.6 + 0.4 * Math.sin(f.ph * 3) : 1);
        g.fillStyle = f.c; g.beginPath();
        if (f.spark) { const r = f.r, s = r * 0.28; g.moveTo(x, f.y - r); g.lineTo(x + s, f.y - s); g.lineTo(x + r, f.y); g.lineTo(x + s, f.y + s); g.lineTo(x, f.y + r); g.lineTo(x - s, f.y + s); g.lineTo(x - r, f.y); g.lineTo(x - s, f.y - s); } else g.arc(x, f.y, f.r, 0, 6.2832);
        g.fill();
      });
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const vis = () => { if (document.hidden) stop(); else if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
    size(); vis();
    addEventListener('resize', size); document.addEventListener('visibilitychange', vis);
    return () => { stop(); removeEventListener('resize', size); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return <canvas ref={ref} className="xm-snow" aria-hidden="true" />;
}
