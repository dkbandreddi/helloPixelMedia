import { Link } from 'react-router';
import { bindSwipe } from '../lib/swipe.js';
import { forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import gsap from 'gsap';
import ServiceCardFace, { Arrow, pad } from './ServiceCardFace.jsx';

const PERIM = ['r', 'l'];
// LaserFlow's intro drop (see INTRO_DROP / front curve in LaserFlow.jsx): intro-time at which the beam front reaches the card's top edge
const laserImpact = l => { const H = l.beamHeight + 240, surf = l.beamHeight - l.offsetY, y0 = -0.15 * H; return 1.25 * Math.pow(Math.max(0.01, (surf - y0) / (surf - y0 + 0.3 * H)), 1 / 1.3); };
const decodeAll = list => list.forEach(x => { const i = new Image(); i.src = x.image; i.decode?.().catch(() => {}); });
const NS = 'http://www.w3.org/2000/svg';
// rounded-rect path from the top centre, clockwise ('r') or counter-clockwise ('l'), ending at the bottom centre
const perimPath = (w, h, r, dir) => {
  const k = Math.min(r, w / 2, h / 2), sx = dir, cx = w / 2;
  const X = x => cx + sx * (x - cx);
  return `M${cx} 0H${X(w - k)}A${k} ${k} 0 0 ${dir > 0 ? 1 : 0} ${X(w)} ${k}V${h - k}A${k} ${k} 0 0 ${dir > 0 ? 1 : 0} ${X(w - k)} ${h}H${cx}`;
};

// Heavy GPU effects are code-split and only instantiated near/after the section approaches the viewport.
const loadLaser = () => import('./reactbits/LaserFlow.jsx');
const loadPixel = () => import('./reactbits/PixelCard.jsx');
export const prefetchEffects = () => { loadLaser(); loadPixel(); };
const LaserFlow = lazy(loadLaser);
const PixelCard = lazy(loadPixel);

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = v => Math.min(1, Math.max(0, v));
const MEDIA_START = 56; // % of the card height, matches .svc-media in services.css
const FOCUSABLE = 'button, a[href], [tabindex]:not([tabindex="-1"])';

/**
 * Modal service preview (portal). Opens on click/tap/Enter, stays open until the close button, Escape or an intentional
 * navigation. One progress value p (0 = on the stack card, 1 = expanded) drives geometry, skew, shadow, backdrop and the
 * arrows' entrance. Previous/next only swap the content layers inside the stationary card (slide + fade); the single Laser
 * Flow instance is reused and never recreated. Beside the card, the previous/next services are two Pixel Cards (2D canvas, hover only);
 * a four-sided SVG laser frame continues the beam around the card. Both are pinned at the FINAL geometry, so nothing resizes while the card moves.
 */
const ServicePreview = forwardRef(function ServicePreview(
  { services, total, cfg, card, frames, reduced, small, getFront, onSelect, onVisibility, onClosed, scope = 'services', noun = 'service', ctaLabel = 'Discuss this service', ctaHref = () => '#contact', ctaInternal = false }, ref
) {
  const modal = useRef(null);
  const backdrop = useRef(null);
  const pop = useRef(null);
  const face = useRef(null);
  const laserBox = useRef(null);
  const shadow = useRef(null);
  const gal = useRef(null);
  const sideL = useRef(null);
  const sideR = useRef(null);
  const perim = useRef(null);
  const layers = useRef({});
  const st = useRef({ p: 0, open: false, closing: false, from: null, to: null, tween: null, call: null, raf: 0, opener: null, laser: false, cur: 0, ghost: null, tweens: [], pt: null, pulse: null, pcall: null, k: 1, seg: [0.3, 0.4, 0.3], bodies: [] });
  const [view, setView] = useState({ cur: 0, prev: null, tick: 0 });
  const [armed, setArmed] = useState(false);
  const [laserOn, setLaserOn] = useState(false);
  const [laserKey, setLaserKey] = useState(0);
  const [px, setPx] = useState(false); // Pixel Cards may react to the pointer (false during the entrance and while closed)
  const closeBtn = useRef(null);
  const countEl = useRef(null);
  const shadeEl = useRef(null);
  const [coarse] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const live = useRef({}); live.current = { cfg, card, reduced, small, getFront, onSelect, onVisibility, onClosed, total, to: st.current.to };
  const viewRef = useRef(view); viewRef.current = view;

  const fxOk = () => !live.current.reduced && !live.current.small;
  const slotOf = i => document.querySelector(`#${scope} .svc-stack [data-swap-index="${i}"]`);

  // One progress value p (0 = stack card, 1 = expanded) drives transform / opacity only. The dialog is laid out ONCE at its final size, so
  // nothing re-flows per frame: it is scaled and translated from the stack card's rect (FLIP), with the corner radius counter-scaled.
  const apply = p => {
    const { from, to, k } = st.current, { card: cd, cfg: { expand: ex } } = live.current;
    const el = pop.current;
    if (!el || !from || !to) return;
    const sx = lerp(from.w / to.w, 1, p) * k, sy = lerp(from.h / to.h, 1, p) * k;
    el.style.transform = `translate3d(${lerp(from.cx - to.cx, 0, p).toFixed(2)}px,${lerp(from.cy - to.cy, 0, p).toFixed(2)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    const rad = lerp(cd.radius * from.s, cd.radius * to.s, p);
    face.current.style.borderRadius = `${(rad / sx).toFixed(2)}px / ${(rad / sy).toFixed(2)}px`;
    const skew = cd.skew * (1 - ex.straighten * p);
    const z = ex.depthMove * Math.sin(Math.PI * p);
    face.current.style.transform = `perspective(1100px) translateZ(${z.toFixed(1)}px) skewY(${skew.toFixed(3)}deg)`;
    const bo = clamp01((p - 0.3) / 0.5).toFixed(3); // text is laid out for the final size, so it only fades in as the card nears it
    st.current.bodies.forEach(n => { n.style.opacity = bo; });
    const ui = clamp01((p - 0.35) / 0.65).toFixed(3);
    if (closeBtn.current) closeBtn.current.style.opacity = ui;
    if (countEl.current) countEl.current.style.opacity = ui;
    if (shadeEl.current) shadeEl.current.style.opacity = (from.shade * (1 - p)).toFixed(3);
  };

  // Geometry from a stack card (selected card when opening, the front slot when closing) to the centred preview.
  const measure = slot => {
    const { card: cd, cfg: { expand: ex }, small: sm } = live.current;
    const node = slot.querySelector('.card-swap-card') ?? slot;
    const r = node.getBoundingClientRect();
    const slope = Math.tan((cd.skew * Math.PI) / 180);
    const shade = parseFloat(slot.querySelector('.card-swap-shade')?.style.opacity) || 0;
    const s0 = r.width / cd.width;
    const from = { w: r.width, h: Math.max(40, r.height - r.width * slope), cx: r.left + r.width / 2, cy: r.top + r.height / 2, s: s0, shade };
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const navH = document.querySelector('.nav')?.getBoundingClientRect().bottom ?? 72;
    const margin = sm ? 12 : 24;
    const g = live.current.cfg.gallery;
    const W = Math.min(sm ? vw - 24 : Math.max((vw * ex.widthVw) / 100, Math.min(vw - 48, 560)), ex.maxWidth, vw - (sm ? 24 : 48));
    // three cards side by side when they fit, otherwise compact previous/next cards under the centre card
    const sw = Math.min(Math.round((W * g.widthPct) / 100), Math.floor((vw - W) / 2 - g.gap - 12));
    const mode = vw >= 1000 && sw >= 120 ? 'side' : 'below';
    const top = navH + 16, bottom = vh - margin - (mode === 'below' ? 92 : 40);
    // the expanded size is derived from the original 420x540 card (REF), so shrinking the stack cards leaves the preview unchanged
    const REF = sm ? { w: 300, h: 400, f: 15 } : { w: 420, h: 540, f: 16 };
    const sE = Math.max(s0 * 0.9, Math.min(1.15, (W / REF.w) * 0.62));
    const body = (sm ? 0.44 : 0.32) * REF.h * sE;
    const H = Math.min(bottom - top, Math.max(W / 1.75 + body, 360), sm ? REF.h * sE * 1.15 : 1e5);
    const to = { w: W, h: H, cx: vw / 2, cy: (top + bottom) / 2, s: sE, f: REF.f * sE, m: Math.max(35, ((H - body) / H) * 100),
      side: { mode, w: sw, h: Math.round((H * g.heightPct) / 100), gap: g.gap, r: Math.round(live.current.card.radius * sE * 0.8) } };
    return { from, to };
  };

  // Laser canvas, side cards and the perimeter frame are placed once at the FINAL preview geometry: nothing resizes while the card moves.
  const placeFx = to => {
    const { laser, perimeter: pm } = live.current.cfg;
    const lb = laserBox.current, gl = gal.current;
    const left = to.cx - to.w / 2, top = to.cy - to.h / 2, PAD = 100;
    if (lb) {
      lb.style.left = `${left - PAD + (laser.offsetX ?? 0)}px`;
      lb.style.top = `${top - laser.beamHeight + laser.offsetY}px`;
      lb.style.width = `${to.w + PAD * 2}px`;
      lb.style.height = `${laser.beamHeight + 240}px`;
    }
    const el = pop.current;
    Object.assign(el.style, { left: `${left}px`, top: `${top}px`, width: `${to.w}px`, height: `${to.h}px` });
    el.style.setProperty('--s', to.s.toFixed(4)); el.style.setProperty('--f', to.f.toFixed(3)); el.style.setProperty('--m', to.m.toFixed(3));
    const sd = to.side;
    modal.current.dataset.layout = sd.mode;
    if (gl) {
      Object.assign(gl.style, { left: `${left}px`, top: `${top}px`, width: `${to.w}px`, height: `${to.h}px` });
      gl.style.setProperty('--sf', to.f.toFixed(2));
      const box = (el, x, y, w, h) => el && Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
      if (sd.mode === 'side') {
        box(sideL.current, -(sd.w + sd.gap), (to.h - sd.h) / 2, sd.w, sd.h);
        box(sideR.current, to.w + sd.gap, (to.h - sd.h) / 2, sd.w, sd.h);
      } else {
        const cw = Math.floor((to.w - 72) / 2);
        box(sideL.current, 0, to.h + 12, cw, 60);
        box(sideR.current, to.w - cw, to.h + 12, cw, 60);
      }
    }
    const sv = perim.current;
    if (sv) {
      sv.setAttribute('viewBox', `0 0 ${to.w} ${to.h}`);
      const r = live.current.card.radius * to.s, kk = Math.min(r, to.w / 2, to.h / 2), q = (Math.PI * kk) / 2;
      const top = to.w / 2 - kk + q, vert = to.h - 2 * kk, bot = q + to.w / 2 - kk, tot = top + vert + bot;
      st.current.seg = [top / tot, vert / tot, bot / tot];
      sv.querySelectorAll('path').forEach(pa => pa.setAttribute('d', perimPath(to.w, to.h, r, pa.dataset.s === 'r' ? 1 : -1)));
      sv.style.setProperty('--pc', laser.color);
      sv.style.setProperty('--pw', pm.thickness);
      sv.style.setProperty('--pg', pm.glow);
    }
  };
  // t = how much of each half of the perimeter is lit (0..1); u = travelling ambient pulse once the frame is complete
  const drawPerim = (t, u = 0, pulseOn = false) => {
    const sv = perim.current;
    if (!sv) return;
    const head = t < 1 ? 0.045 : 0.12, pulse = live.current.cfg.perimeter.pulse;
    sv.querySelectorAll('path').forEach(pa => {
      const k = pa.dataset.k;
      if (k === 'pulse') {
        pa.style.opacity = t < 1 ? 1 : pulseOn ? pulse * 0.9 : 0;
        pa.setAttribute('stroke-dasharray', `${head} ${1 - head}`);
        pa.setAttribute('stroke-dashoffset', (t < 1 ? head - t : -u).toFixed(4));
      } else pa.setAttribute('stroke-dashoffset', (1 - t).toFixed(4));
    });
  };
  const stopPerim = () => { const s = st.current; s.pt?.kill(); s.pulse?.kill(); s.pcall?.kill(); s.pt = s.pulse = s.pcall = null; };
  // Beam strikes the top edge, then the energy runs both ways round the card and meets at the bottom centre. Three overlapping stages
  // (top + corner, vertical edges, bottom) drive one lit length, so the head never stops at a corner.
  const startPerim = (animate, delay) => {
    const s = st.current, { cfg: c, reduced: rm } = live.current, pm = c.perimeter, lz = c.laser, sv = perim.current;
    if (!sv || !pm.enabled) return;
    stopPerim();
    const pulseOn = pm.pulse > 0 && !rm;
    if (!animate || rm) {
      drawPerim(1, 0, false);
      gsap.to(sv, { opacity: 1, duration: rm ? 0 : 0.25, ease: 'none', overwrite: true });
      return;
    }
    const [a, v, b] = s.seg, sp = Math.max(0.2, lz.seqSpeed), T = lz.topMs / 1000 / sp, V = lz.verticalMs / 1000 / sp, B = lz.bottomMs / 1000 / sp;
    const o = { ft: 0, fv: 0, fb: 0, u: 0 };
    const draw = () => drawPerim(Math.min(1, o.ft * a + o.fv * v + o.fb * b));
    drawPerim(0);
    s.pcall = gsap.delayedCall(delay, () => {
      gsap.set(sv, { opacity: 1 });
      s.pt = gsap.timeline({ onUpdate: draw, onComplete: () => {
        drawPerim(1, 0, pulseOn);
        if (pulseOn) s.pulse = gsap.to(o, { u: 1, duration: 3.2, ease: 'none', repeat: -1, onUpdate: () => drawPerim(1, o.u, true) });
      } })
        .to(o, { ft: 1, duration: T, ease: 'sine.inOut' }, 0)
        .to(o, { fv: 1, duration: V, ease: 'sine.inOut' }, T * 0.5)
        .to(o, { fb: 1, duration: B, ease: 'sine.inOut' }, T * 0.5 + V * 0.7);
    });
  };
  const afterFrames = (n, fn) => { const tick = k => (k <= 0 ? fn() : (st.current.raf = requestAnimationFrame(() => tick(k - 1)))); tick(n); };
  const hint = on => { const el = face.current; if (el) el.style.willChange = on ? 'transform' : ''; };

  const killLayers = () => { st.current.tweens.forEach(t => t.kill()); st.current.tweens = []; };
  const kill = () => {
    const s = st.current;
    s.tween?.kill(); s.call?.kill();
    gsap.killTweensOf([laserBox.current, gal.current, perim.current]);
  };

  const setGhost = slot => {
    const s = st.current;
    if (s.ghost && s.ghost !== slot) s.ghost.classList.remove('svc-ghost');
    s.ghost = slot;
    slot?.classList.add('svc-ghost');
  };

  const finishClose = nav => {
    const s = st.current;
    if (modal.current) modal.current.style.visibility = 'hidden';
    window.dispatchEvent(new CustomEvent('hpm:gallery', { detail: false }));
    hint(false);
    setLaserOn(false); setPx(false); stopPerim(); // laser loop stops; the Pixel Cards are idle (their loops end with their exit animation)
    s.laser = false; s.open = false;
    setGhost(null);
    live.current.onVisibility?.(false);
    if (!nav) document.querySelector(`#${scope} .svc-stack [data-front] .svc-card`)?.focus({ preventScroll: true });
    live.current.onClosed?.();
  };

  const close = (instant = false, nav = false) => {
    const s = st.current;
    if (!s.open || s.closing) return;
    s.closing = true;
    kill(); killLayers(); stopPerim(); cancelAnimationFrame(s.raf);
    const { expand: ex, laser } = live.current.cfg;
    const dur = instant || live.current.reduced ? 0 : ex.returnDuration;
    // the stack was kept in sync while browsing, so the selected service now sits in the front slot: collapse onto it
    const front = document.querySelector(`#${scope} .svc-stack [data-front]`);
    if (front && s.p >= 0.999) s.from = { ...measure(front).from, shade: 0 };
    setPx(false);
    const sd = ex.sideDistance, d = dur ? Math.min(0.18, dur) : 0;
    gsap.to(sideL.current, { x: sd, opacity: 0, duration: d, ease: 'power2.in' });
    gsap.to(sideR.current, { x: -sd, opacity: 0, duration: d, ease: 'power2.in' });
    gsap.to(perim.current, { opacity: 0, duration: d, ease: 'none' });
    gsap.to(backdrop.current, { opacity: 0, duration: dur, ease: 'none' });
    if (laserBox.current) gsap.to(laserBox.current, { opacity: 0, duration: dur ? Math.min(laser.fade, dur) : 0, ease: 'power2.out', onComplete: () => { s.laser = false; setLaserOn(false); } });
    gsap.to(shadow.current, { opacity: 0, duration: dur ? 0.08 : 0, ease: 'none' });
    hint(true);
    const p = { v: s.p };
    s.tween = gsap.to(p, {
      v: 0, duration: dur * s.p, ease: 'power2.inOut',
      onUpdate: () => { s.p = p.v; apply(p.v); },
      onComplete: () => { s.p = 0; s.closing = false; apply(0); finishClose(nav); },
    });
    if (!dur) { s.p = 0; s.closing = false; s.tween.kill(); apply(0); finishClose(nav); }
  };

  // One coordinated start: click feedback, shared-element expansion, backdrop, side cards and the laser all begin on the same tick.
  const open = (index, opener) => {
    const s = st.current;
    const { cfg: c, reduced: rm } = live.current;
    const slot = slotOf(index);
    if (!slot || !c.expand.enabled || s.open) return;
    const m = measure(slot);
    const { expand: ex, laser } = c;
    const fx = fxOk();
    const wantLaser = fx && laser.enabled;
    s.opener = opener instanceof HTMLElement ? opener : null;
    s.cur = index;
    flushSync(() => {
      setView(v => ({ cur: index, prev: null, tick: v.tick + 1 }));
      setArmed(true);
    });
    s.from = m.from; s.to = m.to; s.open = true; s.closing = false; s.p = 0; s.k = 1;
    s.bodies = [...face.current.querySelectorAll('.svc-card-body')];
    placeFx(m.to);
    const sd = ex.sideDistance;
    gsap.killTweensOf([sideL.current, sideR.current, perim.current, backdrop.current, shadow.current]);
    gsap.set(sideL.current, { x: sd, opacity: 0 }); gsap.set(sideR.current, { x: -sd, opacity: 0 });
    gsap.set([perim.current, shadow.current, backdrop.current], { opacity: 0 });
    apply(0);
    setGhost(slot);
    modal.current.style.visibility = 'visible';
    window.dispatchEvent(new CustomEvent('hpm:gallery', { detail: true })); // lets the global background rest while the gallery covers it
    live.current.onVisibility?.(true);
    live.current.onSelect?.(index); // bring the stack to the same service (behind the backdrop)
    const dur = rm ? 0 : ex.duration;
    const p = { v: 0 };
    kill();
    hint(true);
    // phase 1: click feedback (compression), overlapping the expansion
    if (!rm && ex.clickDuration > 0) gsap.to(s, { k: ex.clickScale, duration: ex.clickDuration, ease: 'power1.out', yoyo: true, repeat: 1, onUpdate: () => apply(s.p) });
    // phase 4: backdrop
    gsap.to(backdrop.current, { opacity: ex.dim, duration: rm ? 0 : ex.backdropDuration, ease: 'none' });
    // phase 3: previous / next cards move outward while the centre card is still expanding; Pixel Cards stay inert until they settle
    gsap.to([sideL.current, sideR.current], { x: 0, opacity: 1, duration: rm ? 0 : ex.sideDuration, delay: rm ? 0 : ex.sideDelay, ease: 'power2.out', overwrite: true,
      onComplete: () => setPx(true) });
    // phase 5: laser. The beam drops for descentMs and strikes the top edge; the four-sided frame starts at that moment.
    let strike = 0;
    if (wantLaser && laserBox.current) {
      const drop = laser.descentMs / 1000 / Math.max(0.2, laser.seqSpeed);
      const go = () => {
        s.laser = true; setLaserOn(true); setLaserKey(k => k + 1);
        gsap.to(laserBox.current, { opacity: 1, duration: 0.12, ease: 'none', overwrite: true });
      };
      const wait = (laser.activationDelay || 0) / 1000;
      if (wait > 0) s.call = gsap.delayedCall(wait, go); else afterFrames(c.perf.effectFrames, go);
      strike = wait + drop + 0.03;
    }
    startPerim(wantLaser, strike);
    const arrive = () => {
      s.p = 1; apply(1); hint(false);
      gsap.to(shadow.current, { opacity: ex.shadow, duration: 0.15, ease: 'none' });
    };
    s.tween = gsap.to(p, { v: 1, duration: dur, ease: 'power3.out', onUpdate: () => { s.p = p.v; apply(p.v); }, onComplete: arrive });
    if (!dur) { s.tween.kill(); arrive(); }
    if (rm) setPx(true);
    requestAnimationFrame(() => pop.current?.focus({ preventScroll: true }));
  };

  // Previous / next: only the content layers move; card, arrows, close button, backdrop and effect instances stay put.
  const go = dir => {
    const s = st.current, { cfg: c, reduced: rm } = live.current;
    if (!s.open || s.closing) return;
    const n = services.length;
    const to = (s.cur + dir + n) % n;
    killLayers();
    s.cur = to;
    flushSync(() => setView(v => ({ cur: to, prev: v.cur, tick: v.tick + 1 })));
    setGhost(slotOf(to));
    live.current.onSelect?.(to);
    const { tick } = viewRef.current, t = rm ? 0 : c.expand.transition, dx = 44 * dir;
    const curEl = layers.current[tick], prevEl = layers.current[tick - 1];
    const track = tw => s.tweens.push(tw);
    if (curEl) track(gsap.fromTo(curEl, { x: dx, opacity: 0 }, { x: 0, opacity: 1, duration: t, ease: 'power2.out', onComplete: () => gsap.set(curEl, { clearProps: 'transform,opacity' }) }));
    st.current.bodies = [...face.current.querySelectorAll('.svc-card-body')];
    if (prevEl) track(gsap.to(prevEl, { x: -dx, opacity: 0, duration: t, ease: 'power2.out', onComplete: () => setView(v => (v.tick === tick ? { ...v, prev: null } : v)) }));
    if (!t) { killLayers(); setView(v => ({ ...v, prev: null })); }
  };

  // Prewarm: mount the single Laser Flow instance (hidden, paused). It draws one warm-up frame, then stays idle.
  const prewarm = () => { if (live.current.cfg.expand.enabled) { decodeAll(services); setArmed(true); } };

  useImperativeHandle(ref, () => ({
    open, close, prewarm, isOpen: () => st.current.open && !st.current.closing,
    openFront: () => open(live.current.getFront(), 'tune'),
  }));

  // Modal behaviour: Escape, arrow keys, focus trap, scroll containment, resize adaptation, intentional navigation.
  useEffect(() => {
    const onKey = e => {
      const s = st.current;
      if (!s.open) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); go(-1); }
      else if (e.key === 'Tab') {
        const items = [...modal.current.querySelectorAll(FOCUSABLE)].filter(x => x.offsetParent !== null);
        if (!items.length) { e.preventDefault(); return; }
        const first = items[0], last = items[items.length - 1], at = document.activeElement;
        if (!modal.current.contains(at) || at === pop.current || (e.shiftKey && at === first)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
      }
    };
    const onFocus = e => { if (st.current.open && !modal.current.contains(e.target) && !e.target.closest?.('.nav')) pop.current?.focus({ preventScroll: true }); };
    const onResize = () => { // adapt, never dismiss
      const s = st.current;
      if (!s.open) return;
      const slot = slotOf(s.cur);
      if (slot) { s.to = measure(slot).to; placeFx(s.to); if (!s.closing) apply(s.p); }
    };
    const onLeave = e => { // an in-page link outside the dialog (nav, footer) is an intentional navigation
      const a = e.target.closest?.('a[href^="#"]');
      if (st.current.open && a && !modal.current.contains(a)) close(true, true);
    };
    // keep the page still behind the modal; the card body may scroll on very small screens
    const onScroll = e => {
      if (!st.current.open) return;
      const body = e.target.closest?.('.svc-card-body');
      if (body && body.scrollHeight > body.clientHeight) return;
      if (e.cancelable) e.preventDefault();
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('click', onLeave, true);
    window.addEventListener('resize', onResize);
    const m = modal.current;
    m.addEventListener('wheel', onScroll, { passive: false });
    m.addEventListener('touchmove', onScroll, { passive: false });
    const unswipe = bindSwipe(m, dir => { if (st.current.open && !st.current.closing) go(dir); });
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('click', onLeave, true);
      window.removeEventListener('resize', onResize);
      m.removeEventListener('wheel', onScroll);
      m.removeEventListener('touchmove', onScroll);
      unswipe();
      kill(); killLayers();
    };
  }, []);

  const x = services[view.cur], { laser } = cfg, gl = cfg.gallery, cp = cfg.centerPixel;
  const introSpeed = laserImpact(laser) / (laser.descentMs / 1000 / Math.max(0.2, laser.seqSpeed));
  const fx = !reduced && !small;
  const lite = small || coarse;
  const n = services.length;
  const layer = (idx, key, outgoing) => (
    <div key={key} ref={el => { if (el) layers.current[key] = el; else delete layers.current[key]; }} className="svc-pop-layer" aria-hidden={outgoing ? 'true' : undefined}>
      <ServiceCardFace service={services[idx]} index={idx} total={total} frame={frames[services[idx].id]} eager ctaLabel={ctaLabel}
        cta={outgoing ? <span className="svc-card-go">{ctaLabel} <Arrow /></span>
          : ctaInternal
            ? <Link className="svc-card-go" to={ctaHref(services[idx])} onClick={() => close(true, true)}>{ctaLabel} <Arrow /></Link>
            : <a className="svc-card-go" href={ctaHref(services[idx])} onClick={() => close(true, true)}>{ctaLabel} <Arrow /></a>} />
    </div>
  );
  // previous / next service as one accessible button. Pixel Card (2D canvas, hover/focus only) on desktop, static dots on touch.
  const side = (dir, el) => {
    const idx = (view.cur + dir + n) % n, sv = services[idx], word = dir < 0 ? 'Previous' : 'Next';
    const props = {
      role: 'button', 'aria-label': `${word} ${noun}: ${sv.title}`, 'aria-keyshortcuts': dir < 0 ? 'ArrowLeft' : 'ArrowRight',
      onClick: () => go(dir), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(dir); } },
    };
    const body = (
      <div key={idx} className="svc-side-body" data-dir={dir}>
        <span className="svc-side-dir">{dir < 0 && <Arrow />}{word}{dir > 0 && <Arrow />}</span>
        <span className="svc-side-cat">{sv.category}</span>
        <strong className="svc-side-title">{sv.title}</strong>
        <span className="svc-side-num">{pad(idx)} / {total}</span>
      </div>
    );
    return (
      <div ref={el} className={`svc-side svc-side-${dir < 0 ? 'l' : 'r'}`}>
        {(lite
          ? <div className="svc-side-pc svc-side-lite" tabIndex={0} {...props}>{body}</div>
          : armed && <Suspense fallback={null}>
              <PixelCard className="svc-side-pc" {...props} paused={!px} colors={gl.colors} gap={gl.pixelGap} pixelSize={gl.pixelSize} speed={gl.speed}
                origin="pointer" intro={false} clickPulse={false} glowColor={gl.colors[0]} radius={live.current.to?.side?.r ?? 18} spotlight={0.5} glow={0.45}>
                {body}
              </PixelCard>
            </Suspense>)}
      </div>
    );
  };
  return createPortal(
    <div ref={modal} className="svc-modal" style={{ visibility: 'hidden' }} role="dialog" aria-modal="true" aria-label={`${noun[0].toUpperCase()}${noun.slice(1)} preview`}>
      <div ref={backdrop} className="svc-backdrop" aria-hidden="true" />
      <div ref={pop} className="svc-pop" tabIndex={-1}>
        <div ref={shadow} className="svc-pop-shadow" aria-hidden="true" />
        <div ref={face} className="svc-pop-card">
          {view.prev !== null && layer(view.prev, view.tick - 1, true)}
          {layer(view.cur, view.tick, false)}
          {armed && !lite && cp.enabled && (
            <Suspense fallback={null}>
              <PixelCard className="svc-center-px" hostRef={face} paused={!px} noFocus colors={cp.colors} gap={cp.pixelGap} pixelSize={cp.pixelSize}
                speed={cp.speed} opacity={cp.opacity} glow={cp.glow} spotlight={cp.spotlight} maxDpr={cp.maxDpr} glowColor={cp.colors[0]}
                origin="pointer" intro={false} clickPulse={false} radius={0} />
            </Suspense>
          )}
          <div ref={shadeEl} className="svc-pop-shade" aria-hidden="true" />
        </div>
        <svg ref={perim} className="svc-perim" aria-hidden="true" preserveAspectRatio="none" style={{ opacity: 0 }}>
          {PERIM.map(k => ['glow', 'core', 'pulse'].map(t => (
            <path key={k + t} data-s={k} data-k={t} className={`svc-perim-${t}`} pathLength="1" strokeDasharray={t === 'pulse' ? '0.045 0.955' : '1 1'} strokeDashoffset="1" />
          )))}
        </svg>
        <button ref={closeBtn} type="button" className="svc-pop-close svc-pop-ui" onClick={() => close()} aria-label="Close preview">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <p ref={countEl} className="svc-pop-count svc-pop-ui" aria-hidden="true"><b>{pad(view.cur)}</b> / {total}</p>
        <p className="sr-only" aria-live="polite" aria-atomic="true">{pad(view.cur)} of {total}: {x.title}. {x.text}</p>
      </div>
      <div ref={gal} className="svc-gal" style={{ '--hs': gl.hoverScale }}>
        {side(-1, sideL)}
        {side(1, sideR)}
      </div>
      {armed && fx && laser.enabled && (
        <div ref={laserBox} className="svc-pop-laser" aria-hidden="true">
          <Suspense fallback={null}>
            <LaserFlow surfaceRef={face} paused={!laserOn} restartKey={laserKey} intro={false} introSpeed={introSpeed} afterSpeed={laser.afterSpeed}
              color={laser.color} intensity={laser.intensity} beamWidth={laser.beamWidth} speed={laser.speed}
              spread={laser.spread} flare={laser.flare} spill={laser.spill} beamPosition={laser.beamPosition}
              fog={0.12} dust={1} streaks={1} mouseInteraction={false} dpr={cfg.perf.laserDpr} />
          </Suspense>
        </div>
      )}
    </div>,
    document.body
  );
});
export default ServicePreview;
