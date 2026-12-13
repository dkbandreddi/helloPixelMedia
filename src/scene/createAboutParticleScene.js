import * as THREE from 'three';
import vertexShader from './shaders/aboutParticleVertex.glsl?raw';
import fragmentShader from './shaders/aboutParticleFragment.glsl?raw';
import { aboutParticleConfig as cfg, cycle, layouts, pickCount, STICKY_QUERY } from './aboutParticleConfig.js';

const FOV = 35;
// The three words come from the official logo file, split into separate transparent PNGs (assetScale = bitmap px per PIXEL-bitmap px).
const WORDS = {
  hello: { url: '/brand/hpm-word-hello.png', assetScale: 0.5 },
  pixel: { url: '/brand/hpm-word-pixel.png', assetScale: 1 },
  media: { url: '/brand/hpm-word-media.png', assetScale: 0.5 },
};
const PIXEL_CAP = 344; // cap height of PIXEL's letters, in its own bitmap px

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

// Stack HELLO / PIXEL / MEDIA (centred) on one canvas and read its alpha once; particles are scattered over the opaque pixels.
function composeLogo(imgs) {
  const place = (key, scale) => {
    const w = WORDS[key], img = imgs[key];
    const k = key === 'pixel' ? 1 : (scale * PIXEL_CAP) / (img.naturalHeight * w.assetScale);
    return { img, w: img.naturalWidth * w.assetScale * k, h: img.naturalHeight * w.assetScale * k };
  };
  const rows = [place('hello', cfg.helloScale), place('pixel', 1), place('media', cfg.mediaScale)];
  const gap = cfg.wordSpacing * PIXEL_CAP;
  const unitsW = Math.max(...rows.map((r) => r.w));
  const unitsH = rows.reduce((t, r) => t + r.h, 0) + gap * 2;
  const W = 1000, f = W / unitsW, H = Math.ceil(unitsH * f);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  let y = 0;
  for (const r of rows) {
    ctx.drawImage(r.img, ((unitsW - r.w) / 2) * f, y * f, r.w * f, r.h * f);
    y += r.h + gap;
  }
  const data = ctx.getImageData(0, 0, W, H).data;
  const solid = [];
  for (let i = 0; i < W * H; i++) if (data[i * 4 + 3] > 128) solid.push(i);
  return { W, H, data, solid };
}

// Deterministic particle attributes (same seed -> same sculpture).
function buildAttributes(logo, count) {
  const { W, H, data, solid } = logo;
  const rng = mulberry32(cfg.seed);
  const start = new Float32Array(count * 3), target = new Float32Array(count * 3);
  const rand = new Float32Array(count * 4), misc = new Float32Array(count * 2);
  const aspect = H / W;
  const alphaAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : data[((y | 0) * W + (x | 0)) * 4 + 3]);
  const R = 6, dirs = 8;
  for (let i = 0; i < count; i++) {
    const idx = solid[(rng() * solid.length) | 0];
    const px = (idx % W) + rng(), py = ((idx / W) | 0) + rng();
    let empty = 0;
    for (let d = 0; d < dirs; d++) {
      const a = (d / dirs) * Math.PI * 2;
      if (alphaAt(px + Math.cos(a) * R, py + Math.sin(a) * R) < 128) empty++;
    }
    const edge = empty / dirs;
    const o = ((py | 0) * W + (px | 0)) * 4;
    const lum = (data[o] * 0.3 + data[o + 1] * 0.59 + data[o + 2] * 0.11) / 255;
    misc[i * 2] = edge;
    misc[i * 2 + 1] = Math.min(1, Math.max(0, (lum - 0.5) / 0.3));
    // logo space: width 1, centred, y up
    target[i * 3] = px / W - 0.5;
    target[i * 3 + 1] = -(py / H - 0.5) * aspect;
    target[i * 3 + 2] = (rng() - 0.5) * (1 - 0.5 * edge); // scaled by logoDepth in the shader
    // scattered cloud: a wide gaussian-ish blob trailing to the left
    const g = () => rng() + rng() + rng() - 1.5;
    start[i * 3] = -0.55 + g() * 1.3 - Math.pow(rng(), 2) * 0.8;
    start[i * 3 + 1] = g() * 0.8;
    start[i * 3 + 2] = g() * 0.9;
    rand[i * 4] = rng();
    rand[i * 4 + 1] = 0.75 + Math.pow(rng(), 3) * 1.1;
    rand[i * 4 + 2] = rng();
    rand[i * 4 + 3] = rng();
  }
  return { start, target, rand, misc, aspect };
}

