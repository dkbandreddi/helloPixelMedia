// PIXEL TRACE: the signature cursor effect. One transparent Canvas 2D overlay, one demand-driven rAF loop, one fixed particle pool, no React state, no DOM per particle.
// The native cursor is never hidden. Pixels (sharp squares, snapped to a small grid) are emitted along the pointer path while it moves, drift a little and dissolve in
// ~400-650 ms; the loop stops completely when none are alive. Disabled for touch-only devices, reduced motion, hidden tabs and while the opening preloader runs.
// Everything tunable is in CONFIG. Set CONFIG.enabled = false (or window.__HPM_NO_PIXEL_TRACE = true before load) to switch it off site-wide.
export const CONFIG = {
  enabled: true,
  maxParticles: 112,                 // strict budget, bursts included
  dpr: 1,                            // canvas resolution: pixels are crisp squares, so 1 is enough
  grid: 2,                           // snap positions to this many px
  life: [400, 650],                  // ms
  size: [2, 6], bigChance: 0.07, bigSize: 8,
  // lavender, muted violet, deep violet, soft white lavender, champagne (weights are relative; champagne is rare unless hovering an interactive link)
  colors: ['#C4B5FD', '#A18BCB', '#7653B4', '#E8DDF9', '#D4B77A'],
  weights: [38, 26, 18, 14, 4], linkWeights: [22, 14, 8, 12, 44],
  // per mode: spacing = px of pointer travel between emissions, perStep = pixels per emission, spread = sideways scatter (px/s), speed = px/s along drift
  modes: {
    normal: { spacing: 15, perStep: 1, spread: 26, speed: 18, fastBoost: 1.6, alpha: 0.9 },
    calm: { spacing: 24, perStep: 1, spread: 16, speed: 10, fastBoost: 1.2, alpha: 0.6 },   // long-form article pages
  },
  burst: { count: 10, speed: 130, cooldown: 140, minLife: 380 },
  attract: { rate: 55, radius: [16, 30], pull: 90 },            // ms between pixels gathering toward the pointer over a button
};

const EDIT = 'input,textarea,select,[contenteditable=""],[contenteditable="true"]';
const BUTTON = 'button,[role="button"],.btn,summary,input[type="button"],input[type="submit"]';
const LINK = 'a[href]';

