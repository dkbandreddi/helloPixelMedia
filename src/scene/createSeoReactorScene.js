import * as THREE from 'three';
import gsap from 'gsap';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// SEO Intelligence Orbit: a floating glass core with two thin metallic rings and six small glass orbs circulating on one tilted orbital plane, each joined to
// the core by an optical fibre that follows the moving orb. One WebGLRenderer (transparent, DPR 1, no post-processing, no real-time shadows, no imported assets),
// one owned rAF loop that exists only while the section is visible, the tab is shown and something is moving; offscreen or hidden it draws nothing.
// Fibres are one shared tube geometry bent in the vertex shader by four Bezier points (uniforms); pulses and end lights are computed in the fragment shader.
// The module names are real HTML controls (ReactorSection.jsx); this scene only draws, and reports which orb the pointer is over.
// Returns { dispose, setHover, setSelected, burst, stats }. Motion is finite: the orbit turns only during the ~4 s entrance and for ~1 s after a deliberate
// selection (burst), then rests with the chosen orb at the front; there is no manual pause because nothing moves indefinitely.
const TAU = Math.PI * 2, N = 6, R = 2.6, CORE_R = 0.76, ORB_R = 0.33, FRONT = Math.PI / 2; // orb angle that faces the viewer
const LAV = new THREE.Color('#C4B5FD'), VIO = new THREE.Color('#8B5CF6'), GOLD = new THREE.Color('#F4B740'), WHITE = new THREE.Color('#F5F2FA');
const easeOut = gsap.parseEase('power3.out');

const TUBE_V = /* glsl */`
uniform vec3 uP0, uP1, uP2, uP3; uniform float uRad; varying float vT;
vec3 bez(float t){ float u = 1.0 - t; return u*u*u*uP0 + 3.0*u*u*t*uP1 + 3.0*u*t*t*uP2 + t*t*t*uP3; }
vec3 dbez(float t){ float u = 1.0 - t; return 3.0*u*u*(uP1 - uP0) + 6.0*u*t*(uP2 - uP1) + 3.0*t*t*(uP3 - uP2); }
void main(){
  float t = position.x; vec3 T = normalize(dbez(t)); vec3 S = normalize(cross(T, vec3(0.0, 1.0, 0.0))); vec3 U = cross(S, T);
  vT = t; gl_Position = projectionMatrix * viewMatrix * vec4(bez(t) + (S * position.y + U * position.z) * uRad, 1.0);
}`;
const TUBE_F = /* glsl */`
uniform vec3 uCol, uGold; uniform float uDraw, uAlpha, uBase, uEnd, uGain; uniform vec2 uH0, uH1, uH2; varying float vT;
vec3 pulse(vec2 h){ if (h.x < 0.0) return vec3(0.0); float d = h.x - vT; float v = d >= 0.0 ? exp(-d * 9.0) : exp(d * 90.0); return mix(vec3(0.86, 0.82, 1.0), uGold, h.y) * v; }
void main(){
  vec3 pc = pulse(uH0) + pulse(uH1) + pulse(uH2);
  float ends = uEnd * (exp(-vT * 16.0) + exp(-(1.0 - vT) * 16.0));
  float a = uAlpha * (1.0 - smoothstep(uDraw - 0.06, uDraw, vT));
  gl_FragColor = vec4((uCol * (uBase + ends * 1.6) + pc * 1.7) * uGain, a);
  #include <colorspace_fragment>
}`;
// soft fresnel edge light for the glass spheres (a cheap stand-in for a refractive rim)
const RIM_V = `varying vec3 vN, vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
const RIM_F = /* glsl */`
uniform vec3 uCol; uniform float uI; varying vec3 vN, vV;
void main(){ float r = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6) * uI; gl_FragColor = vec4(uCol * r, r);\n#include <colorspace_fragment>\n}`;

