import * as THREE from 'three';
import gsap from 'gsap';
import PATHS from './icon-paths.json';
import { EARTH_DEFAULTS, LOGO_PLANES, cloneConfig } from './heroEarthConfig.js';
import { earthVertex, earthFragment, atmoVertex, atmoFragment } from './earthShaders.js';

/* Hero V2, "The Digital World": a textured Earth with platform logos orbiting on three inclined planes.
   One WebGL context, one render loop (paused offscreen / in hidden tabs), no post-processing, no environment map.
   The laptop version is kept in git: tag `hero-laptop-v1`. */
export function createHeroScene({ hero, canvasHost, copyEl, navEl, panel, tuneBtn }) {
const LOW = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CFG = cloneConfig();
if (LOW) { CFG.performance.dprCap = 1.5; CFG.performance.segments = 40; }

const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

const canvas = document.createElement('canvas');
canvas.id = 'gl'; canvas.setAttribute('aria-hidden', 'true'); canvasHost.appendChild(canvas);
const ac = new AbortController(), signal = ac.signal;
let raf = 0, disposed = false, heroIO = null, heroRO = null, guiOff = () => {}, disposeScene = () => {}, tl = null;

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no gl');
} catch (e) { renderer = null; document.body.classList.add('nogl'); }

let api = { config: CFG };
if (renderer) {
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(CFG.camera.fov, 1, 0.5, 40);

/* ---------- state read by the loop (the entrance timeline writes into I) ---------- */
const I = { earth: 0, atmo: 0, lines: 0, logo: [] };
let T = 0, ready = false, firstFrame = true, running = false, heroVis = true, last = 0, still = 0, quality = 1;
let cw = 1, ch = 1, narrow = false, adaptMs = 0, adaptN = 0, adaptCool = 0;
const ptr = { x: 0, y: 0, sx: -9999, sy: -9999, active: false }, ptrS = { x: 0, y: 0 };

/* ---------- lights (only the logo slabs are lit; the Earth shades itself) ---------- */
const hemi = new THREE.HemisphereLight(0xe6dcff, 0x3a2470, 1.1); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-3, 3, 5); scene.add(key);

/* ---------- Earth ---------- */
const sunWorld = new THREE.Vector3(-0.62, 0.42, 0.66).normalize();
const earthU = {
  uDay: { value: null }, uLights: { value: null }, uRelief: { value: null }, uClouds: { value: null },
  uSun: { value: new THREE.Vector3() }, uBright: { value: 1 }, uCity: { value: 1 }, uBump: { value: 0.5 },
  uCloud: { value: 0.4 }, uCloudShift: { value: 0 }, uGlow: { value: new THREE.Color() }, uRim: { value: 1 }, uAlpha: { value: 0 },
};
const earthMat = new THREE.ShaderMaterial({ vertexShader: earthVertex, fragmentShader: earthFragment, uniforms: earthU, transparent: true });
let earthGeo = null;
const earthTilt = new THREE.Group(), earth = new THREE.Mesh(new THREE.BufferGeometry(), earthMat);
earth.renderOrder = 1; earthTilt.add(earth);
const rig = new THREE.Group(); rig.add(earthTilt); scene.add(rig);
function buildEarthGeometry() {
  const seg = Math.round(CFG.performance.segments * (quality < 0.8 ? 0.75 : 1));
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75));
  earth.geometry.dispose(); earth.geometry = g; earthGeo = g;
}

/* ---------- atmosphere shell ---------- */
const atmoU = { uColor: { value: new THREE.Color() }, uI: { value: 1 }, uF0: { value: 0.4 }, uSun: earthU.uSun, uAlpha: { value: 0 } };
const atmo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
  vertexShader: atmoVertex, fragmentShader: atmoFragment, uniforms: atmoU, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
atmo.renderOrder = 3; earthTilt.parent.add(atmo);

/* ---------- logos ---------- */
const tile = new THREE.Shape();
{ const h = 0.5, r = 0.24;
  tile.moveTo(-h + r, -h); tile.lineTo(h - r, -h); tile.absarc(h - r, -h + r, r, -Math.PI / 2, 0);
  tile.lineTo(h, h - r); tile.absarc(h - r, h - r, r, 0, Math.PI / 2); tile.lineTo(-h + r, h);
  tile.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI); tile.lineTo(-h, -h + r); tile.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5); }
