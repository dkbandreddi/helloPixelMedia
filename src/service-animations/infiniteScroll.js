// THE INFINITE SCROLL: the pure geometry + render function of the Social Media Marketing hero. No DOM queries and no timers here: `makeLayout` measures nothing
// (the caller passes the stage size once per resize) and `render(p, L, R, S)` maps ONE number, the scroll progress p in 0..1, to every transform, so the scene is
// a pure function of the scroll position (fast, reverse and direction changes cannot desync). CSS 3D only; the eye is at the origin looking down -z and all
// poses are in eye space (x right, y down, z toward the viewer, px). Overlapping phases: A travel 0-.43, B tunnel unfolds .28-.66, C panels peel off into the exhibition .42-.72, D phone + Instagram convergence .70-1. The corridor is four mosaic surfaces (L, R, ceiling, floor = ceiling texture) with the 22 content panels lying exactly on them.

import { MOSAIC as M } from '../data/social-mosaic.js';

const D2R = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const seg = (p, a, b) => clamp((p - a) / (b - a));
const mix = (A, B, t) => ({ x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), z: lerp(A.z, B.z, t), ry: lerp(A.ry, B.ry, t), rx: lerp(A.rx, B.rx, t), rz: lerp(A.rz, B.rz, t), s: lerp(A.s, B.s, t) });

// Phone design size (px). The grid constants are the single source for both the DOM layout of the screen and the landing targets of the nine flying tiles.
export const PH = { w: 360, h: 740, sw: 340, sh: 720, gridTop: 296, cell: 112, gap: 2, zf: 7 };
export const cellCenter = (k) => ({ x: -PH.sw / 2 + (k % 3) * (PH.cell + PH.gap) + PH.cell / 2, y: -PH.sh / 2 + PH.gridTop + Math.floor(k / 3) * (PH.cell + PH.gap) + PH.cell / 2 });

export const CHAPTER_RANGES = [[-1, 0.2], [0.18, 0.42], [0.4, 0.68], [0.66, 0.88], [0.86, 2]]; // caption windows: they overlap so one fades out while the next fades in
const CAM_MAX = 2400;         // forward travel at nominal scale (k = 1); everything in z scales with the tunnel size
const camAt = (p, k) => CAM_MAX * k * (1 - (1 - clamp(p / 0.62)) ** 1.9); // keeps moving through phase B and eases to rest at .62
const ROWS = [[0, 1, 16, 17, 18, 8, 9], [2, 3, 4, 5, 10, 11, 12, 13], [6, 7, 19, 20, 21, 14, 15]]; // slots per gallery row, left to right (top, middle, bottom)
const ROWS_M = [[0, 1, 16], [2, 8, 9], [5, 10, 13], [15, 18, 20]]; // phones: four short rows
const ACTIVE = { desktop: null, tablet: [0, 1, 2, 3, 5, 8, 9, 10, 11, 13, 14, 16, 17, 18, 19, 20], mobile: [0, 1, 2, 5, 8, 9, 10, 13, 15, 16, 18, 20] };
// Final composition: panels that stay around the phone, in units of the phone height (desktop/tablet), or of the stage (stacked layouts).
const FIN = [{ slot: 1, dx: -0.6, dy: -0.3, z: -380, ry: 22, h: 0.26 }, { slot: 9, dx: 0.62, dy: -0.34, z: -420, ry: -22, h: 0.24 }, { slot: 3, dx: -0.64, dy: 0.28, z: -520, ry: 26, h: 0.24 }, { slot: 14, dx: 0.66, dy: 0.3, z: -480, ry: -24, h: 0.22 }];
const FIN_M = [{ slot: 1, dx: -0.36, dy: -0.4, z: -300, ry: 24, h: 0.12 }, { slot: 9, dx: 0.37, dy: -0.34, z: -300, ry: -24, h: 0.12 }];