function radialTexture() { // 128px soft disc for halos
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function iconTexture(d) { // the module's own 24x24 line icon, drawn once into a 256px canvas: a soft violet underlay keeps the white line legible over the bright glass
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), p = new Path2D(d); g.scale(256 / 24, 256 / 24); g.lineCap = g.lineJoin = 'round';
  g.lineWidth = 3.4; g.strokeStyle = 'rgba(40,22,86,.55)'; g.stroke(p); g.lineWidth = 1.9; g.strokeStyle = '#FBF9FF'; g.stroke(p);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createSeoReactorScene({ container, icons, names, reduced, onFail, onReady, onHover, onTap }) {
  let renderer;
  const stub = { dispose() {}, setHover() {}, setSelected() {}, burst() {}, stats: null };
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { onFail(e); return stub; }
  renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement; canvas.className = 'rx-canvas'; container.appendChild(canvas);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  const pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04); scene.environment = envRT.texture; room.dispose(); pmrem.dispose();
  const small = innerWidth < 640, SW = small ? 20 : 32, SH = small ? 14 : 24;

  // ---------- shared materials and geometry ----------
  const metal = new THREE.MeshStandardMaterial({ color: 0xc9c1de, metalness: 1, roughness: 0.22, envMapIntensity: 1.5, transparent: true });
  const additive = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const rim = (c, i) => new THREE.ShaderMaterial({ vertexShader: RIM_V, fragmentShader: RIM_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uCol: { value: c }, uI: { value: i } } });
  const halo = radialTexture();
  const sphere = new THREE.SphereGeometry(1, SW, SH);
  const fade = []; // [material, base, key]: material opacity (or rim intensity) = base * progress[key]
  const track = (m, key, base = m.opacity) => { fade.push([m, base, key]); return m; };
  const P = { core: 0, crystal: 0, rings: 0, orbit: 0, sat: new Float32Array(N), fib: new Float32Array(N) };

  // ---------- central core: glass sphere, suspended crystal with a gold warmth, two thin rings ----------
  const core = new THREE.Group(); scene.add(core);
  const glassMat = (side, o) => new THREE.MeshPhysicalMaterial({ color: 0x9a88d8, metalness: 0, roughness: 0.04, transparent: true, opacity: o, side, depthWrite: false, envMapIntensity: 2, clearcoat: 1, clearcoatRoughness: 0.05 });
  const coreBack = new THREE.Mesh(sphere, track(glassMat(THREE.BackSide, 0.1), 'core')), coreFront = new THREE.Mesh(sphere, track(glassMat(THREE.FrontSide, 0.15), 'core'));
  const coreRim = new THREE.Mesh(sphere, track(rim(LAV, 1.1), 'core', 1.1));
  coreBack.scale.setScalar(CORE_R); coreFront.scale.setScalar(CORE_R); coreRim.scale.setScalar(CORE_R * 1.015);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.27, 0), track(new THREE.MeshPhysicalMaterial({ color: 0xb9a4ff, emissive: VIO, emissiveIntensity: 0.9, roughness: 0.12, metalness: 0.1, flatShading: true, transparent: true, envMapIntensity: 1.6 }), 'crystal', 1));
  crystal.scale.y = 1.4;
  const warmth = new THREE.Mesh(sphere, track(additive(GOLD, 0.16), 'crystal')); warmth.scale.setScalar(0.46);
  const coreHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: LAV, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); coreHalo.scale.setScalar(3.1);
  const ringA = new THREE.Group(), ringB = new THREE.Group();
  ringA.add(new THREE.Mesh(new THREE.TorusGeometry(CORE_R * 1.34, 0.013, 8, small ? 64 : 112), track(metal.clone(), 'rings', 1)));
  ringB.add(new THREE.Mesh(new THREE.TorusGeometry(CORE_R * 1.5, 0.011, 8, small ? 64 : 112), track(metal.clone(), 'rings', 1)));
  ringA.rotation.set(1.15, 0, 0.3); ringB.rotation.set(0.35, 0, -0.95);
  core.add(coreBack, crystal, warmth, coreHalo, coreFront, coreRim, ringA, ringB);

  // ---------- orbital plane (tilted), thin orbit trail, six glass orbs ----------
  const plane = new THREE.Group(); plane.rotation.set(0, 0, 0.17); scene.add(plane);
  plane.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.005, 5, 160).rotateX(Math.PI / 2), track(additive(LAV, 0.3), 'orbit')));
  const ringGeo = new THREE.TorusGeometry(ORB_R * 1.14, 0.007, 6, 48), symbols = icons.map(iconTexture);
  const orbs = Array.from({ length: N }, (_, i) => {
    const key = 'sat' + i, g = new THREE.Group();
    const gm = new THREE.MeshPhysicalMaterial({ color: i % 2 ? 0x9a84dd : 0x8a76cc, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false, envMapIntensity: 2, clearcoat: 1, clearcoatRoughness: 0.06 });
    const glass = new THREE.Mesh(sphere, gm), edge = new THREE.Mesh(sphere, track(rim(LAV, 1.2), key, 1.2));
    glass.scale.setScalar(ORB_R); edge.scale.setScalar(ORB_R * 1.02);
    const nucleus = new THREE.Mesh(sphere, additive(LAV.clone(), 0.5)); nucleus.scale.setScalar(0.1);
    const sym = new THREE.Sprite(new THREE.SpriteMaterial({ map: symbols[i], transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9 })); sym.scale.setScalar(0.5); track(sym.material, key);
    const hl = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: LAV, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); hl.scale.setScalar(1.5);
    const ring = new THREE.Mesh(ringGeo, track(metal.clone(), key, 1)); ring.rotation.set(Math.PI / 2 + 0.5, 0, 0.4);
    g.add(glass, edge, nucleus, sym, hl, ring); plane.add(g);
    return { g, gm, hl, nucleus, sym, i, lift: 0, glow: 0, sx: 0, sy: 0, sr: 0 };
  });

  // ---------- nameplates: HTML capsules under each orb. They are positioned from the projection already computed in render() (direct transform writes, no React,
  // no loop of their own) and stay upright because they are plain DOM. Decorative: the controls below carry the accessible names. ----------
  const tagLayer = document.createElement('div'); tagLayer.className = 'rx-tags'; tagLayer.setAttribute('aria-hidden', 'true'); container.appendChild(tagLayer);
  const tags = names.map((n) => { const el = document.createElement('span'); el.className = 'rx-tag'; el.textContent = n; tagLayer.appendChild(el); return { el, x: -1, y: -1, o: -1 }; });
  const markTags = () => tags.forEach((t, i) => { if (i === sel || i === hov) t.el.setAttribute('data-on', ''); else t.el.removeAttribute('data-on'); });

  // ---------- fibres: orb -> core, bent live as the orbs move ----------
  const SEGS = 64, ROUND = 8, tp = [], ti = [];
  for (let s = 0; s <= SEGS; s++) for (let r = 0; r <= ROUND; r++) { const a = (r / ROUND) * TAU; tp.push(s / SEGS, Math.cos(a), Math.sin(a)); }
  for (let s = 0; s < SEGS; s++) for (let r = 0; r < ROUND; r++) { const a = s * (ROUND + 1) + r, b = a + ROUND + 1; ti.push(a, b, a + 1, b, b + 1, a + 1); }
  const tubeGeo = new THREE.BufferGeometry(); tubeGeo.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tubeGeo.setIndex(ti);
  tubeGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
  const fibres = orbs.map((o, i) => {
    const sh = { uP0: { value: new THREE.Vector3() }, uP1: { value: new THREE.Vector3() }, uP2: { value: new THREE.Vector3() }, uP3: { value: new THREE.Vector3() },
      uCol: { value: LAV }, uGold: { value: GOLD }, uDraw: { value: 0 }, uAlpha: { value: 1 }, uBase: { value: 0.16 }, uEnd: { value: 0.3 },
      uH0: { value: new THREE.Vector2(-1, 0) }, uH1: { value: new THREE.Vector2(-1, 0) }, uH2: { value: new THREE.Vector2(-1, 0) } };
    const mk = (rad, gain) => new THREE.ShaderMaterial({ vertexShader: TUBE_V, fragmentShader: TUBE_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...sh, uRad: { value: rad }, uGain: { value: gain } } });
    const c = new THREE.Mesh(tubeGeo, mk(0.01, 1.1)), gl = new THREE.Mesh(tubeGeo, mk(0.06, 0.22));
    c.frustumCulled = gl.frustumCulled = false; scene.add(gl, c);
    return { sh, heads: [], next: 0, left: 0, act: 0, i };
  });
  const dir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function bendFibres() {
    fibres.forEach((f, i) => {
      const u = f.sh, p0 = orbs[i].g.getWorldPosition(u.uP0.value);
      u.uP3.value.copy(dir.copy(p0).normalize()).multiplyScalar(CORE_R * 0.8); // the point on the core's surface facing the orb
      u.uP1.value.copy(p0).lerp(u.uP3.value, 0.3).addScaledVector(UP, 0.55);
      u.uP2.value.copy(p0).lerp(u.uP3.value, 0.72).addScaledVector(UP, 0.3);
    });
  }

  // ---------- state ----------
  const S = { ph: FRONT }; // orbit angle; moved only by the entrance timeline and by spinTo()
  let spin = null, hov = -1, sel = 0, flash = 0, ringSpd = 0, t = 0, entered = false, disposed = false, visible = false, raf = 0, last = 0, W = 1, H = 1;
  const snap = !!reduced, stats = { frames: 0, get running() { return raf !== 0; } };
  const canRun = () => visible && !document.hidden && !disposed && W >= 32 && H >= 32;
  const inView = () => { const r = container.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };

  function applyProgress() {
    for (const [m, b, k] of fade) { const v = k.startsWith('sat') ? P.sat[+k.slice(3)] : P[k]; if (m.uniforms) m.uniforms.uI.value = b * v; else m.opacity = b * v; m.visible = v > 0.002; }
    core.scale.setScalar(0.88 + 0.12 * easeOut(P.core));
    ringA.scale.setScalar(0.55 + 0.45 * easeOut(P.rings)); ringB.scale.setScalar(0.55 + 0.45 * easeOut(P.rings));
    fibres.forEach((f, i) => { f.sh.uDraw.value = P.fib[i] * 1.08; f.sh.uAlpha.value = P.fib[i] > 0.002 ? 1 : 0; });
  }

  // ---------- entrance (~4.5 s): core, satellites out to the orbit, fibres + one pulse each, orbit begins ----------
  let queued = -1; // a selection made during the entrance turns the orbit once it has finished
  const tl = gsap.timeline({ paused: true, onUpdate: kick, onComplete: () => { container.setAttribute('data-settled', ''); if (queued >= 0) { const q = queued; queued = -1; spinTo(q); } kick(); } });
  if (snap) { Object.keys(P).forEach((k) => { if (typeof P[k] === 'number') P[k] = 1; }); P.sat.fill(1); P.fib.fill(1); }
  else {
    tl.to(P, { core: 1, duration: 1, ease: 'power2.out' }, 0).to(P, { crystal: 1, duration: 1.1, ease: 'power1.inOut' }, 0.4).to(P, { rings: 1, duration: 1.2, ease: 'power2.out' }, 0.6)
      .to(P, { orbit: 1, duration: 1, ease: 'power1.inOut' }, 1.4);
    for (let i = 0; i < N; i++) {
      tl.to(P.sat, { [i]: 1, duration: 0.95, ease: 'power2.out' }, 1.4 + i * 0.14);
      tl.to(P.fib, { [i]: 1, duration: 0.8, ease: 'power1.inOut' }, 2.7 + i * 0.1);
      tl.call(() => { fibres[i].left = Math.max(fibres[i].left, 1); fibres[i].next = 0; }, null, 3.3 + i * 0.1);
    }
    tl.fromTo(S, { ph: FRONT - TAU / 3 }, { ph: FRONT, duration: 2.8, ease: 'power2.inOut' }, 1.5).call(() => { flash = 1; }, null, 4.1);
  }

  // a deliberate selection turns the orbit (finite, <= 1.6 s) so the chosen orb settles at the front
  function spinTo(i) {
    const to = FRONT - (i * TAU) / N; let d = (((to - S.ph) % TAU) + TAU + Math.PI) % TAU - Math.PI;
    spin?.kill(); spin = null;
    if (snap) { S.ph += d; kick(); return; }
    if (!snap && tl.progress() < 1) { queued = i; return; }
    if (Math.abs(d) < 0.01) return;
    spin = gsap.to(S, { ph: S.ph + d, duration: Math.min(1.6, 0.6 + Math.abs(d) * 0.55), ease: 'power2.inOut', onUpdate: kick, onComplete: () => { spin = null; kick(); } });
  }

  // ---------- frame ----------
  function step(dt) {
    t += dt; const k = snap ? 1 : 1 - Math.exp(-dt * 7);
    let busy = !snap && tl.progress() < 1 && tl.progress() > 0;
    if (spin?.isActive()) busy = true; // the orbit angle S.ph is driven by the entrance timeline or spinTo(), both finite
    let anyAct = false;
    orbs.forEach((o, i) => {
      const f = fibres[i], e = easeOut(P.sat[i]), isH = hov === i, isS = sel === i, a = (i * TAU) / N + S.ph, rr = R * (0.22 + 0.78 * e);
      const tl_ = isH ? 1 : 0, tg = isH ? 1 : isS ? 0.55 : 0;
      o.lift += (tl_ - o.lift) * k; o.glow += (tg - o.glow) * k;
      if (Math.abs(tl_ - o.lift) > 0.003 || Math.abs(tg - o.glow) > 0.003) busy = true;
      o.g.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr);
      o.g.scale.setScalar((0.001 + e) * (1 + 0.16 * o.lift)); o.g.visible = P.sat[i] > 0.002;
      o.hl.material.opacity = P.sat[i] * (0.1 + 0.32 * o.glow); o.nucleus.material.opacity = P.sat[i] * (0.45 + 0.5 * o.glow);
      o.nucleus.material.color.copy(LAV).lerp(WHITE, o.glow * 0.6); o.sym.material.color.copy(WHITE).lerp(GOLD, o.glow * 0.4); o.gm.opacity = P.sat[i] * (0.2 + 0.1 * o.glow);
      // fibre pulses: repeated while hovered, a finite burst after a tap/selection, one at entrance
      const want = isH || f.left > 0;
      f.act += ((want ? 1 : 0) - f.act) * k; if (Math.abs((want ? 1 : 0) - f.act) > 0.003) busy = true;
      if (want) anyAct = true;
      if (want && !snap && P.fib[i] > 0.98 && t >= f.next && f.heads.length < 3) { f.heads.push({ t: 0, gold: Math.random() < 0.3 ? 1 : 0 }); f.next = t + 0.8; if (!isH) f.left--; }
      for (let h = f.heads.length - 1; h >= 0; h--) { const hd = f.heads[h]; hd.t += dt / 1.05; if (hd.t >= 1.15) f.heads.splice(h, 1); else if (hd.t >= 1 && !hd.hit) { hd.hit = 1; flash = Math.min(1, flash + 0.3); } }
      if (f.heads.length || (want && !snap)) busy = true;
      const U = f.sh, hs = [U.uH0.value, U.uH1.value, U.uH2.value];
      hs.forEach((v, h) => { const hd = f.heads[h]; hd ? v.set(hd.t, hd.gold) : v.set(-1, 0); });
      U.uBase.value = 0.15 + 0.85 * f.act + (isS ? 0.1 : 0); U.uEnd.value = 0.3 + 1.2 * f.act;
    });
    // core: rings turn gently (faster while a connection is active); the crystal brightens with activity and pulse arrivals
    const ringT = snap ? 0 : anyAct ? 0.9 : tl.progress() < 1 ? 0.22 : 0; ringSpd += (ringT * P.rings - ringSpd) * (1 - Math.exp(-dt * 2)); if (Math.abs(ringSpd) > 0.004) busy = true; else ringSpd = 0;
    ringA.rotation.y += ringSpd * dt; ringB.rotation.y -= ringSpd * 0.8 * dt; crystal.rotation.y += ringSpd * 0.5 * dt;
    flash = Math.max(0, flash - dt * 1.6); if (flash > 0.003) busy = true;
    crystal.material.emissiveIntensity = 0.85 + (anyAct ? 0.35 : 0) + flash * 0.9; coreHalo.material.opacity = P.crystal * (0.34 + (anyAct ? 0.12 : 0) + flash * 0.25);
    return busy;
  }
  const ndc = new THREE.Vector3(), edgeV = new THREE.Vector3();
  function render() {
    applyProgress();
    const vf = (camera.fov * Math.PI) / 360, hf = Math.atan(Math.tan(vf) * camera.aspect), dist = Math.max(2.55 / Math.tan(vf), (R + 0.6) / Math.tan(hf)), el = 0.68; // a steeper view keeps each back orb's nameplate clear of the core; the look-at point sits low to leave room for the front orb's plate
    camera.position.set(0, dist * Math.sin(el), dist * Math.cos(el)); camera.lookAt(0, -0.55, 0); camera.updateMatrixWorld();
    scene.updateMatrixWorld(); bendFibres();
    renderer.render(scene, camera); stats.frames++;
    orbs.forEach((o) => { // projected centre and radius in px, for pointer hit-testing
      o.g.getWorldPosition(ndc).project(camera); o.sx = (ndc.x * 0.5 + 0.5) * W; o.sy = (-ndc.y * 0.5 + 0.5) * H;
      o.g.getWorldPosition(edgeV).addScaledVector(camera.up, ORB_R * o.g.scale.x).project(camera); o.sr = Math.abs((-edgeV.y * 0.5 + 0.5) * H - o.sy);
      const tg = tags[o.i], x = Math.round(o.sx * 2) / 2, y = Math.round((o.sy + o.sr + 6) * 2) / 2, op = Math.round(P.sat[o.i] * 20) / 20;
      if (x !== tg.x || y !== tg.y) { tg.x = x; tg.y = y; tg.el.style.transform = `translate3d(${x}px,${y}px,0) translateX(-50%)`; }
      if (op !== tg.o) { tg.o = op; tg.el.style.opacity = op; }
    });
  }
  function tick(now) {
    raf = 0;
    // Self-check every 12 frames: an observer callback can arrive late while frames are slow (software GL), so never keep rendering an offscreen canvas.
    if (stats.frames % 12 === 11 && !inView()) { visible = false; stats.frames++; sync(); return; }
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; // rAF's timestamp can precede kick()'s performance.now(): a negative dt makes k = 1 - exp(-7dt) negative and blows the eased values up
    const busy = step(dt); render();
    if (!entered) { entered = true; onReady?.(); }
    if (canRun() && (busy || (!tl.paused() && tl.progress() < 1))) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf && canRun()) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function sync() {
    const on = canRun();
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    if (on) { if (tl.progress() < 1) tl.play(); kick(); } else tl.pause();
  }
  function resize() {
    const r = container.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); tagLayer.toggleAttribute('data-solo', W < 480); // narrow: only the selected name shows
    if (W < 32 || H < 32) return; // not laid out yet: wait for the observer to report a real size
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); visible = visible || inView(); sync();
  }

  // Visibility gate. The initial state is read synchronously (no waiting for the first observer callback); the observer then keeps it current, and until it has
  // reported once, a passive scroll check backs it up (a late first callback was seen under software GL).
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) removeEventListener('scroll', onScroll); sync(); }, { threshold: 0.1 });
  const onScroll = () => { if (visible || disposed) return; if (inView()) { visible = true; sync(); } };
  addEventListener('scroll', onScroll, { passive: true });
  io.observe(container);
  const ro = new ResizeObserver(resize); ro.observe(container);
  document.addEventListener('visibilitychange', sync);

  // pointer: hit-test the projected orbs (the pointed-at orb slows to a stop, so it does not slide out from under the cursor)
  const host = container.parentElement || container;
  const hit = (e) => { const r = container.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = -1, bd = 1e9; orbs.forEach((o, i) => { const d = Math.hypot(x - o.sx, y - o.sy); if (P.sat[i] > 0.6 && d < Math.max(o.sr * 1.5, 26) && d < bd) { bd = d; b = i; } }); return b; };
  const onMove = (e) => { if (e.pointerType !== 'mouse') return; const i = hit(e); if (i !== hov) { hov = i; markTags(); host.style.cursor = i >= 0 ? 'pointer' : ''; onHover?.(i); kick(); } };
  const onLeave = (e) => { if (e.pointerType !== 'mouse' || hov < 0) return; hov = -1; markTags(); host.style.cursor = ''; onHover?.(-1); kick(); };
  const onDown = (e) => { const i = hit(e); if (i >= 0) onTap?.(i); };
  host.addEventListener('pointermove', onMove, { passive: true }); host.addEventListener('pointerleave', onLeave); host.addEventListener('pointerdown', onDown, { passive: true });
  const onLost = (e) => { e.preventDefault(); onFail(new Error('webglcontextlost')); };
  canvas.addEventListener('webglcontextlost', onLost);
  markTags(); resize();

  return {
    stats: renderer.info,
    setHover(i) { hov = i; markTags(); kick(); },
    setSelected(i) { sel = i; markTags(); kick(); },
    burst(i) { const f = fibres[i]; if (f && P.fib[i] > 0.98) { f.left = snap ? 0 : 3; f.next = 0; } spinTo(i); kick(); },
    dispose() {
      disposed = true; tl.kill(); spin?.kill(); tagLayer.remove(); cancelAnimationFrame(raf); raf = 0; io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', sync); removeEventListener('scroll', onScroll);
      host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave); host.removeEventListener('pointerdown', onDown); host.style.cursor = '';
      canvas.removeEventListener('webglcontextlost', onLost);
      const geos = new Set(), mats = new Set();
      scene.traverse((o) => { if (o.geometry) geos.add(o.geometry); if (o.material) [].concat(o.material).forEach((m) => mats.add(m)); });
      geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); halo.dispose(); symbols.forEach((s) => s.dispose()); envRT.dispose();
      scene.clear(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
}
