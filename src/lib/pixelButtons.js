// Pixel Card, miniaturised for buttons. Same model as reactbits/PixelCard.jsx (a grid of squares, each with its own delay, presence, twinkle and
// flash; appear/exit speeds; click pulse; soft glow), shared by every button through ONE delegated listener set and ONE rAF loop.
// A button gets a canvas only while it is hovered, keyboard-focused or just tapped; the canvas comes from a tiny pool and goes back when the exit
// finishes, so idle buttons cost nothing (no canvas, no loop, no listeners of their own).
const SEL = '.btn,.reviews-all,.svc-controls>button,.nav-toggle,.svc-pop-close,.svc-link,.about-cta,.links>li>a,.sv-nav-link,.mm-link,.rv-more,.svc-pop-card .svc-card-go,.ct-card,.ct-num,.ft-ico,.ft-top-btn,.ft-panel,.jy-unit';
const NAVITEM = '.sv-nav-link,.mm-link';
const DARK = ['#C4B5FD', '#DDD6FE', '#F5F3FF'];  // lavender, pale lavender, white-lavender spark (on the midnight glass)
const LIGHT = ['#8B5CF6', '#A78BFA', '#C4B5FD']; // violet family for the pale primary button, where light pixels would vanish
const APPEAR = 0.26, EXIT = 0.22;                // seconds, as in PixelCard

const live = new Set(), byEl = new WeakMap(), pool = [];
let raf = 0, last = 0, hovered = null, started = false;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const off = (el) => el.matches(':disabled,[aria-disabled="true"]');
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const back = (t) => { const u = t - 1; return 1 + 2.9 * u * u * u + 1.9 * u * u; };

function make(el) {
  const cv = pool.pop() || Object.assign(document.createElement('canvas'), { className: 'px-cv' });
  cv.setAttribute('aria-hidden', 'true');
  el.appendChild(cv);
  const w = cv.offsetWidth, h = cv.offsetHeight;
  if (!w || !h) { cv.remove(); pool.push(cv); return null; }
  const small = Math.min(w, h) < 46 && !el.matches(NAVITEM), panel = el.matches('.ft-panel'), item = el.matches(NAVITEM), gap = small ? 4 : panel ? 8 : item ? 9 : 6, px = small ? 2.2 : panel ? 3.2 : item ? 3 : 3.6; // service navigation rows (sidebar, mega menu): wide and short, so they get the sparse panel-like grid, not the dense icon one; small icon buttons: finer, sparser, so the icon stays readable; footer panels (lots of text): coarser and lighter
  const ratio = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(w * ratio); cv.height = Math.round(h * ratio);
  const cols = Math.floor((w - 1) / gap) + 1, rows = Math.floor((h - 1) / gap) + 1, n = cols * rows;
  const ox = (w - (cols - 1) * gap) / 2, oy = (h - (rows - 1) * gap) / 2;
  const f = (k) => new Float32Array(k), I = { el, cv, ctx: cv.getContext('2d'), w, h, ratio, n, small, span: small ? 0.3 : 0.45,
    x: f(n), y: f(n), tint: new Uint8Array(n), sz: f(n), ph: f(n), rate: f(n), jit: f(n), pres: f(n), delay: f(n),
    colors: el.matches('.btn.pri') ? LIGHT : DARK, active: false, t: 0, at: 0, cx: w / 2, cy: h / 2, pulses: [], timer: 0 };
  let i = 0;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++, i++) {
    const k = Math.random();
    I.x[i] = ox + c * gap; I.y[i] = oy + r * gap; I.tint[i] = k < 0.58 ? 0 : k < 0.88 ? 1 : 2;
    I.sz[i] = px * (0.45 + Math.random() * 0.55); I.ph[i] = Math.random() * 6.283; I.rate[i] = 0.55 + Math.random() * 0.9; I.jit[i] = Math.random();
  }
  I.io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(el); });
  I.io.observe(el);
  byEl.set(el, I);
  return I;
}

function schedule(I) {
  let far = 1;
  for (let i = 0; i < I.n; i++) far = Math.max(far, Math.hypot(I.x[i] - I.cx, I.y[i] - I.cy));
  I.far = far;
  for (let i = 0; i < I.n; i++) {
    const d = Math.hypot(I.x[i] - I.cx, I.y[i] - I.cy) / far;
    I.delay[i] = I.active ? d * I.span * 0.82 + I.jit[i] * I.span * 0.18 : (1 - d) * I.span * 0.45 + I.jit[i] * I.span * 0.1;
  }
}

function release(I) {
  clearTimeout(I.timer); I.io.disconnect(); live.delete(I); byEl.delete(I.el); if (hovered === I.el) hovered = null;
  I.ctx.clearRect(0, 0, I.w, I.h); I.cv.remove(); pool.push(I.cv);
}

function start(el, e) {
  if (!el.isConnected || off(el)) return;
  const I = byEl.get(el) || make(el);
  if (!I) return;
  clearTimeout(I.timer);
  I.active = true; I.at = I.t;
  if (e && e.clientX !== undefined) { const r = I.cv.getBoundingClientRect(); I.cx = Math.min(I.w, Math.max(0, e.clientX - r.left)); I.cy = Math.min(I.h, Math.max(0, e.clientY - r.top)); }
  else { I.cx = I.w / 2; I.cy = I.h / 2; }
  schedule(I);
  live.add(I);
  if (reduced()) { I.pres.fill(1); draw(I, true); return; } // static texture, no loop
  wake();
}

