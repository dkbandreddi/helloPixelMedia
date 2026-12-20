// About hero sculpture, "The Crystal Genesis": 27 CSS3D crystal blocks (3 x 3 x 3), the centre one a champagne-gold brand core with the official logo plane inside it.
// No canvas, no WebGL: transforms, opacity and CSS custom properties only. One entrance timeline (useArrival, plays once) and one hover timeline (created lazily
// after the entrance, play / reverse). They never animate the same element: per block  .cg-pos (static grid position) > .cg-hov (hover explosion, GSAP)
// > .cg-in (entrance, GSAP) > faces. Only transforms are animated per block (no opacity or CSS-variable tweens, which would restyle every face each frame);
// the hover dimming is a CSS opacity transition on the leaf faces. No opacity/filter on the preserve-3d chain.
// Rig angle: rotateX(RX) rotateY(RY). The logo plane is billboarded with the exact inverse so it faces the viewer.
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ABOUT } from '../../data/about-content.js';
import { useArrival } from './useArrival.js';
import { useReducedMotion } from '../../lib/useReducedMotion.js';

const RX = -24, RY = -34;                                      // keep in sync with .cg-rig and .cg-bb in about-page.css
const FACES = ['t', 'b', 'f', 'k', 'r', 'l'];                  // top, bottom, front, back, right, left
const SEEN = ['t', 'f', 'r'];                                  // the outer blocks only draw the faces the three-quarter view shows (half the DOM and paint of six faces)
const CUBES = [];
for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) CUBES.push({ x, y, z, core: !x && !y && !z, veil: x >= 0 && y <= 0 && z >= 0 && Boolean(x || y || z), ring: Math.abs(x) + Math.abs(y) + Math.abs(z) });
const RAND = (n, s) => ((n * 2654435761 + s * 40503) % 1000) / 1000;   // deterministic pseudo-random in [0,1): same layout every visit, no Math.random