const BEVEL = 0.045, SPAN = 1 + 2 * BEVEL;
const slabGeo = new THREE.ExtrudeGeometry(tile, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.035, bevelSize: BEVEL, bevelSegments: 3, curveSegments: 10 });
slabGeo.translate(0, 0, -0.035); // group 0 = caps (front/back), group 1 = sides

const BRAND = {
  instagram: '#e1306c', youtube: '#ff2d3f', linkedin: '#3a8de0', facebook: '#2f7dff', x: '#f2f2f6', tiktok: '#f2f2f6', pinterest: '#f0334d', google: '#8ab4f8',
};
function glyph(c, id) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (id === 'instagram') { const g = c.createLinearGradient(0, 24, 24, 0); [[0, '#fdd45a'], [.4, '#fd5949'], [.7, '#d6249f'], [1, '#6a4be0']].forEach(([o, k]) => g.addColorStop(o, k)); c.fillStyle = g; c.fill(new Path2D(PATHS.instagram)); }
  else if (id === 'tiktok') {
    const p = new Path2D(PATHS.tiktok);
    c.save(); c.translate(-.55, -.45); c.fillStyle = '#25f4ee'; c.fill(p); c.restore();
    c.save(); c.translate(.55, .45); c.fillStyle = '#fe2c55'; c.fill(p); c.restore();
    c.fillStyle = '#fff'; c.fill(p);
  } else if (PATHS[id]) { c.fillStyle = id === 'x' ? '#fff' : id === 'youtube' ? '#ff1f3a' : id === 'facebook' ? '#1877f2' : '#e60023'; c.fill(new Path2D(PATHS[id])); }
  else if (id === 'linkedin') {
    c.fillStyle = '#2f8be8'; c.fillRect(3.4, 9, 3.8, 11.5); c.beginPath(); c.arc(5.3, 5.3, 2.2, 0, 7); c.fill();
    c.fill(new Path2D('M9.6 9h3.6v1.6c.6-1 1.8-1.9 3.6-1.9 2.8 0 4.4 1.9 4.4 5.3v6.5h-3.8v-5.9c0-1.6-.6-2.6-2-2.6-1.4 0-2.2 1-2.2 2.6v5.9H9.6z'));
  } else if (id === 'google') { // four-colour "G" built from arcs
    const arc = (col, a, b) => { c.strokeStyle = col; c.lineWidth = 4.4; c.beginPath(); c.arc(12, 12, 7.2, a * DEG, b * DEG); c.stroke(); };
    c.lineCap = 'butt';
    arc('#ea4335', 205, 322); arc('#fbbc05', 140, 205); arc('#34a853', 52, 140); arc('#4285f4', 2, 52);
    c.fillStyle = '#4285f4'; c.fillRect(11.6, 9.9, 9.2, 4.3);
  }
}
function drawTile(ic) { // baked glass tile: tinted translucent body, rim, sheen, brand wash, glyph
  const c = ic.cv.getContext('2d'), S = 256, k = S / SPAN, o = BEVEL * k, W = k, R = 0.24 * k;
  c.clearRect(0, 0, S, S);
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const tint = new THREE.Color(CFG.logos.tint), a = 1 - CFG.logos.transparency * 0.55; // transparency 0 = dense, 1 = clear
  rr(o, o, W, W, R);
  const body = c.createLinearGradient(0, o, 0, o + W);
  body.addColorStop(0, `rgba(${tint.r * 255 + 40 | 0},${tint.g * 255 + 30 | 0},${tint.b * 255 + 70 | 0},${a})`);
  body.addColorStop(1, `rgba(${tint.r * 255 | 0},${tint.g * 255 | 0},${tint.b * 255 | 0},${a * 1.05})`);
  c.fillStyle = body; c.fill();
  c.save(); rr(o, o, W, W, R); c.clip();
  c.fillStyle = BRAND[ic.id] + '26'; c.fillRect(0, 0, S, S); // brand wash, 15%
  const sheen = c.createLinearGradient(o, o, o + W * .55, o + W * .9);
  sheen.addColorStop(0, `rgba(255,255,255,${0.26 * CFG.logos.edge})`); sheen.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = sheen; c.fillRect(0, 0, S, S);
  c.restore();
  const rim = c.createLinearGradient(o, o, o + W, o + W);
  rim.addColorStop(0, `rgba(226,214,255,${0.85 * CFG.logos.edge})`); rim.addColorStop(.5, `rgba(180,150,255,${0.2 * CFG.logos.edge})`); rim.addColorStop(1, `rgba(200,180,255,${0.5 * CFG.logos.edge})`);
  c.strokeStyle = rim; c.lineWidth = 3.2; rr(o + 1.6, o + 1.6, W - 3.2, W - 3.2, R - 1.6); c.stroke();
  const g = S * .52 / 24, off = (S - 24 * g) / 2;
  c.save(); c.translate(off, off); c.scale(g, g); glyph(c, ic.id); c.restore();
  ic.tex.needsUpdate = true;
  ic.side.color.set(tint).offsetHSL(0, 0, 0.06);
}
const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
const logoGroup = new THREE.Group(); rig.add(logoGroup);
const planes = CFG.orbits.planes.map(() => ({ group: new THREE.Group(), line: null, ang: 0, quat: new THREE.Quaternion(), icons: [] }));
const icons = [];
LOGO_PLANES.forEach((ids, p) => ids.forEach((id, k) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  tex.repeat.set(1 / SPAN, 1 / SPAN); tex.offset.set(0.5, 0.5); // cap UVs are shape coordinates (-0.5..0.5 plus bevel)
  const cap = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const side = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(slabGeo, [cap, side]); mesh.renderOrder = 4;
  const ic = { idx: icons.length, id, plane: p, k, n: ids.length, cv, tex, cap, side, mesh, hover: 0, dim: 1, alpha: 0, pos: new THREE.Vector3() };
  drawTile(ic); logoGroup.add(mesh); planes[p].icons.push(ic); icons.push(ic); I.logo.push(0);
}));