// CSS rotation order used everywhere (see tf): a point is rotated about z, then x, then y
const rotV = (v, ry, rx, rz) => {
  const a = rz * D2R, b = rx * D2R, c = ry * D2R;
  let x = v.x * Math.cos(a) - v.y * Math.sin(a), y = v.x * Math.sin(a) + v.y * Math.cos(a), z = v.z;
  const y2 = y * Math.cos(b) - z * Math.sin(b), z2 = y * Math.sin(b) + z * Math.cos(b);
  return { x: x * Math.cos(c) + z2 * Math.sin(c), y: y2, z: -x * Math.sin(c) + z2 * Math.cos(c) };
};

export function makeLayout(W, H, tiles, mode) {
  const mobile = mode === 'mobile', act = ACTIVE[mode], stack = mobile || W < H; // stack: phone centred above the text (phones, tablets in portrait)
  const list = tiles.filter((t) => !act || act.includes(t.slot) || t.grid !== null);
  const d = Math.max(W, H) * (mobile ? 1 : 0.9);
  // the corridor cross-section is fixed at 3:2 (the textures are built for it); SC = world px per texture px, k = size of the tunnel relative to a 810px stage
  const hh = Math.min(0.5 * H, (0.52 * W) / 1.5), hw = 1.5 * hh, SC = (2 * hh) / M.wallH, k = SC / 1.95;
  const Lw = M.W * SC, zc = 1000 * k - Lw / 2, Hs = { L: 2 * hh, R: 2 * hh, C: 2 * hw, F: 2 * hw };
  const cam = (p) => camAt(p, k);
  const Hp = stack ? Math.min(H * 0.56, W * 1.2) : H * 0.82, sp = Hp / PH.h, rows = mobile ? ROWS_M : ROWS;
  const items = list.map((t) => {
    const r = M.rects[t.slot];
    if (r) return { t, surf: r.s, wd: r.w * SC, ht: r.h * SC, lx: (r.x + r.w / 2) * SC - Lw / 2, ly: (r.y + r.h / 2) * SC - Hs[r.s] / 2 };
    // floor slots (19-21) have no cell in the mosaic: they come up out of the floor as it recedes
    const wd = 260 * k, zw = -[2900, 3900, 4900][t.slot - 19] * k, xw = [0.35, -0.4, 0.08][t.slot - 19] * hw;
    return { t, surf: 'F', floor: true, wd, ht: (wd * t.h) / t.w, lx: zw - zc, ly: -xw };
  });
  const bySlot = new Map(items.map((it) => [it.t.slot, it]));
  const L = { W, H, d, k, SC, hh, hw, Lw, zc, mode, mobile, stack, items, bySlot, Hp, sp, cam };
  // the panels nearest the lens when the tunnel opens leave their surface first
  [...items].sort((a, b) => surfacePanel(b, 0.42, L).z - surfacePanel(a, 0.42, L).z).forEach((it, i) => { it.stag = (i / Math.max(1, items.length - 1)) * 0.12; });

  // gallery: three curved rows (concave toward the viewer), tile heights normalised per row, staggered depth and small individual rotations
  const rowH = Math.min(mobile ? 0.17 * H : 0.22 * H, (0.95 * W * (d + 250)) / d / Math.max(...rows.map((r) => r.map((s) => bySlot.get(s)).filter(Boolean).reduce((a, it) => a + it.t.w / it.t.h + 0.08, 0))));
  rows.forEach((row, ri) => {
    const its = row.map((s) => bySlot.get(s)).filter(Boolean), gap = rowH * 0.08;
    const widths = its.map((it) => (it.t.w / it.t.h) * rowH), total = widths.reduce((a, b) => a + b, 0) + gap * (its.length - 1);
    const Rg = total / 0.72; let cur = -total / 2;
    its.forEach((it, i) => {
      const sc = cur + widths[i] / 2, th = sc / Rg; cur += widths[i] + gap;
      const jit = ((it.t.slot * 37) % 11) / 11 - 0.5;
      it.gal = { x: Rg * Math.sin(th), y: (ri - (rows.length - 1) / 2) * rowH * 1.12 + (mobile ? -0.04 : 0.06) * H, z: -250 + Rg * (1 - Math.cos(th)) - 140 * (0.5 + jit) - (i % 2) * 90, ry: -th / D2R + jit * 7, rx: jit * -3, rz: 0, s: rowH / it.ht };
      const A = { ...it.gal }; A.x = (A.x < 0 ? -1 : 1) * (Math.abs(A.x) * 1.2 + 0.25 * W); A.z -= 520; A.s *= 0.78; it.aside = A; // the centre clears for the phone
    });
  });

  // the nine grid tiles converge on the phone; the final surround panels stay around it
  const px1 = stack ? 0 : 0.21 * W, py1 = stack ? -H / 2 + Hp / 2 + 0.04 * H : 0;
  items.forEach((it) => { if (it.t.grid !== null) { it.cell = cellCenter(it.t.grid); it.cellScale = PH.cell / it.wd; it.cropV = clamp((1 - it.wd / it.ht) / 2, 0, 0.45); } }); // the square grid cell shows the centre of the 3:4 tile
  (stack ? FIN_M : FIN).forEach((f) => {
    const it = bySlot.get(f.slot); if (!it || !f.h) return;
    const ux = stack ? W : Hp, uy = stack ? H : Hp, s = (f.h * uy) / it.ht;
    it.fin = { x: px1 + f.dx * ux, y: py1 + f.dy * uy, z: f.z, ry: f.ry, rx: 0, rz: 0, s };
  });
  return Object.assign(L, { px1, py1, rowH });
}