export function createPixelTrace(host = document.body) {
  const C = CONFIG, N = C.maxParticles, canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true'); canvas.className = 'pixel-trace'; canvas.dataset.run = '0';
  canvas.__pt = { frames: 0, alive: 0 }; // read-only diagnostics (frame counter) for tests; written once per frame
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  const colors = C.colors.map((_, i) => i);
  const x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  const age = new Float32Array(N), life = new Float32Array(N), size = new Float32Array(N), alpha = new Float32Array(N), col = new Uint8Array(N), live = new Uint8Array(N);
  let alive = 0, next = 0, running = false, raf = 0, last = 0, w = 0, h = 0;
  let px = 0, py = 0, ex = 0, ey = 0, have = false, moved = false, target = null, ctxKind = 'plain', speedPx = 0;
  let mode = C.modes.normal, enabled = false, attached = false, lastBurst = 0, lastAttract = 0, acc = 0;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (wts) => { let t = 0; for (let i = 0; i < wts.length; i++) t += wts[i]; let r = Math.random() * t; for (let i = 0; i < wts.length; i++) { r -= wts[i]; if (r <= 0) return i; } return 0; };
  const snap = (v) => Math.round(v / C.grid) * C.grid;

  function spawn(sx, sy, svx, svy, kind) {
    // a full pool recycles the oldest slot, so the budget is never exceeded
    let i = next; next = (next + 1) % N;
    if (!live[i]) alive++;
    live[i] = 1; age[i] = 0; life[i] = kind === 'burst' ? rnd(C.burst.minLife, C.life[1]) : rnd(C.life[0], C.life[1]);
    x[i] = snap(sx); y[i] = snap(sy); vx[i] = svx; vy[i] = svy;
    size[i] = Math.random() < C.bigChance ? C.bigSize : Math.round(rnd(C.size[0], C.size[1]));
    alpha[i] = rnd(0.55, 1) * mode.alpha; col[i] = pick(ctxKind === 'link' ? C.linkWeights : C.weights);
  }

  function emitAlong(ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); if (d < 0.5) return;
    const fast = d > 40 ? mode.fastBoost : 1, spacing = mode.spacing / (d > 40 ? 1.4 : 1);
    acc += d; const nx = -dy / d, ny = dx / d;
    while (acc >= spacing) {
      acc -= spacing; const t = 1 - acc / d, ox = ax + dx * t, oy = ay + dy * t;
      const n = Math.max(1, Math.round(mode.perStep * fast * (Math.random() < 0.5 ? 1 : 1.3)));
      for (let k = 0; k < n; k++) {
        const side = rnd(-1, 1) * mode.spread * (d > 40 ? 1.4 : 1);
        spawn(ox + rnd(-3, 3), oy + rnd(-3, 3), nx * side - (dx / d) * mode.speed * 0.4, ny * side - (dy / d) * mode.speed * 0.4);
      }
    }
  }

  function burst(cx, cy) {
    const room = Math.max(4, Math.min(C.burst.count, Math.floor((N - alive) * 0.9) + 4)); // under load a burst shrinks instead of exceeding the budget
    const n = alive > N * 0.75 ? 5 : room, base = Math.random() * 6.283;
    for (let k = 0; k < n; k++) { const a = base + (k / n) * 6.283 + rnd(-0.2, 0.2), s = rnd(0.55, 1) * C.burst.speed; spawn(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, Math.cos(a) * s, Math.sin(a) * s, 'burst'); }
  }

  function attract(cx, cy) {
    const A = C.attract, r = rnd(A.radius[0], A.radius[1]), a = Math.random() * 6.283;
    spawn(cx + Math.cos(a) * r, cy + Math.sin(a) * r, -Math.cos(a) * A.pull, -Math.sin(a) * A.pull, 'attract');
  }

  function classify(el) {
    if (!el || !el.closest) return 'plain';
    if (el.closest(EDIT)) return 'edit';
    if (el.closest(BUTTON)) return 'button';
    if (el.closest(LINK)) return 'link';
    return 'plain';
  }

  function frame(t) {
    const dt = Math.min(48, t - last || 16); last = t;
    if (moved && have) {
      moved = false; ctxKind = classify(target); speedPx = Math.hypot(px - ex, py - ey);
      if (ctxKind === 'edit') { acc = 0; }
      else if (ctxKind === 'button') { if (t - lastAttract > C.attract.rate) { lastAttract = t; attract(px, py); } }
      else emitAlong(ex, ey, px, py);
      ex = px; ey = py;
    }
    ctx.clearRect(0, 0, w, h);
    const s = dt / 1000; let still = 0;
    for (let i = 0; i < N; i++) {
      if (!live[i]) continue;
      age[i] += dt; if (age[i] >= life[i]) { live[i] = 0; alive--; continue; }
      x[i] += vx[i] * s; y[i] += vy[i] * s; vx[i] *= 0.94; vy[i] *= 0.94; still++;
    }
    for (let c = 0; c < colors.length; c++) {
      ctx.fillStyle = C.colors[c];
      for (let i = 0; i < N; i++) {
        if (!live[i] || col[i] !== c) continue;
        const k = age[i] / life[i], a = alpha[i] * (1 - k) * (1 - k * 0.4); if (a < 0.03) continue;
        const sz = Math.max(2, Math.round(size[i] * (1 - k * 0.4)));
        ctx.globalAlpha = a; ctx.fillRect(snap(x[i]), snap(y[i]), sz, sz);
      }
    }
    ctx.globalAlpha = 1; canvas.__pt.frames++; canvas.__pt.alive = alive;
    if (alive > 0 || moved) raf = requestAnimationFrame(frame);
    else { running = false; raf = 0; canvas.dataset.run = '0'; ctx.clearRect(0, 0, w, h); } // nothing left to draw: the loop ends here
  }
  function kick() { if (running || !enabled) return; running = true; last = performance.now(); canvas.dataset.run = '1'; raf = requestAnimationFrame(frame); }
  function clear() { live.fill(0); alive = 0; moved = false; acc = 0; have = false; ctx.clearRect(0, 0, w, h); }

  // ---- input: handlers only store the latest position; the loop does the work (batched per frame) ----
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    px = e.clientX; py = e.clientY; target = e.target; if (!have) { ex = px; ey = py; have = true; acc = 0; }
    moved = true; kick();
  };
  const onDown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const now = performance.now(); if (now - lastBurst < C.burst.cooldown) return;
    if (classify(e.target) === 'edit') return;
    lastBurst = now; ctxKind = classify(e.target); burst(e.clientX, e.clientY); kick();
  };
  const onLeave = (e) => { if (!e.relatedTarget) clear(); };
  const onBlur = () => clear();
  const onVis = () => { if (document.hidden) { clear(); stop(); } };
  function size_() { w = innerWidth; h = innerHeight; canvas.width = Math.round(w * C.dpr); canvas.height = Math.round(h * C.dpr); canvas.style.width = '100%'; canvas.style.height = '100%'; }
  let rz = 0; const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(size_); };

  function stop() { cancelAnimationFrame(raf); raf = 0; running = false; canvas.dataset.run = '0'; }
  function attach() {
    if (attached) return; attached = true; size_();
    addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave); document.documentElement.addEventListener('mouseleave', onLeave);
    addEventListener('blur', onBlur); addEventListener('resize', onResize); document.addEventListener('visibilitychange', onVis);
  }
  function detach() {
    if (!attached) return; attached = false; stop(); clear();
    removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onDown);
    document.documentElement.removeEventListener('pointerleave', onLeave); document.documentElement.removeEventListener('mouseleave', onLeave);
    removeEventListener('blur', onBlur); removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis);
  }
  return {
    // enable/disable from the outside (device checks, preloader, reduced motion); a disabled effect holds no listeners and no loop
    setEnabled(v) { enabled = !!v && C.enabled && !window.__HPM_NO_PIXEL_TRACE; enabled ? attach() : detach(); },
    setCalm(v) { mode = v ? C.modes.calm : C.modes.normal; },
    destroy() { detach(); canvas.remove(); },
    canvas,
  };
}