/* ---------- orbit lines: one unit circle per plane, scaled/rotated to the plane (no per-frame geometry work) ---------- */
const circ = []; for (let i = 0; i < 160; i++) { const t = i / 160 * TAU; circ.push(new THREE.Vector3(Math.cos(t), 0, Math.sin(t))); }
const lineGeo = new THREE.BufferGeometry().setFromPoints(circ);
const lineMats = planes.map(() => new THREE.LineBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0, depthWrite: false }));
planes.forEach((pl, i) => { pl.line = new THREE.LineLoop(lineGeo, lineMats[i]); pl.line.renderOrder = 2; pl.group.add(pl.line); rig.add(pl.group); });

/* ---------- textures: loaded once, uploaded before the entrance so nothing hitches during it ---------- */
const loader = new THREE.TextureLoader();
const load = (name, srgb) => new Promise((res, rej) => loader.load(`/earth/${name}`, t => {
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = maxAniso; t.wrapS = THREE.RepeatWrapping; res(t);
}, undefined, rej));
const big = !LOW ? '2048' : '1024';
const texs = [];
Promise.all([load(`earth-day-${big}.jpg`, true), load(`earth-lights-${big}.jpg`, false), load('earth-relief-1024.jpg', false), load('earth-clouds-1024.jpg', false)])
  .then(async ([day, lights, relief, clouds]) => {
    if (disposed) { [day, lights, relief, clouds].forEach(t => t.dispose()); return; }
    texs.push(day, lights, relief, clouds);
    earthU.uDay.value = day; earthU.uLights.value = lights; earthU.uRelief.value = relief; earthU.uClouds.value = clouds;
    applyAll();
    texs.forEach(t => renderer.initTexture(t)); icons.forEach(ic => renderer.initTexture(ic.tex));
    try { await renderer.compileAsync(scene, camera); } catch (e) { /* first render compiles instead */ }
    if (disposed) return;
    ready = true; invalidate(); playEntrance();
  })
  .catch(() => { if (!disposed) document.body.classList.add('nogl'); });

