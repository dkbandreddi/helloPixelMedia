import * as THREE from 'three';
import { processConfig as cfg, WORLD_H, LEVEL_INSET, MOBILE_QUERY } from './processConfig.js';

// Photonic crystal DNA. Two draw calls, no meshes, no lights, no depth buffer work:
//   1. one batched "fat line" mesh: fine filaments (two helical bundles) + the threads between them. Each segment is a camera-facing quad
//      widened in the vertex shader to a constant pixel width, so hairlines stay visible at any pixel ratio.
//   2. one THREE.Points: sparkling particles that ride the helix in the vertex shader (lavender / pearl / champagne), plus six soft halos for the active level.
// Everything is additive, so there is no sorting and no overdraw ordering problem. The group rotates; the levels, hover and shimmer are uniforms.
// Returns { dispose, setActive, setPaused, invalidate, config, stats }.
const LEVELS = 6, TAU = Math.PI * 2, PHASE = 0.9;
const SEG_PER_TWIST = [18, 28, 44];

function rng(seed) { // deterministic: same sculpture every load
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const common = /* glsl */`
uniform float uLy[6]; uniform float uHot[6]; uniform float uBand; uniform float uTime; uniform float uHover;
uniform float uNear; uniform float uFar; uniform float uBright; uniform float uShimSpd; uniform float uShimAmt;
uniform float uR; uniform float uTw; uniform float uH; uniform float uPhase;
float hotAt(float y){ float h = 0.0; for (int i = 0; i < 6; i++) h += uHot[i] * (1.0 - smoothstep(0.0, uBand, abs(y - uLy[i]))); return clamp(h, 0.0, 1.0); }
`;

const lineVertex = common + /* glsl */`
attribute vec3 aEnd; attribute float aSide; attribute float aT; attribute float aW; attribute float aB; attribute float aK; attribute float aSeed;
uniform vec2 uRes; uniform float uWidth; uniform float uGlow; uniform float uHigh; uniform float uTrans; uniform float uThread;
uniform vec3 uLav; uniform vec3 uViolet; uniform vec3 uWhite;
varying vec3 vCol; varying float vI; varying float vSide;
void main(){
  mat4 mvp = projectionMatrix * modelViewMatrix;
  vec4 p0 = mvp * vec4(position, 1.0), p1 = mvp * vec4(aEnd, 1.0);
  vec2 d = (p1.xy / p1.w - p0.xy / p0.w) * uRes * 0.5;
  vec2 n = normalize(vec2(-d.y, d.x) + 1e-6);
  vec4 cur = mix(p0, p1, aT);
  float wpx = uWidth * aW * (0.8 + 0.4 * uGlow);
  cur.xy += n * aSide * wpx * (1.0 / uRes) * cur.w;
  gl_Position = cur;
  vec3 lp = mix(position, aEnd, aT);
  float hot = hotAt(lp.y) * uHover;
  vec3 mv = (modelViewMatrix * vec4(lp, 1.0)).xyz;
  float depth = mix(0.42, 1.0, smoothstep(uFar, uNear, -mv.z));          // the far side of the helix recedes
  float shim = 1.0 - uShimAmt + uShimAmt * (0.5 + 0.5 * sin(uTime * uShimSpd * 1.3 + aSeed * 40.0));
  float pulse = pow(0.5 + 0.5 * sin(uTime * 0.55 + aSeed * 61.0), 14.0);   // now and then a fibre lights up for a moment
  float isThread = step(1.5, aK);
  vec3 lav = mix(uViolet, uLav, fract(aSeed * 5.7));
  vec3 base = mix(lav, uWhite, clamp(aK - 2.0 * isThread, 0.0, 1.0) * uHigh);
  vCol = mix(base, uWhite, hot * 0.5);
  vI = aB * uBright * depth * shim * (1.0 - uTrans) * mix(1.0, uThread, isThread) * (1.0 + hot * 2.4 + pulse * (0.5 + isThread * 1.5));
  vSide = aSide;
}`;
const lineFragment = /* glsl */`
varying vec3 vCol; varying float vI; varying float vSide;
void main(){
  float prof = 1.0 - abs(vSide);
  float a = prof * prof * (3.0 - 2.0 * prof) * vI;
  gl_FragColor = vec4(vCol, a);
  #include <colorspace_fragment>
}`;

const pointVertex = common + /* glsl */`
attribute float aT; attribute float aStrand; attribute float aRnd; attribute float aSpeed; attribute float aPhase; attribute float aSize; attribute vec2 aOff;
uniform float uTravel; uniform float uSize; uniform float uScale; uniform float uGoldShare; uniform float uPBright; uniform float uHaloI; uniform float uHaloSize; uniform float uHigh;
uniform vec3 uLav; uniform vec3 uViolet; uniform vec3 uWhite; uniform vec3 uGoldC; uniform float uPx;
varying vec3 vCol; varying float vA; varying float vHalo;
void main(){
  bool halo = aStrand > 1.5;
  vec3 p; float hot; float t = aT;
  if (halo) { int li = int(aSpeed + 0.5); p = vec3(0.0, uLy[li], 0.0); hot = uHot[li]; }
  else {
    t = fract(aT + uTime * aSpeed * uTravel);
    float th = uTw * 6.28318 * t + uPhase + aStrand * 3.14159;
    float rr = uR + aOff.x;
    p = vec3(rr * cos(th), (t - 0.5) * uH + aOff.y, rr * sin(th));
    hot = hotAt(p.y);
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = mix(0.4, 1.0, smoothstep(uFar, uNear, -mv.z));
  float shim = 1.0 - uShimAmt + uShimAmt * (0.5 + 0.5 * sin(uTime * uShimSpd * (1.0 + aPhase * 0.7) + aPhase * 40.0));
  float gold = step(aRnd, uGoldShare), white = step(aRnd, uGoldShare + 0.3) * (1.0 - gold);
  vCol = gold > 0.5 ? uGoldC : (white > 0.5 ? uWhite : mix(uViolet, uLav, fract(aRnd * 7.3)));
  float fade = halo ? 1.0 : smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.95, t);
  float hh = hot * uHover;
  float size = aSize * uSize * (gold > 0.5 ? 1.6 : (white > 0.5 ? 0.8 : 1.0)) * (1.0 + hh * 0.7);
  vA = halo ? hh * uHaloI * 0.55 : (0.35 + 0.65 * depth) * shim * uPBright * (1.0 + hh * 2.0 + white * (uHigh - 1.0) * 0.5) * fade;
  vHalo = halo ? 1.0 : 0.0;
  float px = (halo ? uHaloSize : size) * uScale / max(-mv.z, 0.1);
  gl_PointSize = halo ? px : max(px, 1.6 * uPx);
}`;
const pointFragment = /* glsl */`
uniform float uGlow;
varying vec3 vCol; varying float vA; varying float vHalo;
void main(){
  float f = max(1.0 - length(gl_PointCoord - 0.5) * 2.0, 0.0);
  float a; vec3 col = vCol;
  if (vHalo > 0.5) a = f * f * vA;
  else { float core = pow(f, 4.0), soft = pow(f, 1.7) * 0.32 * uGlow; a = (core + soft) * vA; col = mix(vCol, vec3(1.0), core * 0.55); }
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

export function createProcessDnaScene({ container, stage, state, staticMode, paused: startPaused, onFail }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true }); } catch (e) { onFail(e); return null; }
  const canvas = renderer.domElement;
  canvas.className = 'proc-canvas';
  container.appendChild(canvas);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene(), tilt = new THREE.Group(), group = new THREE.Group();
  scene.add(tilt); tilt.add(group);
  const camera = new THREE.PerspectiveCamera(cfg.camera.fov, 1, 1, 200);

  const shared = {
    uLy: { value: new Float32Array(LEVELS) }, uHot: { value: new Float32Array(LEVELS) }, uBand: { value: 0.5 }, uTime: { value: 0 }, uHover: { value: 1 },
    uNear: { value: 20 }, uFar: { value: 30 }, uBright: { value: 1 }, uShimSpd: { value: 1 }, uShimAmt: { value: 0.5 },
    uR: { value: 1 }, uTw: { value: 2.75 }, uH: { value: WORLD_H }, uPhase: { value: PHASE },
    uLav: { value: new THREE.Color() }, uViolet: { value: new THREE.Color() }, uWhite: { value: new THREE.Color() }, uGoldC: { value: new THREE.Color() },
    uGlow: { value: 1 }, uHigh: { value: 1 },
  };
  const blend = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false };
  const lineMat = new THREE.ShaderMaterial({ ...blend, side: THREE.DoubleSide, vertexShader: lineVertex, fragmentShader: lineFragment,
    uniforms: { ...shared, uRes: { value: new THREE.Vector2(1, 1) }, uWidth: { value: 1.3 }, uTrans: { value: 0 }, uThread: { value: 0.55 } } });
  const pointMat = new THREE.ShaderMaterial({ ...blend, vertexShader: pointVertex, fragmentShader: pointFragment,
    uniforms: { ...shared, uTravel: { value: 0.02 }, uSize: { value: 1 }, uScale: { value: 100 }, uGoldShare: { value: 0.1 }, uPBright: { value: 1 }, uHaloI: { value: 1 }, uHaloSize: { value: 1.6 }, uPx: { value: 1 } } });

  function applyMaterial() {
    const l = cfg.light, p = cfg.particles, h = cfg.hover;
    shared.uLav.value.set(l.lavender); shared.uViolet.value.set(l.violet); shared.uWhite.value.set(l.white); shared.uGoldC.value.set(l.gold);
    shared.uBright.value = l.brightness; shared.uGlow.value = l.glow; shared.uHigh.value = l.highlight;
    shared.uShimSpd.value = p.shimmerSpeed; shared.uShimAmt.value = p.shimmerAmount; shared.uHover.value = h.illum;
    lineMat.uniforms.uTrans.value = l.transparency; lineMat.uniforms.uThread.value = l.threadOpacity;
    lineMat.uniforms.uWidth.value = cfg.geometry.thickness * (mobile ? 1.2 : 1) * dprNow; // a phone-sized helix reads thin, so its fibres are 20% heavier
    pointMat.uniforms.uTravel.value = p.movement ? 0.02 * p.speed : 0; pointMat.uniforms.uSize.value = p.size;
    pointMat.uniforms.uGoldShare.value = p.gold; pointMat.uniforms.uPBright.value = p.brightness;
    invalidate();
  }

  // ---------- geometry ----------
  let meshes = [], geos = [], built = { key: '' };
  const levelY = new Float32Array(LEVELS);
  for (let i = 0; i < LEVELS; i++) levelY[i] = WORLD_H * (0.5 - LEVEL_INSET - (1 - 2 * LEVEL_INSET) * (i / (LEVELS - 1)));
  shared.uLy.value.set(levelY);

  function teardown() {
    meshes.forEach((m) => group.remove(m));
    geos.forEach((g) => g.dispose());
    meshes = []; geos = [];
  }

  // Segment batch: 4 vertices per segment (start/end x side) written straight into typed arrays; nothing runs per frame.
  function makeBatch(n) {
    const a = { pos: new Float32Array(n * 12), end: new Float32Array(n * 12), side: new Float32Array(n * 4), t: new Float32Array(n * 4),
      w: new Float32Array(n * 4), b: new Float32Array(n * 4), k: new Float32Array(n * 4), seed: new Float32Array(n * 4), n: 0 };
    a.add = (x0, y0, z0, x1, y1, z1, w, b, k, seed) => {
      const i = a.n++;
      for (let v = 0; v < 4; v++) {
        const o = (i * 4 + v) * 3, e = i * 4 + v;
        a.pos[o] = x0; a.pos[o + 1] = y0; a.pos[o + 2] = z0; a.end[o] = x1; a.end[o + 1] = y1; a.end[o + 2] = z1;
        a.side[e] = v & 1 ? 1 : -1; a.t[e] = v >> 1; a.w[e] = w; a.b[e] = b; a.k[e] = k; a.seed[e] = seed;
      }
    };
    return a;
  }

  function build(eff) {
    teardown();
    const { r, spread } = eff, g = cfg.geometry, pc = cfg.particles;
    const nf = Math.max(3, Math.round(g.filaments * (mobile ? 0.6 : 1)));
    const perTwist = SEG_PER_TWIST[Math.max(0, Math.min(2, g.quality - (mobile ? 1 : 0)))];
    const nseg = Math.ceil(perTwist * g.twists), tw = g.twists, H = WORLD_H;
    const rand = rng(7);

    // each filament has its own spot in a flattened band, a little wobble and a brightness; all deterministic
    const fil = [];
    for (let s = 0; s < 2; s++) for (let f = 0; f < nf; f++) {
      fil.push({ s, dr: (rand() - 0.5) * 1.3 * spread, dy: (rand() - 0.5) * 1.5 * spread, amp: 0.02 + rand() * 0.05, fr: 3 + rand() * 6, ph: rand() * TAU,
        w: 0.6 + rand() * 0.9, b: 0.35 + rand() * 0.65, white: rand() < 0.28 });
    }
    const point = (s, t, dr, dy, out) => {
      const ta = Math.min(1, t / 0.06, (1 - t) / 0.06), a = tw * TAU * t + PHASE + s * Math.PI, rr = r + dr * ta; dy *= ta;
      out[0] = rr * Math.cos(a); out[1] = (t - 0.5) * H + dy; out[2] = rr * Math.sin(a);
    };

    // threads: rows follow the level grid so the six process levels get the denser, brighter rows
    const k = Math.max(1, Math.round(g.threadRows)), gap = (H * (1 - 2 * LEVEL_INSET)) / (LEVELS - 1), step = gap / k;
    const room = H / 2 - spread * 2;
    const up_ = Math.floor((room - levelY[0]) / step), down_ = Math.floor((room + levelY[LEVELS - 1]) / step);
    const rows = [];
    for (let t = -up_; t <= (LEVELS - 1) * k + down_; t++) rows.push({ y: levelY[0] - t * step, level: t >= 0 && t % k === 0 && t / k < LEVELS });
    const perRow = Math.max(2, Math.round(5 * g.threadDensity * (mobile ? 0.6 : 1)));
    const threadCount = rows.reduce((n, row) => n + Math.round(perRow * (row.level ? 1.8 : 1)), 0);

    const B = makeBatch(nf * 2 * nseg + threadCount);
    const A = [0, 0, 0], Z = [0, 0, 0];
    for (const f of fil) {
      const seed = rand();
      for (let i = 0; i < nseg; i++) {
        const t0 = i / nseg, t1 = (i + 1) / nseg;
        point(f.s, t0, f.dr + Math.sin(t0 * f.fr * TAU + f.ph) * f.amp, f.dy + Math.cos(t0 * f.fr * 0.7 * TAU + f.ph) * f.amp, A);
        point(f.s, t1, f.dr + Math.sin(t1 * f.fr * TAU + f.ph) * f.amp, f.dy + Math.cos(t1 * f.fr * 0.7 * TAU + f.ph) * f.amp, Z);
        const patch = 0.6 + 0.4 * Math.pow(Math.sin(t0 * (5 + f.fr) + f.ph) * 0.5 + 0.5, 1.5); // brighter and dimmer stretches along one fibre
        B.add(A[0], A[1], A[2], Z[0], Z[1], Z[2], f.w, f.b * patch, f.white ? 0.9 : 0.1, seed);
      }
    }
    const tOfY = (y) => (y + H / 2) / H;
    for (const row of rows) {
      const n = Math.round(perRow * (row.level ? 1.8 : 1));
      for (let j = 0; j < n; j++) {
        const fa = fil[Math.floor(rand() * nf)], fb = fil[nf + Math.floor(rand() * nf)];
        const diag = rand() < 0.3 ? (rand() - 0.5) * step * 1.8 : 0;
        const ya = row.y + (rand() - 0.5) * step * 0.5, yb = ya + diag;
        if (Math.abs(ya) > H / 2 - spread || Math.abs(yb) > H / 2 - spread) continue;
        point(0, tOfY(ya), fa.dr, fa.dy, A); point(1, tOfY(yb), fb.dr, fb.dy, Z);
        const bright = rand() < 0.14 || (row.level && j === 0);
        B.add(A[0], A[1], A[2], Z[0], Z[1], Z[2], bright ? 0.9 : 0.35 + rand() * 0.35, bright ? 1.1 : 0.25 + rand() * 0.45, 2 + (bright ? 0.9 : rand() * 0.4), rand());
      }
    }
    const n = B.n, lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(B.pos.subarray(0, n * 12), 3));
    lg.setAttribute('aEnd', new THREE.BufferAttribute(B.end.subarray(0, n * 12), 3));
    [['aSide', B.side], ['aT', B.t], ['aW', B.w], ['aB', B.b], ['aK', B.k], ['aSeed', B.seed]].forEach(([nm, arr]) => lg.setAttribute(nm, new THREE.BufferAttribute(arr.subarray(0, n * 4), 1)));
    const idx = new Uint32Array(n * 6);
    for (let i = 0; i < n; i++) { const v = i * 4; idx.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], i * 6); }
    lg.setIndex(new THREE.BufferAttribute(idx, 1));
    const lines = new THREE.Mesh(lg, lineMat);

    // particles + 6 halos (halos are points with aStrand = 2, parked on the axis at a process level)
    const np = Math.round(pc.count * (mobile ? 0.45 : 1)), tot = np + LEVELS;
    const at = (c) => new Float32Array(tot * c);
    const P = { pos: at(3), t: at(1), strand: at(1), rnd: at(1), speed: at(1), phase: at(1), size: at(1), off: at(2) };
    for (let i = 0; i < np; i++) {
      const f = fil[Math.floor(rand() * fil.length)], big = rand() < 0.12;
      P.t[i] = rand(); P.strand[i] = f.s; P.off[i * 2] = f.dr; P.off[i * 2 + 1] = f.dy; P.rnd[i] = rand();
      P.speed[i] = rand() < 0.45 ? (0.5 + rand()) * (rand() < 0.5 ? 1 : -1) : 0; // the rest stay attached to their fibre
      P.phase[i] = rand(); P.size[i] = (big ? 0.13 : 0.04) + rand() * (big ? 0.07 : 0.05);
    }
    for (let l = 0; l < LEVELS; l++) { const i = np + l; P.strand[i] = 2; P.speed[i] = l; P.size[i] = 1; P.rnd[i] = 0.5; }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(P.pos, 3));
    [['aT', P.t, 1], ['aStrand', P.strand, 1], ['aRnd', P.rnd, 1], ['aSpeed', P.speed, 1], ['aPhase', P.phase, 1], ['aSize', P.size, 1], ['aOff', P.off, 2]]
      .forEach(([nm, arr, c]) => pg.setAttribute(nm, new THREE.BufferAttribute(arr, c)));
    const points = new THREE.Points(pg, pointMat);

    lines.renderOrder = 0; points.renderOrder = 1;
    [lines, points].forEach((m) => { m.frustumCulled = false; group.add(m); });
    meshes = [lines, points]; geos = [lg, pg];
    shared.uR.value = r; shared.uTw.value = tw;
    built = { key: buildKey(), r, spread };
    stats.geometry = { drawCalls: 2, segments: n, filaments: nf * 2, threads: threadCount, particles: np, vertices: n * 4 + tot };
  }
  const buildKey = () => { const g = cfg.geometry; return `${g.twists}|${g.filaments}|${g.spread}|${g.threadRows}|${g.threadDensity}|${g.quality}|${cfg.particles.count}|${mobile}`; };

  // ---------- camera, layout, size ----------
  const mq = window.matchMedia(MOBILE_QUERY);
  let mobile = mq.matches, cssW = 1, cssH = 1, visW = 1, visH = 1, dprBase = 1, dprNow = 1, baseY = 0;
  const lis = Array.from(stage.querySelectorAll('[data-level]'));
  const tmp = new THREE.Vector3();

  function setSize() {
    dprBase = Math.min(window.devicePixelRatio || 1, mobile ? cfg.perf.dprCapMobile : cfg.perf.dprCap);
    dprNow = Math.min(dprNow || dprBase, dprBase);
    renderer.setPixelRatio(dprNow);
    renderer.setSize(cssW, cssH, false);
    lineMat.uniforms.uRes.value.set(cssW * dprNow, cssH * dprNow);
    lineMat.uniforms.uWidth.value = cfg.geometry.thickness * dprNow;
    pointMat.uniforms.uPx.value = dprNow;
  }
  function layout() {
    const c = cfg.camera, g = cfg.geometry;
    camera.fov = c.fov; camera.aspect = cssW / cssH;
    visH = WORLD_H / g.frame / c.zoom; visW = visH * camera.aspect;
    const dist = visH / 2 / Math.tan((c.fov * Math.PI) / 360), tl = (c.tilt * Math.PI) / 180;
    camera.position.set(0, dist * Math.sin(tl), dist * Math.cos(tl));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    shared.uNear.value = dist - g.radius * 1.3; shared.uFar.value = dist + g.radius * 1.3;
    shared.uBand.value = ((WORLD_H * (1 - 2 * LEVEL_INSET)) / (LEVELS - 1) / 2.2) * cfg.hover.segWidth;
    pointMat.uniforms.uScale.value = (cssH * dprNow) / (2 * Math.tan((c.fov * Math.PI) / 360));
    group.position.x = c.x * visW; baseY = c.y * visH;
    // keep the helix inside its canvas on any aspect ratio; the filament band narrows with it
    const r0 = Math.min(g.radius, (visW / 2) * 0.92 - 0.1), ts = Math.max(0.35, Math.min(1, r0 / g.radius));
    const spread = g.spread * ts;
    const r = Math.max(0.15, Math.min(g.radius, (visW / 2) * 0.92 - spread * 1.4 - 0.08));
    if (Math.abs(r - built.r) > 0.005 || Math.abs(spread - built.spread) > 0.002 || buildKey() !== built.key) build({ r, spread });
    // publish the geometry to the stationary HTML: helix edge (fraction of canvas width from its centre) and each level's offset from its row
    const edge = ((r + spread * 1.4 + 0.08 * ts) * 1.03) / visW;
    stage.style.setProperty('--ex-l', (edge - c.x).toFixed(4));
    stage.style.setProperty('--ex-r', (edge + c.x).toFixed(4));
    for (let i = 0; i < LEVELS; i++) {
      tmp.set(0, levelY[i] + baseY, 0).project(camera);
      lis[i]?.style.setProperty('--dy', `${(((1 - tmp.y) / 2 - (i + 0.5) / LEVELS) * cssH).toFixed(1)}px`);
    }
  }
  function resize(w, h) {
    cssW = Math.max(1, Math.round(w)); cssH = Math.max(1, Math.round(h));
    mobile = mq.matches;
    setSize(); layout(); invalidate();
  }

  // ---------- state: highlight, pause, loop ----------
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  let active = -1, paused = !!startPaused, visible = false, disposed = false, raf = 0, last = 0, angle = staticMode ? -0.6 : 0, clock = staticMode ? 3 : 0;
  const tgt = new Float32Array(LEVELS), hot = shared.uHot.value;
  const stats = { frames: 0, geometry: null, get running() { return raf !== 0; } };
  shared.uTime.value = clock;

  function stepHot(dt) {
    const k = staticMode ? 1 : 1 - Math.exp(-dt * 8);
    let moving = false;
    for (let i = 0; i < LEVELS; i++) {
      tgt[i] = (active < 0 ? 0.16 : i === active ? 1 : 0.05) * state.lit[i]; // a faint glow marks each process level at rest
      const d = tgt[i] - hot[i];
      if (Math.abs(d) > 0.003) { hot[i] += d * k; moving = true; } else hot[i] = tgt[i];
    }
    return moving;
  }
  const canRun = () => visible && !document.hidden && !disposed;
  const animating = () => canRun() && !staticMode && !paused && !cfg.anim.paused;
  let ema = 1 / 60, slow = 0;
  function adapt(dt) {
    if (!cfg.perf.adaptive || dprNow <= 1) return;
    ema += (dt - ema) * 0.05;
    if (ema > 0.0215 && ++slow > 120) { dprNow = Math.max(1, dprNow - 0.25); slow = 0; ema = 1 / 60; setSize(); }
    else if (ema <= 0.0215) slow = 0;
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const run = animating();
    if (run) {
      angle -= cfg.anim.direction * (TAU / cfg.anim.period) * dt; // negative about +Y = clockwise seen from above
      clock += dt; shared.uTime.value = clock;
      adapt(dt);
    }
    group.rotation.y = angle;
    const live = !staticMode && !paused && !cfg.anim.paused;
    group.position.y = baseY + (cfg.anim.floatAmp && live ? Math.sin(clock * cfg.anim.floatSpeed * TAU) * cfg.anim.floatAmp * (visH / cssH) : 0);
    const kp = 1 - Math.exp(-dt * 6), par = (cfg.camera.parallax * Math.PI) / 180;
    ptr.sx += ((live ? ptr.x : 0) - ptr.sx) * kp; ptr.sy += ((live ? ptr.y : 0) - ptr.sy) * kp;
    tilt.rotation.x = ptr.sy * par; tilt.rotation.z = -ptr.sx * par;
    let moving = Math.abs((live ? ptr.x : 0) - ptr.sx) + Math.abs((live ? ptr.y : 0) - ptr.sy) > 0.002;
    if (stepHot(dt)) moving = true;
    renderer.render(scene, camera);
    stats.frames++;
    if (canRun() && (run || moving)) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf && canRun()) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function invalidate() { kick(); }
  function sync() { if (!canRun() && raf) { cancelAnimationFrame(raf); raf = 0; } else kick(); }

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }, { rootMargin: '100px' });
  io.observe(container);
  const ro = new ResizeObserver(([en]) => resize(en.contentRect.width, en.contentRect.height));
  ro.observe(container);
  document.addEventListener('visibilitychange', sync);
  const onMove = (e) => { if (e.pointerType !== 'mouse') return; ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1; invalidate(); };
  const onOut = () => { ptr.x = ptr.y = 0; invalidate(); };
  const hoverDevice = !staticMode && matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hoverDevice) { stage.addEventListener('pointermove', onMove, { passive: true }); stage.addEventListener('pointerleave', onOut); }
  const onLost = (e) => { e.preventDefault(); onFail(new Error('webglcontextlost')); };
  canvas.addEventListener('webglcontextlost', onLost);

  applyMaterial();
  const r0 = container.getBoundingClientRect();
  resize(r0.width || 1, r0.height || 1);

  return {
    config: cfg, stats, invalidate,
    setActive(i) { active = i; invalidate(); },
    setPaused(p) { paused = !!p; sync(); },
    apply(kind) {
      if (kind === 'material') applyMaterial();
      else if (kind === 'perf') { dprNow = 9; setSize(); invalidate(); }
      else { built.key = ''; applyMaterial(); layout(); invalidate(); } // 'geometry' | 'camera' | 'layout'
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf); raf = 0;
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', sync);
      stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onOut);
      canvas.removeEventListener('webglcontextlost', onLost);
      teardown();
      lineMat.dispose(); pointMat.dispose();
      renderer.dispose(); renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
