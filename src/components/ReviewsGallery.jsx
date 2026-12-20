import { forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { bindSwipe } from '../lib/swipe.js';
import { googleProfile } from '../data/reviews.js';
import { Stars, Who, Arrow } from './ReviewParts.jsx';
import { servicesConfig } from '../scene/servicesConfig.js';
import { prefetchEffects } from './ServicePreview.jsx';

// intro-time at which the beam front reaches the card's top edge (same formula as the Services gallery)
const laserImpact = (l) => { const H = l.beamHeight + 240, surf = l.beamHeight - l.offsetY, y0 = -0.15 * H; return 1.25 * Math.pow(Math.max(0.01, (surf - y0) / (surf - y0 + 0.3 * H)), 1 / 1.3); };

// Same Laser Flow and Pixel Card components (and chunks) as the Services gallery; mounted only while this gallery is open.
const LaserFlow = lazy(() => import('./reactbits/LaserFlow.jsx'));
const PixelCard = lazy(() => import('./reactbits/PixelCard.jsx'));
export { prefetchEffects };

const FOCUSABLE = 'button, a[href], [tabindex]:not([tabindex="-1"])';
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const pad = (n) => String(n + 1).padStart(2, '0');

/**
 * Expanded review gallery (portal). The clicked card flies (FLIP: transform only) from its place in the loop to the centre; the previous
 * and next reviews are Pixel Cards beside it (below it on narrow screens). Laser Flow, one WebGL canvas, exists only while open.
 * Reuses the Services gallery's classes (svc-modal, svc-pop, svc-side ...) so the two galleries look and behave alike.
 */
const ReviewsGallery = forwardRef(function ReviewsGallery({ reviews, cfg, reduced, small, onOpenChange }, ref) {
  const cardEl = useRef(null), modal = useRef(null), backdrop = useRef(null), pop = useRef(null), closeBtn = useRef(null), galEl = useRef(null), perim = useRef(null);
  const st = useRef({ open: false, p: 0, opener: null, tween: null, geo: null, last: null });
  const [state, setState] = useState({ on: false, cur: 0, geo: null, tick: 0 });
  const [fx, setFx] = useState({ laser: false, px: false });
  const live = useRef({}); live.current = { cfg, reduced, small, reviews, onOpenChange, state };
  const lite = small || reduced;
  const n = reviews.length;

  const geometry = useCallback(() => {
    const { cfg: { gallery: g }, small: sm } = live.current;
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, navH = document.querySelector('.nav')?.getBoundingClientRect().bottom ?? 72;
    const margin = sm ? 12 : 24, W = Math.min(g.centerW, vw - (sm ? 24 : 48));
    const sideMode = vw >= 1000 && vw - W >= 2 * (g.sideW * 0.55 + 36);
    const sw = sideMode ? Math.min(g.sideW, Math.floor((vw - W) / 2 - 36)) : Math.floor((W - 12) / 2);
    const avail = vh - navH - margin * 2 - (sideMode ? 30 : 100);
    const H = Math.max(300, Math.min(g.centerH, avail));
    const top = navH + margin + Math.max(0, (avail - H) / 2), left = (vw - W) / 2;
    return { W, H, left, top, cx: vw / 2, cy: top + H / 2, sideMode, sw, sh: sideMode ? Math.min(g.sideH, H) : 64, gap: 24 };
  }, []);

  // one progress value p drives the card's transform and the backdrop; the dialog itself is laid out once at its final size
  const apply = useCallback((p) => {
    const { opener, geo } = st.current, el = pop.current;
    if (!el || !geo) return;
    const f = opener ?? { w: geo.W, h: geo.H, cx: geo.cx, cy: geo.cy };
    const sx = lerp(f.w / geo.W, 1, p), sy = lerp(f.h / geo.H, 1, p);
    el.style.transform = `translate3d(${lerp(f.cx - geo.cx, 0, p).toFixed(2)}px,${lerp(f.cy - geo.cy, 0, p).toFixed(2)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    el.style.setProperty('--sx', sx.toFixed(4)); el.style.setProperty('--sy', sy.toFixed(4));
    if (backdrop.current) backdrop.current.style.opacity = (0.72 * clamp01(p / 0.8)).toFixed(3);
    el.style.setProperty('--body', clamp01((p - 0.35) / 0.55).toFixed(3)); // text is laid out for the final size, so it fades in as the card nears it
    el.style.setProperty('--ui', clamp01((p - 0.4) / 0.6).toFixed(3));
    if (galEl.current) galEl.current.style.opacity = clamp01((p - 0.5) / 0.5).toFixed(3);
  }, []);

  const animate = useCallback((to, ms, done) => {
    const s = st.current; s.tween?.kill();
    const o = { p: s.p };
    s.tween = gsap.to(o, { p: to, duration: live.current.reduced ? 0.001 : ms / 1000, ease: to ? 'power3.out' : 'power2.inOut', onUpdate: () => { s.p = o.p; apply(o.p); }, onComplete: () => { s.p = to; apply(to); done?.(); } });
  }, [apply]);

  const lockScroll = (on) => {
    const de = document.documentElement;
    if (on) { de.style.paddingRight = `${window.innerWidth - de.clientWidth}px`; de.style.overflow = 'hidden'; } else { de.style.overflow = ''; de.style.paddingRight = ''; }
  };

  const close = useCallback((instant) => {
    const s = st.current;
    if (!s.open) return;
    s.open = false; setFx({ laser: false, px: false });
    window.dispatchEvent(new CustomEvent('hpm:gallery', { detail: false }));
    const finish = () => {
      if (s.opener?.el) s.opener.el.style.visibility = '';
      lockScroll(false); setState((x) => ({ ...x, on: false })); live.current.onOpenChange?.(false);
      const back = s.opener?.el?.closest('.rv-hit') ?? s.opener?.el;
      back?.focus?.({ preventScroll: true });
      // Logo Loop holds the loop while anything inside it has focus; restoring focus must not freeze the loop (same as Services' `restoring`)
      back?.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    };
    // fly back to where the card sits now (the loop is held, so it has not moved); fall back to a fade if it is gone
    const el = s.opener?.el, r = el?.isConnected ? el.getBoundingClientRect() : null;
    if (r && r.width) s.opener = { ...s.opener, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    animate(0, instant ? 0 : live.current.cfg.gallery.closeMs, finish);
  }, [animate]);

  const open = useCallback((index, openerEl) => {
    const s = st.current;
    if (s.open) return;
    const r = openerEl.getBoundingClientRect(), geo = geometry();
    s.geo = geo; s.opener = { el: openerEl, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; s.open = true; s.p = 0; s.last = document.activeElement;
    lockScroll(true);
    window.dispatchEvent(new CustomEvent('hpm:gallery', { detail: true })); // lets the global background rest while the gallery covers it
    live.current.onOpenChange?.(true);
    prefetchEffects();
    setState((x) => ({ on: true, cur: index, geo, tick: x.tick + 1 }));
  }, [geometry]);
  useImperativeHandle(ref, () => ({ open, close, isOpen: () => st.current.open }), [open, close]);

  // runs once the dialog is in the DOM: place it at the card's rect, hide the original, expand, then wake the effects
  useEffect(() => {
    if (!state.on || st.current.p !== 0 || !st.current.open) return undefined;
    const s = st.current;
    apply(0);
    if (s.opener?.el) s.opener.el.style.visibility = 'hidden';
    animate(1, live.current.cfg.gallery.openMs, () => { setFx({ laser: !live.current.small && !live.current.reduced, px: true }); });
    requestAnimationFrame(() => pop.current?.focus({ preventScroll: true }));
    return undefined;
  }, [state.on, state.tick, apply, animate]);

  // the laser-frame perimeter is drawn once, when the beam strikes the top edge; it is not replayed when switching reviews
  useEffect(() => {
    if (!fx.laser || live.current.reduced) return;
    const t = gsap.fromTo(perim.current?.querySelectorAll('path, rect') ?? [], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.out', delay: servicesConfig.laser.descentMs / 1000 });
    return () => t.kill();
  }, [fx.laser]);

  const go = useCallback((dir) => setState((x) => ({ ...x, cur: (x.cur + dir + live.current.reviews.length) % live.current.reviews.length })), []);

  // keyboard: Escape, arrows, focus trap; refit on resize
  useEffect(() => {
    if (!state.on) return undefined;
    const onKey = (e) => {
      if (!st.current.open) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'Tab') {
        const items = [...modal.current.querySelectorAll(FOCUSABLE)].filter((x) => x.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1], at = document.activeElement;
        if (!modal.current.contains(at) || at === pop.current || (e.shiftKey && at === first)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
      }
    };
    const onFocus = (e) => { if (st.current.open && !modal.current.contains(e.target) && !e.target.closest?.('.nav')) pop.current?.focus({ preventScroll: true }); };
    const onResize = () => { st.current.geo = geometry(); setState((x) => ({ ...x, geo: st.current.geo })); requestAnimationFrame(() => apply(st.current.p)); };
    document.addEventListener('keydown', onKey); document.addEventListener('focusin', onFocus); addEventListener('resize', onResize);
    const unswipe = bindSwipe(modal.current, (d) => go(d));
    return () => {
      unswipe(); document.removeEventListener('keydown', onKey); document.removeEventListener('focusin', onFocus); removeEventListener('resize', onResize); };
  }, [state.on, close, go, geometry, apply]);
  useEffect(() => () => { st.current.tween?.kill(); lockScroll(false); }, []);

  if (!state.on || !state.geo || !n) return null;
  const { geo } = state, r = reviews[state.cur], { laser } = servicesConfig, gl = servicesConfig.gallery, cp = servicesConfig.centerPixel;
  const g = cfg.gallery;
  const side = (dir) => {
    const idx = (state.cur + dir + n) % n, rv = reviews[idx], word = dir < 0 ? 'Previous' : 'Next';
    const props = { role: 'button', 'aria-label': `${word} review: ${rv.name}`, 'aria-keyshortcuts': dir < 0 ? 'ArrowLeft' : 'ArrowRight', onClick: () => go(dir), onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(dir); } } };
    const body = (
      <div key={idx} className="svc-side-body" data-dir={dir}>
        <span className="svc-side-dir">{dir < 0 && <Arrow />}<span>{word}</span>{dir > 0 && <Arrow />}</span>
        <strong className="svc-side-title">{rv.name}</strong>
        <Stars rating={rv.rating} />
        <span className="rv-side-text">{rv.text}</span>
        <span className="svc-side-num">{pad(idx)} / {pad(n - 1)}</span>
      </div>
    );
    const left = geo.sideMode ? (dir < 0 ? geo.left - geo.gap - geo.sw : geo.left + geo.W + geo.gap) : (dir < 0 ? geo.left : geo.left + geo.W - geo.sw);
    const top = geo.sideMode ? geo.cy - geo.sh / 2 : geo.top + geo.H + 14;
    return (
      <div className={`svc-side svc-side-${dir < 0 ? 'l' : 'r'}`} style={{ left, top, width: geo.sw, height: geo.sh }}>
        {lite
          ? <div className="svc-side-pc svc-side-lite" tabIndex={0} {...props}>{body}</div>
          : fx.px && <Suspense fallback={null}><PixelCard className="svc-side-pc" {...props} colors={gl.colors} gap={gl.pixelGap} pixelSize={gl.pixelSize} speed={gl.speed * g.pixel}
              origin="pointer" intro={false} clickPulse={false} glowColor={gl.colors[0]} radius={14} spotlight={0.5 * g.pixel} glow={0.45 * g.pixel}>{body}</PixelCard></Suspense>}
      </div>
    );
  };
  const s0 = st.current;
  return createPortal(
    <div ref={modal} className="svc-modal rv-modal" style={{ visibility: 'visible' }} data-layout={geo.sideMode ? 'side' : 'below'} role="dialog" aria-modal="true" aria-label="Google review">
      <div ref={backdrop} className="svc-backdrop" aria-hidden="true" onClick={() => close()} />
      <div ref={pop} className="svc-pop rv-pop" tabIndex={-1} style={{ left: geo.left, top: geo.top, width: geo.W, height: geo.H, '--s': 1 }}>
        <div ref={cardEl} className="svc-pop-card rv-full" style={{ borderRadius: cfg.card.radius, fontSize: '16px' }}>
          <div key={state.cur} className="rv-full-body">
            <header><Who review={r} /><Stars rating={r.rating} /></header>
            {r.placeholder && <p className="rv-chip">Development placeholder · not a real review</p>}
            <div className="rv-full-text" tabIndex={0} role="region" aria-label={`Full review by ${r.name}`}><p>{r.text}{r.truncated ? '…' : ''}</p></div>
            <footer><span>Selected Google review</span>{(r.url || r.truncated) && <a href={r.url ?? googleProfile.url} target="_blank" rel="noreferrer noopener" className="rv-more">{r.truncated ? 'Read the rest on Google' : 'View on Google'} <Arrow /></a>}</footer>
          </div>
          {fx.px && !lite && cp.enabled && (
            <Suspense fallback={null}>
              <PixelCard className="svc-center-px" hostRef={cardEl} noFocus colors={cp.colors} gap={cp.pixelGap} pixelSize={cp.pixelSize} speed={cp.speed * g.pixel}
                opacity={cp.opacity * g.pixel} glow={cp.glow * g.pixel} spotlight={cp.spotlight * g.pixel} maxDpr={cp.maxDpr} glowColor={cp.colors[0]} origin="pointer" intro={false} clickPulse={false} radius={0} />
            </Suspense>
          )}
        </div>
        <svg ref={perim} className="svc-perim" aria-hidden="true" preserveAspectRatio="none" style={{ '--pc': laser.color, '--pw': 1.4 }}>
          <rect x="0.5" y="0.5" style={{ width: 'calc(100% - 1px)', height: 'calc(100% - 1px)' }} rx={cfg.card.radius} pathLength="1" className="svc-perim-core" fill="none" strokeDasharray="1 1" strokeDashoffset="1" />
        </svg>
        <button ref={closeBtn} type="button" className="svc-pop-close svc-pop-ui" onClick={() => close()} aria-label="Close review">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <p className="svc-pop-count svc-pop-ui" aria-hidden="true"><b>{pad(state.cur)}</b> / {pad(n - 1)}</p>
        <p className="sr-only" aria-live="polite" aria-atomic="true">Review {state.cur + 1} of {n}: {r.name}</p>
      </div>
      <div ref={galEl} className="svc-gal rv-gal" style={{ opacity: 0, inset: 0, '--hs': 1.03 }}>{side(-1)}{side(1)}</div>
      {fx.laser && (
        <div className="svc-pop-laser" aria-hidden="true" style={{ opacity: 1, left: geo.left - 100, top: geo.top - laser.beamHeight + laser.offsetY, width: geo.W + 200, height: laser.beamHeight + 240 }}>
          <Suspense fallback={null}>
            <LaserFlow surfaceRef={pop} paused={false} restartKey={1} intro={false} introSpeed={laserImpact(laser) / (laser.descentMs / 1000)} afterSpeed={laser.afterSpeed} color={laser.color} intensity={laser.intensity * g.laser}
              beamWidth={laser.beamWidth} speed={laser.speed} spread={laser.spread} flare={laser.flare} spill={laser.spill} beamPosition={laser.beamPosition}
              fog={0.12} dust={1} streaks={1} mouseInteraction={false} dpr={servicesConfig.perf.laserDpr} />
          </Suspense>
        </div>
      )}
    </div>,
    document.body
  );
});
export default ReviewsGallery;
