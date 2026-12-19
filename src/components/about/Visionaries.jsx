// Section 2, "The Visionaries": two independent leadership rows. Each portrait is ONE physical panel (front = the real photograph, rear = smoked glass with a
// Hello Pixel emblem, four thin glass edges) that flies in from depth, spins, sweeps across its row and docks into its permanent frame.
// Structure per row:  .vr-stage (perspective) > .vr-fly (translate / depth / tilt) > .vr-spin (rotateY only) > faces + edges.  Flight and spin are separate wrappers
// so they never write the same transform. The panel IS the permanent portrait: at rest it sits at identity inside the frame, so there is one <img>, one download,
// real alt text, and the markup is already the finished page without JavaScript. The final optical glass (.vr-glass) is a separate sibling above it.
// Nothing in the preserve-3d chain (fly, spin) ever gets opacity, filter, overflow or clip-path (each would flatten the 3D); only the leaf faces fade in.
// Timeline (seconds): A 0-.6 emerge from depth . B .6-1.6 rapid rotation . C 1.6-2.7 sideways sweep . D 2.7-3.5 deceleration and dock . E 3.5-4.4 locking + reveal.
// Rotation: 1980 deg = 5.5 turns, plain numeric tween (never normalised): start 1980 (rear-facing), end 0 (front). Founder tweens 1980 -> 0 (clockwise seen from
// above), co-founder -1980 -> 0 (counter-clockwise). Mobile: 900 deg (2.5 turns), small travel, timeline x1.4 faster. Triggered per row by useArrival.
import { Fragment, useRef } from 'react';
import { gsap } from 'gsap';
import { ABOUT } from '../../data/about-content.js';
import { useArrival } from './useArrival.js';

const V = ABOUT.visionaries;
const MOBILE = '(max-width: 767px)';