// The four corridor surfaces. u = how far the tunnel has opened: walls swing outward (far ends first), the ceiling lifts at its far end, the floor sinks.
export function surfacePose(sid, p, L) {
  const u = easeIO(seg(p, 0.28, 0.66)), { hw, hh, zc, W, H } = L;
  if (sid === 'L' || sid === 'R') { const sg = sid === 'L' ? -1 : 1; return { x: sg * lerp(hw, hw + 0.2 * W, u), y: 0, z: zc, ry: -sg * lerp(90, 99, u), rx: 0, rz: 0, a: 1 - 0.55 * ease(seg(p, 0.5, 0.74)) - 0.45 * ease(seg(p, 0.76, 0.9)) }; }
  if (sid === 'C') return { x: 0, y: -lerp(hh, hh + 0.5 * H, u), z: zc, ry: 0, rx: lerp(-90, -97, u), rz: -90, a: 1 - ease(seg(p, 0.42, 0.7)) };
  return { x: 0, y: lerp(hh, hh + 0.5 * H, u), z: zc, ry: 0, rx: lerp(90, 97, u), rz: 90, a: 0.9 * (1 - ease(seg(p, 0.4, 0.66))) };
}
// a panel sitting on its surface (eye space), following the surface as it unfolds
function surfacePanel(it, p, L) {
  const S = surfacePose(it.surf, p, L), v = rotV({ x: it.lx, y: it.ly, z: 1.5 }, S.ry, S.rx, S.rz);
  return { x: S.x + v.x, y: S.y + v.y, z: S.z + v.z + L.cam(p), ry: S.ry, rx: S.rx, rz: S.rz, s: 1, a: S.a };
}
const nearFade = (z, d) => 1 - clamp((z - 0.3 * d) / (0.5 * d));