/**
 * Independent particle scene for the About section. `state` ({assemble, exit, arrive}) is written by the
 * scroll timeline; this module only reads it. With `auto` it ignores `state` and runs its own looping clock inside the same render loop
 * (state.seek = seconds jumps that clock, e.g. to the start of the hold when arriving through the header). Returns { dispose }.
 */
export function createAboutParticleScene({ container, state, pointer = null, staticMode = false, auto = false, onFail = () => {} }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch (err) {
    onFail(err);
    return { dispose() {} };
  }
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'about-canvas';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const group = new THREE.Group();
  scene.add(group);

  const uniforms = {
    uTime: { value: 0 }, uAssemble: { value: 0 }, uExit: { value: 0 }, uArrive: { value: 0 },
    uSize: { value: 1 }, uPxPerUnit: { value: 1 }, uTurb: { value: 0 }, uFreq: { value: 1 }, uSwirl: { value: 0 },
    uStagger: { value: 0.4 }, uEdge: { value: 0 }, uBright: { value: 1 }, uDepth: { value: 1 }, uDispersion: { value: 1 },
    uSharp: { value: 0.8 }, uMinPx: { value: 1.8 }, uPointer: { value: new THREE.Vector2() }, uHoverOn: { value: 0 }, uHoverR: { value: 0.1 }, uHoverS: { value: 0.04 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, blending: THREE.NormalBlending, premultipliedAlpha: true,
  });
  let geometry = null, points = null, disposed = false, visible = false, raf = 0, last = 0, logo = null, imgs = null;
  const sm = { x: 0.5, y: 0.5, on: 0 }; // smoothed cursor, 0..1 inside the canvas
  const live = { assemble: 0, exit: 0, arrive: 0 };

  const onLost = (e) => { e.preventDefault(); onFail(new Error('webglcontextlost')); };
  canvas.addEventListener('webglcontextlost', onLost);

  let cssW = 1, cssH = 1, sized = false;
  const view = { vw: 1, vh: 1, scale: 1, x: 0, y: 0 };
  function layout() {
    const stacked = !window.matchMedia(STICKY_QUERY).matches;
    const L = stacked ? layouts.stacked : layouts.side;
    const dist = cfg.cameraDistance;
    camera.position.set(0, 0, dist);
    camera.aspect = cssW / cssH;
    camera.updateProjectionMatrix();
    const vh = 2 * dist * Math.tan((FOV * Math.PI) / 360), vw = vh * camera.aspect;
    // the wordmark is wide, so on a narrow stage it is limited by width; it never exceeds the stage height either
    const logoW = Math.min(vw * L.widthFrac, (vh * 0.82) / (logo ? logo.aspect : 0.55)) * cfg.logoScale;
    view.vw = vw; view.vh = vh; view.scale = logoW; view.x = group.position.x; view.y = group.position.y;
    group.scale.setScalar(logoW);
    group.position.set((L.x - 0.5) * vw, (0.5 - L.y) * vh, 0);
    view.x = group.position.x; view.y = group.position.y;
    uniforms.uPxPerUnit.value = (cssH * renderer.getPixelRatio()) / (2 * Math.tan((FOV * Math.PI) / 360));
    uniforms.uSize.value = cfg.size * logoW;
    uniforms.uDispersion.value = cfg.dispersion;
  }

  function resize() {
    const r = container.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    const ratio = Math.min(window.devicePixelRatio || 1, cfg.dprCap);
    // a mobile URL bar showing or hiding fires the observer without changing the box: reallocating (and clearing) the canvas then would flicker
    if (w === cssW && h === cssH && ratio === renderer.getPixelRatio() && sized) return;
    sized = true; cssW = w; cssH = h;
    renderer.setPixelRatio(ratio);
    renderer.setSize(cssW, cssH, false);
    layout();
    if (!raf) renderOnce();
  }

  function applyUniforms() {
    uniforms.uTurb.value = cfg.turbulence;
    uniforms.uFreq.value = cfg.noiseFreq;
    uniforms.uSwirl.value = cfg.swirl;
    uniforms.uStagger.value = Math.min(0.9, cfg.stagger);
    uniforms.uEdge.value = cfg.edgeDispersion;
    uniforms.uBright.value = cfg.brightness;
    uniforms.uDepth.value = cfg.logoDepth;
    uniforms.uSharp.value = cfg.sharpness;
    uniforms.uHoverR.value = cfg.hoverRadius;
    uniforms.uHoverS.value = cfg.hoverStrength;
    layout();
  }

  async function rebuild() {
    if (!imgs) {
      const keys = Object.keys(WORDS);
      const loaded = await Promise.all(keys.map((k) => loadImage(WORDS[k].url)));
      imgs = Object.fromEntries(keys.map((k, i) => [k, loaded[i]]));
      if (disposed) return;
    }
    logo = composeLogo(imgs);
    const count = cfg.count || pickCount();
    const a = buildAttributes(logo, count);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a.target, 3)); // placeholder, required by three
    g.setAttribute('aTarget', new THREE.BufferAttribute(a.target, 3));
    g.setAttribute('aStart', new THREE.BufferAttribute(a.start, 3));
    g.setAttribute('aRand', new THREE.BufferAttribute(a.rand, 4));
    g.setAttribute('aMisc', new THREE.BufferAttribute(a.misc, 2));
    logo.aspect = a.aspect;
    if (!points) { points = new THREE.Points(g, material); points.frustumCulled = false; group.add(points); }
    else points.geometry = g;
    if (geometry) geometry.dispose();
    geometry = g;
    applyUniforms();
    if (!raf) renderOnce();
  }

  const total = cycle.form + cycle.hold + cycle.release + cycle.drift, ease = (x) => x * x * (3 - 2 * x);
  let clock = 0, run = 0;
  // form (dispersed -> logo), hold, release (logo -> dispersed, the same path back), drift; the loop closes on itself, so there is no reset to hide
  function stepCycle(dt) {
    if (state.seek != null) { clock = state.seek; run = 1; state.seek = null; }
    clock = (clock + dt) % total; run += dt;
    const { form, hold, release } = cycle;
    const a = clock < form ? ease(clock / form) : clock < form + hold ? 1 : clock < form + hold + release ? ease(1 - (clock - form - hold) / release) : 0;
    return { assemble: a, exit: 0, arrive: Math.min(1, run / 0.8) };
  }

  function frame(dt) {
    const s = auto && !staticMode ? stepCycle(dt) : state;
    live.assemble = Math.min(1, s.assemble * cfg.speed); live.exit = s.exit; live.arrive = s.arrive;
    uniforms.uTime.value += dt;
    uniforms.uAssemble.value = live.assemble;
    uniforms.uExit.value = live.exit;
    uniforms.uArrive.value = live.arrive;
    // cursor: smoothed, then mapped into logo space; parallax is a few degrees at most
    const hovering = !!(pointer && pointer.on && !staticMode);
    const kf = 1 - Math.exp(-dt * 7 * cfg.returnSpeed), kh = 1 - Math.exp(-dt * 4 * cfg.returnSpeed);
    if (pointer) { sm.x += (pointer.x - sm.x) * kf; sm.y += (pointer.y - sm.y) * kf; }
    sm.on += ((hovering ? 1 : 0) - sm.on) * kh;
    const yaw = (cfg.cameraAngle * Math.PI) / 180;
    const wx = (sm.x - 0.5) * view.vw - view.x, wy = (0.5 - sm.y) * view.vh - view.y;
    uniforms.uPointer.value.set(wx / Math.cos(yaw) / view.scale, wy / view.scale);
    uniforms.uHoverOn.value = sm.on;
    const par = (cfg.parallax * 3 * Math.PI) / 180 * sm.on;
    group.rotation.y = yaw + (sm.x - 0.5) * 2 * par + Math.sin(uniforms.uTime.value * 0.25) * 0.03;
    group.rotation.x = (sm.y - 0.5) * 2 * par;
    if (live.arrive > 0.001 && points) renderer.render(scene, camera);
    else renderer.clear();
  }
  function renderOnce() { if (!disposed) frame(0); }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    frame(dt);
  }
  function sync() {
    const run = visible && !document.hidden && !staticMode && !disposed;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }, { rootMargin: '150px' });
  io.observe(container);
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  document.addEventListener('visibilitychange', sync);

  resize();
  rebuild().then(() => { if (staticMode) renderOnce(); }).catch((err) => { if (!disposed) onFail(err); });

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf); raf = 0;
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('webglcontextlost', onLost);
      if (geometry) geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