function build(q, row, side) {
  const mobile = matchMedia(MOBILE).matches;
  const dir = side === 'left' ? 1 : -1;                         // +1: the frame is on the left, the panel sweeps right and returns; -1: mirrored
  const stage = row.querySelector('.vr-stage');
  const rowW = row.clientWidth, w = stage.offsetWidth, h = stage.offsetHeight;
  const span = Math.max(0, rowW - w);                           // free horizontal travel inside the row (the panel never leaves the row, so no page overflow)
  const k = mobile ? 0.12 : 1;                                  // mobile: a short, simple sweep
  const spin = (mobile ? 900 : 1980) * dir;
  const fly = q('.vr-fly'), turn = q('.vr-spin'), faces = q('.vr-face'), copy = q('.vr-copy > *'), corners = q('.vr-c');
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  gsap.set(fly, { visibility: 'hidden', x: dir * 0.5 * span * k, y: -0.2 * h, z: -1300, scale: 0.3, rotationX: -14, rotationZ: -8 * dir });
  gsap.set(turn, { rotationY: spin });
  gsap.set(faces, { opacity: 0 });
  gsap.set(copy, { opacity: 0, y: 14 });
  gsap.set(q('.vr-rule'), { scaleX: 0, transformOrigin: dir > 0 ? '0 50%' : '100% 50%' });
  gsap.set(q('.vr-glass'), { opacity: 0 });
  gsap.set(q('.vr-shine'), { xPercent: -130, opacity: 0 });
  gsap.set(corners, { opacity: 0 });
  gsap.set(q('.vr-chamber'), { opacity: 0 });
  gsap.set(q('.vr-chap'), { opacity: 0, y: 10 });

  tl.set(fly, { visibility: 'visible' }, 0)
    // chapter chamber: the glass surface and perimeter form first, the portrait flight is already under way (the chamber never clips it: it is a decorative sibling)
    .to(q('.vr-chamber'), { opacity: 1, duration: 0.8, ease: 'power1.out' }, 0)
    .to(q('.vr-chap'), { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.35)
    .to(faces, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 0)
    // angular travel: one continuous tween, fastest early, decelerating into the dock (power2.out over 3.5 s: ~70% done at 1.6 s, ~95% at 2.7 s)
    .to(turn, { rotationY: 0, duration: 3.5, ease: 'power2.out' }, 0)
    // spatial path: depth + approach (A), sweep out (B/C), curve back (C), glide into the frame (D); pitch and roll settle to zero in the last segment
    .to(fly, {
      keyframes: [
        { x: dir * 0.55 * span * k, y: -0.12 * h, z: -420, scale: 0.7, rotationX: -9, rotationZ: -5 * dir, duration: 0.6, ease: 'power2.out' },
        { x: dir * 0.78 * span * k, y: 0.04 * h, z: 140, scale: 1, rotationX: 5, rotationZ: 4 * dir, duration: 1.0, ease: 'sine.inOut' },
        { x: dir * 0.3 * span * k, y: 0.03 * h, z: 90, scale: 1.02, rotationX: 2, rotationZ: 2 * dir, duration: 1.1, ease: 'sine.inOut' },
        { x: 0, y: 0, z: 0, scale: 1, rotationX: 0, rotationZ: 0, duration: 0.8, ease: 'power3.inOut' },
      ],
    }, 0)
    // E: optical locking, then the identity reveals in order (the bio starts only after the panel has landed)
    .to(corners, { keyframes: { opacity: [0, 1, 0.55] }, duration: 0.7, stagger: 0.07, ease: 'sine.inOut' }, 3.5)
    .to(q('.vr-glass'), { opacity: 1, duration: 0.5, ease: 'power1.out' }, 3.55)
    .to(q('.vr-shine'), { xPercent: 230, keyframes: { opacity: [0, 1, 1, 0] }, duration: 0.9, ease: 'power2.inOut' }, 3.65)
    .to(copy[0], { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 3.55)    // designation
    .to(copy[1], { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 3.65)    // name
    .to(copy[2], { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 3.78)    // biography
    .to(q('.vr-rule'), { scaleX: 1, opacity: 1, duration: 0.45, ease: 'power2.inOut' }, 3.9)
    .to(copy[4], { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 3.98)    // philosophy
    .set(q('.vr-chap'), { clearProps: 'transform' }, 4.5)
    .set(copy, { clearProps: 'transform' }, 4.5)
    .set(fly, { clearProps: 'transform,visibility' }, 4.5)
    .set(turn, { clearProps: 'transform' }, 4.5);
  if (mobile) tl.timeScale(1.4);                                                     // shorter than desktop (about 3.2 s)
  return tl;
}

function Row({ p }) {
  const row = useRef(null);
  useArrival(row, (q, el) => build(q, el, p.side), { threshold: 0.3 });
  return (
    <article ref={row} className={`vr vr--${p.side}`} aria-labelledby={`vr-n-${p.id}`}>
      <div className="vr-chamber" aria-hidden="true" />
      <p className="vr-chap" aria-hidden="true"><span>{p.chapter}</span><i /></p>
      <div className="vr-body">
      <div className="vr-stage">
        <div className="vr-frame" aria-hidden="true"><i className="vr-c vr-c1" /><i className="vr-c vr-c2" /><i className="vr-c vr-c3" /><i className="vr-c vr-c4" /></div>
        <div className="vr-fly">
          <div className="vr-spin">
            <div className="vr-face vr-front"><img src={p.photo} alt={p.alt} width={p.width} height={p.height} decoding="async" /></div>
            <div className="vr-face vr-back" aria-hidden="true"><span className="vr-emblem"><i /><i /><i /><i /></span></div>
            <i className="vr-edge vr-edge-l" aria-hidden="true" /><i className="vr-edge vr-edge-r" aria-hidden="true" />
            <i className="vr-edge vr-edge-t" aria-hidden="true" /><i className="vr-edge vr-edge-b" aria-hidden="true" />
          </div>
        </div>
        <div className="vr-glass" aria-hidden="true"><i className="vr-shine" /></div>
      </div>
      <div className="vr-copy">
        <p className="vr-des">{p.designation}</p>
        <h3 id={`vr-n-${p.id}`} className="vr-name">{p.name}</h3>
        <p className="vr-bio">{p.bio}</p>
        <span className="vr-rule" aria-hidden="true" />
        <p className="vr-phil">{p.philosophy}</p>
      </div>
      </div>
    </article>
  );
}

// Optical fibre between the two chapters: drawn once when it scrolls into view (just before chapter 02 materialises), one brief glow, then static.
function Fibre() {
  const el = useRef(null);
  useArrival(el, (q) => {
    gsap.set(q('.vis-fl'), { scaleY: 0, transformOrigin: '50% 0' });
    gsap.set(q('.vis-fs'), { opacity: 0, scale: 0.6 });
    gsap.set(q('.vis-fg'), { opacity: 0 });
    return gsap.timeline({ defaults: { ease: 'power2.out' } })
      .to(q('.vis-fl')[0], { scaleY: 1, duration: 0.45 }, 0)
      .to(q('.vis-fs'), { opacity: 1, scale: 1, duration: 0.35 }, 0.4)
      .to(q('.vis-fl')[1], { scaleY: 1, duration: 0.45 }, 0.6)
      .to(q('.vis-fg'), { keyframes: { opacity: [0, 1, 0] }, duration: 0.9, ease: 'sine.inOut' }, 0.7)
      .set(q('.vis-fl, .vis-fs'), { clearProps: 'transform' }, 1.7);
  }, { threshold: 0.6 });
  return (
    <div className="vis-fibre" ref={el} aria-hidden="true">
      <i className="vis-fl" />
      <span className="vis-fs"><i /><i /><i /><i /><b className="vis-fg" /></span>
      <i className="vis-fl" />
    </div>
  );
}

export default function Visionaries() {
  const head = useRef(null);
  useArrival(head, (q) => {
    gsap.set(q('.vis-head > *'), { opacity: 0, y: 18 });
    return gsap.timeline({ defaults: { ease: 'expo.out' } }).to(q('.vis-head > *'), { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, clearProps: 'transform,opacity' });
  }, { threshold: 0.4 });
  return (
    <section className="vis" id="visionaries" aria-labelledby="vis-h2">
      <header className="vis-head" ref={head}>
        <p className="ab-eyebrow">{V.eyebrow}</p>
        <h2 id="vis-h2">{V.h2}</h2>
        <p className="vis-line">{V.line}</p>
      </header>
      {V.people.map((p, i) => <Fragment key={p.id}>{i > 0 && <Fibre />}<Row p={p} /></Fragment>)}
    </section>
  );
}