/* ---------- applying config ---------- */
function applyAll() {
  const E = CFG.earth, A = CFG.atmosphere, L = CFG.logos, O = CFG.orbits;
  earthU.uBright.value = E.brightness; earthU.uCity.value = E.city; earthU.uBump.value = E.bump; earthU.uCloud.value = E.clouds;
  earthU.uGlow.value.set(A.color); earthU.uRim.value = A.rim;
  atmoU.uColor.value.set(A.color); atmoU.uI.value = A.intensity;
  const ra = 1 + A.thickness; atmo.scale.setScalar(ra); atmoU.uF0.value = Math.sqrt(1 - 1 / (ra * ra));
  earthTilt.rotation.z = E.tilt * DEG;
  icons.forEach(drawTile);
  planes.forEach((pl, i) => {
    const P = O.planes[i];
    pl.quat.setFromEuler(new THREE.Euler(P.tilt * O.inclination * DEG, P.node * DEG, 0, 'YXZ'));
    pl.group.quaternion.copy(pl.quat);
    pl.group.scale.set(P.radius * O.radius, 1, P.radius * O.radius * (1 - O.eccentricity));
    pl.line.visible = O.lines;
  });
  if (!earthGeo) buildEarthGeometry();
  invalidate();
}
function applyPerf() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, CFG.performance.dprCap) * quality);
  renderer.setSize(cw, ch, false);
}
function qualityChanged() { quality = CFG.performance.quality; buildEarthGeometry(); applyPerf(); invalidate(); }

/* ---------- layout: Earth right of the copy on wide screens, below it on narrow ones ---------- */
const view = { cx: 0.68, cy: 0.5, pxR: 300 };
let textRects = []; // where the headline, paragraph and buttons actually sit (logos dim while passing over them)
const fitRadius = () => {
  let r = 0; for (let i = 0; i < 3; i++) r = Math.max(r, CFG.orbits.planes[i].radius * CFG.orbits.radius);
  return Math.max(r + CFG.logos.size * 0.7, CFG.earth.size * (1 + CFG.atmosphere.thickness));
};
function measure() {
  const hr = hero.getBoundingClientRect();
  cw = Math.max(1, hr.width); ch = Math.max(1, hr.height);
  narrow = cw < 900;
  document.body.dataset.layout = narrow ? 'center' : 'side';
  // actual text extents (Range gives the wrapped lines, not the full-width block boxes)
  textRects = []; let textRight = 0, textBottom = 0;
  for (const el of copyEl.querySelectorAll('.hero-brand,h1,.lede,.statement,.ctas')) {
    const rg = document.createRange(); rg.selectNodeContents(el.querySelector('.masked-heading__measure') ?? el);
    const r = el.matches('.ctas') ? el.getBoundingClientRect() : rg.getBoundingClientRect();
    if (!r.width) continue;
    textRects.push({ l: r.left - hr.left - 20, r: r.right - hr.left + 20, t: r.top - hr.top - 14, b: r.bottom - hr.top + 14 });
    textRight = Math.max(textRight, r.right - hr.left); textBottom = Math.max(textBottom, r.bottom - hr.top);
  }
  const fit = fitRadius(), edge = Math.max(10, Math.min(24, cw * 0.025)), atmoK = (1 + CFG.atmosphere.thickness) / fit;
  if (narrow) { // Earth centred in the space under the copy
    const top = Math.min(textBottom + 16, ch * 0.78), room = Math.max(ch - top - edge, ch * 0.2);
    view.pxR = Math.min(cw * 0.47, room / 2); view.cx = 0.5; view.cy = (ch - edge - view.pxR) / ch;
  } else { // Earth to the right of the copy: its atmosphere never reaches the text, and the system stays inside the viewport
    const free = cw - edge - textRight - 16;
    view.pxR = Math.max(Math.min(cw * 0.31, ch * 0.48, free / (1 + atmoK)), ch * 0.18);
    view.cx = (cw - edge - view.pxR) / cw; view.cy = 0.5;
  }
  applyPerf();
  camera.aspect = cw / ch;
  camera.setViewOffset(cw, ch, -cw * (view.cx - 0.5 + CFG.camera.posX), -ch * (view.cy - 0.5 - CFG.camera.posY), cw, ch);
  camera.fov = CFG.camera.fov; camera.updateProjectionMatrix();
  invalidate();
}

