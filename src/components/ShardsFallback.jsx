import { useEffect, useRef } from 'react';

// Lightweight stand-in for Aero Shards on browsers without WebGPU (iPadOS and iOS before 26, older desktops, or any insecure http:// page).
// One 2D canvas, about 26 translucent lavender shards drifting slowly; ~30 fps, paused when the tab is hidden or a gallery covers the page,
// one still frame for reduced motion. The WebGPU version is untouched and is used wherever it works.
const COUNT = 26;
export default function ShardsFallback({ rest }) {
  const ref = useRef(null), restRef = useRef(rest);
  restRef.current = rest;
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 1, h = 1, raf = 0, last = 0, shards = [];
    const seed = (i) => { const r = Math.sin(i * 91.7) * 43758.5453; return r - Math.floor(r); };
    const make = () => Array.from({ length: COUNT }, (_, i) => {
      const s = 26 + seed(i + 1) * 90, k = 3 + Math.floor(seed(i + 7) * 2); // triangles and quads
      const pts = Array.from({ length: k }, (_, j) => { const a = (j / k) * Math.PI * 2 + seed(i * 3 + j) * 0.9, d = s * (0.45 + seed(i * 5 + j) * 0.55); return [Math.cos(a) * d, Math.sin(a) * d * 0.6]; });
      return { x: seed(i + 13) * w, y: seed(i + 29) * h, vx: 6 + seed(i + 3) * 12, vy: -3 - seed(i + 17) * 5, rot: seed(i + 41) * 6.28, vr: (seed(i + 53) - 0.5) * 0.05, a: 0.1 + seed(i + 61) * 0.16, s, pts };
    });
    const resize = () => { w = innerWidth; h = innerHeight; cv.width = w; cv.height = h; shards = make(); draw(0); };
    const draw = (dt) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of shards) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
        if (s.x > w + s.s) s.x = -s.s; if (s.y < -s.s) s.y = h + s.s;
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
        ctx.beginPath(); s.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
        ctx.fillStyle = `rgba(89,45,160,${s.a * 0.8})`; ctx.fill();
        ctx.strokeStyle = `rgba(196,181,253,${s.a * 1.6})`; ctx.lineWidth = 1; ctx.stroke();
        ctx.restore();
      }
    };
    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      if (t - last < 33 || document.hidden || restRef.current) return;
      draw(Math.min(0.1, (t - last) / 1000)); last = t;
    };
    resize();
    addEventListener('resize', resize);
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="aero-fallback-canvas" />;
}