const phonePose = (p, L) => {
  const a = ease(seg(p, 0.7, 0.92)), b = ease(seg(p, 0.9, 0.99));
  return { x: lerp(0, L.px1, b), y: lerp(0, L.py1, b), z: lerp(-2400, 0, a), ry: lerp(-40, -14, ease(seg(p, 0.7, 0.9))) + lerp(0, 10, b), rx: lerp(-4, -2, a), s: L.sp, alpha: clamp((p - 0.702) / 0.05) };
};
const phoneToWorld = (ph, c) => { // phone-local (design px) -> eye space
  // transform order (as in tf): translate, rotateY, rotateX, scale: so a point is scaled, tilted about x, then turned about y
  const lx = c.x * ph.s, ly = c.y * ph.s, lz = PH.zf * ph.s, ry = ph.ry * D2R, rx = ph.rx * D2R;
  const y1 = ly * Math.cos(rx) - lz * Math.sin(rx), z1 = ly * Math.sin(rx) + lz * Math.cos(rx);
  const x2 = lx * Math.cos(ry) + z1 * Math.sin(ry), z2 = -lx * Math.sin(ry) + z1 * Math.cos(ry);
  return { x: ph.x + x2, y: ph.y + y1, z: ph.z + z2 };
};
export const tf = (P) => `translate3d(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px,${P.z.toFixed(1)}px)${P.ry ? ` rotateY(${P.ry.toFixed(2)}deg)` : ''}${P.rx ? ` rotateX(${P.rx.toFixed(2)}deg)` : ''}${P.rz ? ` rotateZ(${P.rz.toFixed(1)}deg)` : ''} scale(${P.s.toFixed(4)})`;