/* ---------- input ---------- */
if (FINE && !REDUCED) {
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    ptr.sx = e.clientX - r.left; ptr.sy = e.clientY - r.top;
    ptr.x = ptr.sx / r.width * 2 - 1; ptr.y = -(ptr.sy / r.height * 2 - 1); ptr.active = true; invalidate();
  }, { passive: true, signal });
  hero.addEventListener('pointerleave', () => { ptr.x = 0; ptr.y = 0; ptr.active = false; ptr.sx = ptr.sy = -9999; invalidate(); }, { signal });
}

/* ---------- entrance (GSAP): Earth + scale, atmosphere, logos staggered, orbit lines ---------- */
function playEntrance() {
  tl && tl.kill();
  const N = CFG.entrance;
  if (REDUCED) { I.earth = I.atmo = I.lines = 1; I.logo.fill(1); invalidate(); return; }
  I.earth = I.atmo = I.lines = 0; I.logo.fill(0);
  tl = gsap.timeline({ onUpdate: invalidate });
  tl.to(I, { earth: 1, duration: N.earth, ease: 'power2.out' }, 0)
    .to(I, { atmo: 1, duration: N.atmosphere, ease: 'power1.out' }, 0.15)
    .to(I, { lines: 1, duration: N.orbitLines, ease: 'power1.out' }, 0.45);
  I.logo.forEach((_, i) => tl.to(I.logo, { [i]: 1, duration: 0.5, ease: 'power2.out' }, 0.3 + i * N.logoStagger));
}

/* ---------- loop ---------- */
const V = new THREE.Vector3(), Pw = new THREE.Vector3(), camDir = new THREE.Vector3();
const sunV = earthU.uSun.value;

function step(dt) {
  const E = CFG.earth, O = CFG.orbits, C = CFG.camera, L = CFG.logos;
  const sim = REDUCED ? 0 : dt;
  T += sim;
  const mk = REDUCED || !FINE ? 0 : 1;
  ptrS.x = damp(ptrS.x, ptr.x, C.smoothing, dt); ptrS.y = damp(ptrS.y, ptr.y, C.smoothing, dt);

  /* camera: fit the whole orbital system into the free area, then add a few degrees of parallax */
  const fit = fitRadius();
  const D = fit * (ch / 2) / (view.pxR * Math.tan(C.fov * DEG / 2)) / C.zoom;
  const yaw = ptrS.x * C.parallax * mk * DEG, pitch = (C.elevation + ptrS.y * C.parallax * mk * 0.7) * DEG;
  camera.position.set(Math.sin(yaw) * Math.cos(pitch) * D, Math.sin(pitch) * D, Math.cos(yaw) * Math.cos(pitch) * D);
  camera.lookAt(0, 0, 0); camera.updateMatrixWorld();

  /* Earth: own rotation + float; independent of the orbits */
  const fl = REDUCED ? 0 : Math.sin(T * E.floatSpeed) * E.floatAmp;
  rig.position.y = fl;
  earthTilt.scale.setScalar(E.size * (CFG.entrance.scale + (1 - CFG.entrance.scale) * I.earth));
  earth.rotation.y = -(E.startLon + 90) * DEG + (T * TAU / E.rotationPeriod) * E.direction;
  earthU.uCloudShift.value = T * 0.0025 * E.direction;
  earthU.uAlpha.value = I.earth; atmoU.uAlpha.value = I.atmo;
  atmo.scale.setScalar((1 + CFG.atmosphere.thickness) * E.size);
  sunV.copy(sunWorld).transformDirection(camera.matrixWorldInverse);

  /* logos on their planes */
  camera.getWorldDirection(camDir);
  for (let p = 0; p < 3; p++) {
    const pl = planes[p], P = O.planes[p], n = pl.icons.length;
    pl.ang += sim * TAU / P.period * O.speed;
    const rx = P.radius * O.radius, rz = rx * (1 - O.eccentricity);
    lineMats[p].opacity = CFG.orbits.lineOpacity * I.lines;
    for (const ic of pl.icons) {
      const th = P.phase + pl.ang + ic.k * TAU / n * O.spacing;
      Pw.set(Math.cos(th) * rx, 0, Math.sin(th) * rz).applyQuaternion(pl.quat);
      ic.pos.copy(Pw);
      V.copy(Pw).project(camera);
      const sx = (V.x + 1) / 2 * cw, sy = (1 - V.y) / 2 * ch;
      const want = ptr.active && mk ? (Math.hypot(sx - ptr.sx, sy - ptr.sy) < view.pxR * L.size * 0.5 / fit * 1.6 ? 1 : 0) : 0;
      ic.hover = damp(ic.hover, want, 9, dt);
      const e = I.logo[ic.idx];
      const px = L.size * 0.5 * view.pxR / fit, over = textRects.some(q => sx > q.l - px && sx < q.r + px && sy > q.t - px && sy < q.b + px);
      ic.dim = damp(ic.dim, over ? 0.1 : 1, 6, dt);
      ic.alpha = e * L.opacity * ic.dim;
      ic.cap.opacity = ic.alpha; ic.side.opacity = ic.alpha * 0.85;
      const b = 1 + L.hoverBrightness * ic.hover; ic.cap.color.setScalar(b);
      ic.mesh.visible = ic.alpha > 0.01;
      ic.mesh.position.copy(Pw);
      ic.mesh.scale.setScalar(L.size * (0.8 + 0.2 * e) * (1 + L.hoverScale * ic.hover));
      ic.mesh.quaternion.copy(camera.quaternion); // face the camera; a slight lean keeps depth readable
      ic.mesh.rotateY(clamp(-Pw.x * 0.06, -0.12, 0.12)); ic.mesh.rotateX(clamp(Pw.y * 0.05, -0.1, 0.1));
    }
  }
}