function stop(el) {
  const I = byEl.get(el);
  if (!I || !I.active) return;
  I.active = false; I.at = I.t; schedule(I);
  if (reduced()) release(I); else wake();
}

function draw(I, still) {
  const { ctx, w, h, n, colors } = I;
  ctx.setTransform(I.ratio, 0, 0, I.ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  let sum = 0;
  const wait = I.t - I.at, dt = I.dt || 1 / 60;
  for (let i = 0; i < n; i++) {
    const cur = I.pres[i], ready = wait >= I.delay[i], target = I.active ? (ready ? 1 : 0) : ready ? 0 : cur;
    if (still) { sum += cur; continue; }
    I.pres[i] = target > cur ? Math.min(1, cur + dt / APPEAR) : target < cur ? Math.max(0, cur - dt / EXIT) : cur;
    sum += I.pres[i];
  }
  const avg = sum / n;
  if (avg > 0.001) { // restrained glow, centred on the pointer / origin
    const g = ctx.createRadialGradient(I.cx, I.cy, 0, I.cx, I.cy, Math.max(w, h) * 0.8), a = 0.34 * Math.min(1, avg * 1.4);
    g.addColorStop(0, `rgba(196,181,253,${a})`); g.addColorStop(0.5, `rgba(196,181,253,${a * 0.3})`); g.addColorStop(1, 'rgba(196,181,253,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  for (let c = 0; c < colors.length; c++) {
    ctx.fillStyle = colors[c];
    for (let i = 0; i < n; i++) {
      if (I.tint[i] !== c) continue;
      const p = I.pres[i];
      if (p <= 0.002) continue;
      let size = I.sz[i], alpha = (0.55 + p * 0.4) * (I.small ? 0.75 : 1);
      if (!still) {
        const wv = Math.sin(I.ph[i] + I.t * 1.35 * I.rate[i]);
        size *= 0.7 + 0.3 * wv; alpha += 0.1 * wv + (I.jit[i] > 0.9 ? 0.3 * Math.max(0, wv) : 0);
        size *= back(p) * (1 + (p < 1 && I.active ? Math.sin(p * Math.PI) * 0.8 : 0));
        for (const u of I.pulses) { const b = (Math.hypot(I.x[i] - u.x, I.y[i] - u.y) - u.r) / 18, k = Math.exp(-b * b) * u.p; size *= 1 + k * 1.4; alpha += k * 0.5; }
      }
      if (size <= 0.05) continue;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillRect(I.x[i] - size / 2, I.y[i] - size / 2, size, size);
    }
  }
  ctx.globalAlpha = 1;
  return sum;
}

function frame(now) {
  raf = 0;
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
  for (const I of live) {
    if (!I.el.isConnected || (I.el.checkVisibility && !I.el.checkVisibility({ visibilityProperty: true }))) { release(I); continue; }
    I.dt = dt; I.t += dt;
    for (const u of I.pulses) { u.r += (I.far / 0.4) * dt; u.p = Math.max(0, 1 - u.r / (I.far + 20)); }
    I.pulses = I.pulses.filter((u) => u.p > 0);
    const sum = draw(I);
    if (!I.active && sum <= 0.01 && !I.pulses.length) release(I);
  }
  if (live.size) raf = requestAnimationFrame(frame); else last = 0;
}
function wake() { if (!raf && live.size && !document.hidden) raf = requestAnimationFrame(frame); }

export function startPixelButtons() {
  if (started) return;
  started = true;
  const target = (e) => e.target.closest?.(SEL);
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const t = target(e);
    if (t === hovered) return;
    if (hovered) stop(hovered);
    hovered = t && !off(t) ? t : null;
    if (hovered) start(hovered, e);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { if (hovered) stop(hovered); hovered = null; });
  document.addEventListener('pointerdown', (e) => {
    const t = target(e);
    const I = t && byEl.get(t);
    if (I && I.active && e.pointerType !== 'touch' && !reduced()) I.pulses.push({ x: e.clientX - I.cv.getBoundingClientRect().left, y: e.clientY - I.cv.getBoundingClientRect().top, r: 0, p: 1 });
  }, { passive: true });
  // touch: a brief burst on tap (pointerup, so a scroll or swipe, which ends in pointercancel, never triggers it), never a lingering hover
  document.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch') return;
    const t = target(e);
    if (!t || off(t)) return;
    start(t, e);
    byEl.get(t) && (byEl.get(t).timer = setTimeout(() => stop(t), 650));
  }, { passive: true });
  document.addEventListener('focusin', (e) => { const t = target(e); if (t && t.matches(':focus-visible,.ft-panel:has(:focus-visible)')) start(t); });
  document.addEventListener('focusout', (e) => { const t = target(e); if (t && t !== hovered && !t.contains(e.relatedTarget)) stop(t); }); // focus moving inside the same target keeps its effect running
  document.addEventListener('visibilitychange', () => { if (document.hidden) [...live].forEach(release); });
}