function build(q, root) {
  const mobile = matchMedia('(max-width: 767px)').matches;
  const u = root.querySelector('.cg-in').offsetWidth;
  const outer = CUBES.map((c, i) => ({ ...c, i })).filter((c) => !c.core);
  const els = q('.cg-in'), core = els[CUBES.findIndex((c) => c.core)];
  const at = (c) => els[c.i];
  const far = mobile ? 0.55 : 1;
  outer.forEach((c, k) => {
    const len = Math.hypot(c.x, c.y, c.z) || 1, d = [c.x / len, c.y / len, c.z / len];
    const r1 = RAND(k, 1), r2 = RAND(k, 2), r3 = RAND(k, 3), m = u * (3.2 + (k % 4) * 0.45) * far;
    c.s = { x: d[0] * m + (r1 - 0.5) * u * 1.6, y: d[1] * m + (r2 - 0.5) * u * 1.6, z: (d[2] * 3.2 + (r3 - 0.5) * 3.4) * u * far, rotationX: (r2 - 0.5) * 220, rotationY: (r1 - 0.5) * 260, rotationZ: (r3 - 0.5) * 120, scale: 0.2 };
    gsap.set(at(c), { ...c.s, visibility: 'hidden' });
  });
  gsap.set(core, { scale: 0.45, '--o': 0, '--lo': 0 });
  gsap.set(q('.cg-halo'), { opacity: 0 });
  gsap.set(q('.cg-sw'), { xPercent: -160 });
  gsap.set(q('.cg-sweep'), { opacity: 0 });
  gsap.set(q('.cg-caps li'), { opacity: 0, y: 12 });
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  // Phase 1 (0-0.8): the golden core emerges from darkness, then its logo lights
  tl.to(core, { scale: 1, '--o': 1, duration: 0.8, ease: 'power2.out' }, 0).to(core, { '--lo': 1, duration: 0.6, ease: 'power1.inOut' }, 0.25);
  outer.forEach((c, k) => {
    const f = k / (outer.length - 1), t = at(c);
    // Phase 2 (0.8-2): out of depth toward the core, turning gently; Phase 3 (2-3.5): align and dock with a long deceleration
    tl.set(t, { visibility: 'visible' }, 0.8 + f * 0.15)
      .to(t, { x: c.s.x * 0.28, y: c.s.y * 0.28, z: c.s.z * 0.28, rotationX: c.s.rotationX * 0.3, rotationY: c.s.rotationY * 0.3, rotationZ: c.s.rotationZ * 0.3, scale: 0.8, duration: 1.05, ease: 'power2.out' }, 0.8 + f * 0.15)
      .to(t, { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1, duration: 1.2, ease: 'power3.inOut' }, 2 + f * 0.3);
  });
  // Phase 4 (3.5-4.5): golden light blooms from the core (halo + logo glow, opacity only)
  tl.to(q('.cg-halo'), { keyframes: { opacity: [0, 1, 0.5] }, duration: 1, ease: 'sine.inOut' }, 3.5)
    .to(core, { keyframes: { '--lm': [1, 1.25, 1] }, duration: 1, ease: 'sine.inOut' }, 3.5)
    // Phase 5 (4.5-5.2): one diagonal reflection, then the five capabilities
    .to(q('.cg-sw'), { xPercent: 260, duration: 0.7, ease: 'power2.inOut' }, 4.5)
    .to(q('.cg-sweep'), { keyframes: { opacity: [0, 1, 1, 0] }, duration: 0.7, ease: 'none' }, 4.5)
    .to(q('.cg-caps li'), { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' }, 4.55)
    .set([els, q('.cg-caps li')], { clearProps: 'transform' }, 5.2)

  if (mobile) tl.timeScale(1.6);                               // about 3.3 s on phones, with a shorter travel
  return tl;
}

export default function CrystalGenesis() {
  const root = useRef(null), reduced = useReducedMotion();
  useArrival(root, build, { threshold: 0.2 });
  // Signature hover: the 26 blocks open outward along their axes, the core steps toward the viewer. Fine pointer only, and only once the assembly is done.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let tl = null;
    const make = () => {
      const u = el.querySelector('.cg-in').offsetWidth, blocks = el.querySelectorAll('.cg-hov'), ins = el.querySelectorAll('.cg-in');
      const a = (-RX * Math.PI) / 180, b = (-RY * Math.PI) / 180, d = u * 0.85;     // rig-space vector that points at the camera: Ry(-RY) . Rx(-RX) . (0,0,d)
      const y1 = -d * Math.sin(a), z1 = d * Math.cos(a), toward = { x: z1 * Math.sin(b), y: y1, z: z1 * Math.cos(b) };
      tl = gsap.timeline({ paused: true, defaults: { duration: 1.1, ease: 'power3.inOut' }, onReverseComplete: () => el.classList.remove('is-open') });
      CUBES.forEach((c, i) => {
        if (c.core) tl.to(blocks[i], { ...toward, scale: 1.5 }, 0).to(ins[i], { '--lm': 1.2 }, 0);
        else tl.to(blocks[i], { x: c.x * u * 0.52, y: c.y * u * 0.52, z: c.z * u * 0.52, rotationX: (RAND(i, 4) - 0.5) * 28, rotationY: (RAND(i, 5) - 0.5) * 28 }, 0);
      });
    };
    const ctx = gsap.context(() => {}, el);
    const on = (e) => {
      if (e.pointerType === 'touch' || !el.classList.contains('is-done')) return;
      if (!tl) ctx.add(make);
      el.classList.add('is-open', 'is-hover'); tl.play();
    };
    const off = () => { el.classList.remove('is-hover'); if (tl) tl.reverse(); };
    el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off);
    return () => { el.removeEventListener('pointerenter', on); el.removeEventListener('pointerleave', off); ctx.revert(); el.classList.remove('is-open', 'is-hover'); };
  }, [reduced]);

  return (
    <div className="cg" ref={root}>
      <div className="cg-scene" role="img" aria-label="Hello Pixel Media: a golden crystal carrying the logo at the centre of twenty-six transparent crystals, one identity and infinite possibilities.">
        <i className="cg-halo" />
        <div className="cg-rig">
          {CUBES.map((c, i) => (
            <div key={i} className={`cg-pos${c.core ? ' cg-core' : ''}${c.veil ? ' cg-veil' : ''}`} style={{ '--ix': c.x, '--iy': c.y, '--iz': c.z }}>
              <div className="cg-hov"><div className="cg-in">
                {(c.core ? FACES : SEEN).map((f) => <i key={f} className={`cg-f f-${f}`} />)}
                {c.core && <><i className="cg-lum cg-bb" /><img className="cg-logo cg-bb" src="/brand/hpm-logo.webp" alt="" width="1687" height="607" decoding="async" /></>}
              </div></div>
            </div>
          ))}
        </div>
        <i className="cg-sweep"><b className="cg-sw" /></i>
      </div>
      <ul className="cg-caps">{ABOUT.hero.fibres.map((f) => <li key={f}>{f}</li>)}</ul>
    </div>
  );
}