function frame(now) {
  if (!running || disposed) return;
  raf = requestAnimationFrame(frame);
  const raw = (now - last) / 1000 || 0; last = now;
  step(Math.min(0.05, raw));
  renderer.render(scene, camera);
  if (firstFrame && ready) { firstFrame = false; canvas.classList.add('on'); }
  if (CFG.performance.adaptive && !REDUCED && ready) adapt(raw * 1000);
  if (REDUCED && ++still > 4) setRunning(false);
}
// Adaptive quality: only ever steps the pixel density down, slowly, and only after sustained slow frames
function adapt(ms) {
  if (ms > 100 || adaptCool > 0) { adaptCool = Math.max(0, adaptCool - 1); return; } // ignore resume spikes
  adaptMs += ms; if (++adaptN < 120) return;
  const avg = adaptMs / adaptN; adaptMs = 0; adaptN = 0;
  if (avg > 24 && quality > 0.65) { quality = Math.max(0.65, quality - 0.1); applyPerf(); adaptCool = 60; }
}
function setRunning(v) {
  if (v === running) return;
  running = v;
  if (v) { last = performance.now(); adaptCool = 30; raf = requestAnimationFrame(frame); }
}
function invalidate() { still = 0; setRunning(ready && heroVis && !document.hidden); }
heroIO = new IntersectionObserver(es => { heroVis = es[0].isIntersecting; invalidate(); }); heroIO.observe(hero);
document.addEventListener('visibilitychange', invalidate, { signal });
heroRO = new ResizeObserver(measure); heroRO.observe(hero);

document.body.dataset.mode = 'dark';
document.documentElement.style.setProperty('--bg', '#1c1528');
qualityChanged(); applyAll(); measure();

api = {
  config: CFG, defaults: EARTH_DEFAULTS, apply: applyAll, measure, invalidate, qualityChanged, replay: playEntrance,
  ready: () => ready, stats: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, tex: renderer.info.memory.textures, geo: renderer.info.memory.geometries }),
};
if (import.meta.env.DEV && panel && tuneBtn) {
  import('./heroEarthGui.js').then(m => { if (!disposed) guiOff = m.mountHeroGui({ api, panel, tuneBtn, signal }); });
}

disposeScene = () => {
  tl && tl.kill();
  texs.forEach(t => t.dispose());
  scene.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    [].concat(o.material || []).forEach(m => { m.map && m.map.dispose(); m.dispose(); });
  });
  icons.forEach(ic => ic.tex.dispose());
  renderer.dispose(); renderer.forceContextLoss();
};
}

return {
  api,
  dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    ac.abort();
    heroIO && heroIO.disconnect(); heroRO && heroRO.disconnect();
    guiOff();
    disposeScene();
    canvas.remove();
    const b = document.body;
    b.classList.remove('nogl'); b.dataset.mode = 'light'; b.dataset.layout = 'side';
    document.documentElement.style.removeProperty('--bg');
  },
};
}