// R: elements (planes[i], cells[k], phone, capsH/capsP/capsBox[5], copy, finLinks, lines, void, fogc, rails, endcap, surf{L,R,C,F}, decor); S: cached state so unchanged values are not rewritten
export function render(p, L, R, S) {
  const { items, d } = L, ph = phonePose(p, L);
  const win = (r, off = 0) => clamp(Math.min((p - r[0] - off) / 0.05, (r[1] - p + off) / 0.05));
  const setOp = (el, key, v) => { const t = v.toFixed(3); if (S[key] !== t) { S[key] = t; el.style.opacity = t; } };
  // surfaces
  const sp = {}; ['L', 'R', 'C', 'F'].forEach((sid) => { const P = surfacePose(sid, p, L); sp[sid] = P; R.surf[sid].style.transform = tf({ ...P, s: 1 }); setOp(R.surf[sid], `s${sid}`, P.a); });
  R.decor.style.transform = `translate3d(0,0,${L.cam(p).toFixed(1)}px)`;
  setOp(R.rails, 'rl', 1 - seg(p, 0.2, 0.36)); setOp(R.endcap, 'ec', 1 - seg(p, 0.28, 0.5));
  setOp(R.void, 'vd', lerp(0.97, 0.34, ease(seg(p, 0.3, 0.66)))); setOp(R.fogc, 'fg', 1 - ease(seg(p, 0.26, 0.52)));
  items.forEach((it, i) => {
    let P, alpha;
    const on = surfacePanel(it, p, L), sG = easeIO(seg(p, 0.42 + it.stag, 0.6 + it.stag));
    const aS = it.floor ? 0 : nearFade(on.z, d) * on.a;
    if (sG === 0) { P = on; alpha = aS; } else { P = mix(on, it.gal, sG); alpha = lerp(aS, 1, sG); }
    if (p > 0.7) {
      const stg = it.stag * 0.4, sA = easeIO(seg(p, 0.7 + stg, 0.8 + stg));
      if (it.t.grid !== null) {
        const k = it.t.grid, e = seg(p, 0.755 + 0.01 * k, 0.865 + 0.01 * k), ee = easeIO(e);
        const tgt = phoneToWorld(ph, it.cell), tgtP = { x: tgt.x, y: tgt.y, z: tgt.z, ry: ph.ry, rx: ph.rx, rz: 0, s: ph.s * it.cellScale };
        const arc = Math.sin(Math.PI * ee), side = k % 2 ? 1 : -1;
        P = mix(it.gal, tgtP, ee); P.y += -arc * 0.13 * L.H * side; P.z += arc * 260; P.x += arc * 0.05 * L.W * side;
        alpha = 1; it.crop = it.cropV * ee;
        const land = e >= 1; if (S.land[k] !== land) { S.land[k] = land; R.cells[k].style.opacity = land ? 1 : 0; }
        if (land) alpha = 0;
      } else {
        P = mix(it.gal, it.aside, sA);
        if (it.fin) { const f = easeIO(seg(p, 0.84, 0.97)); P = mix(P, it.fin, f); alpha = lerp(lerp(1, 0.38, sA), 0.9, f); } else alpha = lerp(1, 0, seg(p, 0.74, 0.86));
      }
    }
    alpha = clamp(alpha);
    const el = R.planes[i];
    el.style.transform = tf(P);
    if (S.a[i] !== alpha) { S.a[i] = alpha; el.style.opacity = alpha.toFixed(3); const v = alpha > 0.01 ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; }
    const sep = sG > 0.02; if (S.sep[i] !== sep) { S.sep[i] = sep; el.classList.toggle('is-sep', sep); }
    if (it.t.grid !== null) { const c = it.crop > 0.001 ? `inset(${(it.crop * 100).toFixed(2)}% 0)` : 'none'; if (S.c[i] !== c) { S.c[i] = c; el.style.clipPath = c; } }
  });
  if (p <= 0.7) items.forEach((it) => { if (it.t.grid !== null && S.land[it.t.grid]) { S.land[it.t.grid] = false; R.cells[it.t.grid].style.opacity = 0; } });
  // phone
  R.phone.style.transform = tf({ x: ph.x, y: ph.y, z: ph.z, ry: ph.ry, rx: ph.rx, rz: 0, s: ph.s });
  const pa = ph.alpha.toFixed(3); if (S.pa !== pa) { S.pa = pa; R.phone.style.opacity = pa; R.phone.style.visibility = ph.alpha > 0.01 ? 'visible' : 'hidden'; }
  // text: each chapter's headline fades and drifts up as it leaves and rises in from below; its supporting line follows with a small delay
  CHAPTER_RANGES.forEach((r, i) => {
    const a = win(r), b = win(r, 0.014), k1 = `h${i}`, k2 = `l${i}`, va = a.toFixed(3), vb = b.toFixed(3);
    const dy = (x) => (p < (r[0] + r[1]) / 2 ? (1 - x) * 16 : -(1 - x) * 16);
    if (S[k1] !== va) { S[k1] = va; R.capsH[i].style.opacity = va; R.capsH[i].style.transform = `translate3d(0,${dy(a).toFixed(1)}px,0)`; if (R.capsBox[i]) R.capsBox[i].style.opacity = va; }
    if (S[k2] !== vb) { S[k2] = vb; R.capsP[i].style.opacity = vb; R.capsP[i].style.transform = `translate3d(0,${dy(b).toFixed(1)}px,0)`; }
  });
  const ca = 1 - seg(p, 0.03, 0.15), cv = ca.toFixed(3);
  if (S.copy !== cv) { S.copy = cv; R.copy.style.opacity = cv; R.copy.style.transform = `translate3d(0,${((1 - ca) * -18).toFixed(1)}px,0)`; }
  const fa = win(CHAPTER_RANGES[4]); const vis = fa > 0.5 ? 'visible' : 'hidden'; if (S.fv !== vis) { S.fv = vis; R.finLinks.style.visibility = vis; }
  setOp(R.lines, 'ln', seg(p, 0.97, 1));
}

// the tiles shown at each breakpoint (mode), in slot order; the DOM is built from this, makeLayout() returns the same list
export const activeTiles = (tiles, mode) => tiles.filter((t) => !ACTIVE[mode] || ACTIVE[mode].includes(t.slot) || t.grid !== null);
export const FIN_SLOTS = (mobile) => (mobile ? FIN_M : FIN);
