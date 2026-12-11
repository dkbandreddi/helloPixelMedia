import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CardSwap, { Card } from './reactbits/CardSwap.jsx';
import MaskedHeading from './reactbits/MaskedHeading.jsx';
import ServiceCardFace, { Arrow, pad } from './ServiceCardFace.jsx';
import useGlassSpot from './useGlassSpot.js';
import ServicePreview, { prefetchEffects } from './ServicePreview.jsx';
import { services } from '../data/services.js';
import { servicesConfig } from '../scene/servicesConfig.js';

gsap.registerPlugin(ScrollTrigger);

// dev-only tuning panel: the dynamic import is removed from production builds
const ServicesTune = import.meta.env.DEV ? lazy(() => import('./ServicesTune.jsx')) : null;

const total = pad(services.length - 1);
const headline = 'Everything\nyour brand\nneeds to grow.';
const mq = q => window.matchMedia(q).matches;

function useMedia(q) {
  const [on, setOn] = useState(() => mq(q));
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setOn(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [q]);
  return on;
}

export default function ServicesSection() {
  const root = useRef(null);
  const stack = useRef(null);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const small = useMedia('(max-width: 700px)');
  const wideXL = useMedia('(min-width: 1200px)');
  const wideLG = useMedia('(min-width: 900px)');
  const wideMD = useMedia('(min-width: 701px)');
  const [cfg, setCfg] = useState(servicesConfig);
  useEffect(() => { if (import.meta.env.DEV) window.__svcSetCfg = setCfg; }, []); // dev-only hook for profiling scripts
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const [focusIn, setFocusIn] = useState(false);
  const [hold, setHold] = useState(false);       // pointer/preview interaction pause (separate from the visitor's explicit pause)
  const [previewOpen, setPreviewOpen] = useState(false);
  const preview = useRef(null);
  const panel = useRef(null);
  const spot = useRef(null);
  useGlassSpot(panel, spot);
  const timers = useRef({ resume: 0 });
  const down = useRef(null);
  const inStage = useRef(false);
  const restoring = useRef(false); // true while the gallery hands focus back to the front card: that focus must not hold autoplay paused
  const frontRef = useRef(0);   // live front-card index (updated synchronously by Card Swap's onChange)
  const lift = useRef({ idx: null, els: null, slot: null, x: 0, y: 0 });
  const ptr = useRef({ x: 0, y: 0, ok: false }); // last real-mouse position (viewport coords); never set by touch/pen
  const syncRaf = useRef(0);
  const heading = useRef(null);
  const [shown, setShown] = useState(reduced);

  // entrance: masked headline, supporting info, stack slides in from the right; runs once, never touches scrolling
  useLayoutEffect(() => {
    if (reduced) { setShown(true); return undefined; }
    const q = gsap.utils.selector(root.current);
    const ctx = gsap.context(() => {
      gsap.set(q('[data-reveal]'), { opacity: 0, y: 18 });
      gsap.set(q('.svc-panel'), { opacity: 0, y: 22 });
      gsap.set(q('.svc-copy'), { opacity: 0, y: 14 });
      gsap.set(q('.svc-stage'), { opacity: 0, y: 24 });
      q('.svc-panel')[0].classList.add('is-pre'); // hides the glass rim until it is revealed
      ScrollTrigger.create({
        trigger: root.current, start: 'top 70%', once: true,
        onEnter: () => {
          setShown(true);
          gsap.timeline({ defaults: { ease: 'power3.out' } })
            .to(q('.svc-panel'), { opacity: 1, y: 0, duration: 0.9, clearProps: 'transform,opacity' }, 0)
            .call(() => q('.svc-panel')[0].classList.remove('is-pre'), null, 0.15)
            .to(q('.svc-copy'), { opacity: 1, y: 0, duration: 0.8, clearProps: 'transform,opacity' }, 0.15)
            .call(() => heading.current?.play(), null, 0.2)
            .to(q('[data-reveal]'), { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.4)
            .to(q('.svc-stage'), { opacity: 1, y: 0, duration: 0.9, clearProps: 'transform,opacity' }, 0.35);
        },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  // warm the browser cache so upcoming cards never show an empty frame
  useEffect(() => { services.forEach(s => { const i = new Image(); i.src = s.image; i.decode?.().catch(() => {}); }); }, []);

  const c = small ? { ...cfg, ...servicesConfig.small } : cfg;
  const ex = cfg.expand;
  const cur = useRef({}); cur.current = { active, ex, hv: cfg.hover, reduced };

  const slotOf = i => root.current?.querySelector(`.svc-stack [data-swap-index="${i}"]`);
  const openPreview = useCallback((index, opener) => preview.current?.open(index, opener), []);
  const engage = () => { clearTimeout(timers.current.resume); setHold(true); };
  const resumeSoon = () => {
    clearTimeout(timers.current.resume);
    timers.current.resume = setTimeout(() => setHold(false), cur.current.ex.resumeDelay);
  };
  // Keep the stack on the service shown in the preview: one step uses next/prev, anything else the stack's own goTo.
  const select = useCallback(i => {
    const n = services.length, d = (i - frontRef.current + n) % n;
    if (!d || !stack.current) return;
    if (d === 1) stack.current.next(); else if (d === n - 1) stack.current.prev(); else stack.current.goTo(i);
  }, []);
  const onChange = useCallback(i => { frontRef.current = i; setActive(i); }, []);

  // Hover lift. GSAP moves two children of the slot (the card and its depth shade); Card Swap keeps full control of the slot itself.
  const liftTo = (el, up) => {
    const { hv, reduced: rm } = cur.current;
    if (!el) return;
    gsap.to(el, { y: up ? -hv.lift : 0, scale: up ? hv.scale : 1, duration: rm ? 0 : up ? hv.inDuration : hv.outDuration, ease: 'power2.out', overwrite: 'auto' });
  };
  const setLift = idx => {
    const L = lift.current;
    if (L.idx === idx) return;
    L.els?.forEach(e => liftTo(e, false));
    L.slot?.classList.remove('is-lift');
    L.idx = idx;
    const slot = idx == null ? null : slotOf(idx);
    L.slot = slot; slot?.classList.add('is-lift'); // drives the rim highlight + glow in CSS (the transform lift is GSAP, below)
    L.els = slot ? [slot.querySelector('.card-swap-card'), slot.querySelector('.card-swap-shade')] : null;
    if (cur.current.hv.enabled && !cur.current.reduced) L.els?.forEach(e => liftTo(e, true));
  };
  const onStageMove = e => {
    if (e.pointerType !== 'mouse') return;
    const L = lift.current;
    L.x = e.clientX; L.y = e.clientY;
    const slot = e.target.closest?.('[data-swap-index]');
    setLift(slot ? Number(slot.dataset.swapIndex) : null);
  };

  // Stationary-cursor hover. Pointer events only fire when the pointer moves, so a card that scrolls under a still cursor never
  // got its hover. We remember the last mouse position and, while the stage is on screen, hit-test that point once per
  // animation frame in which the page scrolled (elementFromPoint respects the transformed cards and the slots' rest footprint,
  // so a lifted card cannot flicker away from its own hit area). No timer or loop runs when nothing scrolls.
  const syncPointer = () => {
    syncRaf.current = 0;
    const P = ptr.current;
    if (!P.ok || preview.current?.isOpen()) return;
    const el = document.elementFromPoint(P.x, P.y);
    const inside = Boolean(el?.closest('.svc-stage'));
    if (inside !== inStage.current) {
      inStage.current = inside;
      if (inside) { prefetchEffects(); engage(); } else { setLift(null); resumeSoon(); }
    }
    const slot = inside ? el.closest('[data-swap-index]') : null;
    setLift(slot ? Number(slot.dataset.swapIndex) : null);
  };
  const syncRef = useRef(syncPointer); syncRef.current = syncPointer;
  useEffect(() => {
    if (!mq('(hover: hover) and (pointer: fine)')) return undefined; // touch-only devices: nothing to track
    const P = ptr.current, stage = root.current.querySelector('.svc-stage');
    const sched = () => { if (!syncRaf.current) syncRaf.current = requestAnimationFrame(() => syncRef.current()); };
    const onMove = e => { if (e.pointerType === 'mouse') { P.x = e.clientX; P.y = e.clientY; P.ok = true; } else P.ok = false; };
    const onGone = () => { P.ok = false; };
    let listening = false;
    const io = new IntersectionObserver(([e]) => {
      sched(); // also settles state when the stage scrolls fully away from a cursor that was over it
      if (e.isIntersecting === listening) return;
      listening = e.isIntersecting;
      if (listening) addEventListener('scroll', sched, { passive: true }); else removeEventListener('scroll', sched);
    });
    io.observe(stage);
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('blur', onGone);
    document.documentElement.addEventListener('pointerleave', onGone);
    return () => {
      io.disconnect(); cancelAnimationFrame(syncRaf.current); syncRaf.current = 0;
      removeEventListener('scroll', sched); removeEventListener('pointermove', onMove); removeEventListener('blur', onGone);
      document.documentElement.removeEventListener('pointerleave', onGone);
    };
  }, []);
  // a swap changes what sits under a still pointer: clear, then re-test once the cards have settled
  useEffect(() => {
    setLift(null);
    if (!inStage.current) return undefined;
    const t = setTimeout(() => syncRef.current(), 520);
    return () => clearTimeout(t);
  }, [active]);
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  // Staged prewarm. Near the viewport: fetch the effect chunks and mount the (hidden, idle) Laser instance in an idle slot.
  useEffect(() => {
    const el = root.current;
    let warmed = false, idle = 0;
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || warmed) return;
      warmed = true;
      prefetchEffects();
      const go = () => preview.current?.prewarm();
      idle = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300);
    }, { rootMargin: '900px 0px' });
    near.observe(el);
    return () => { near.disconnect(); window.cancelIdleCallback ? window.cancelIdleCallback(idle) : clearTimeout(idle); };
  }, []);
  const slope = Math.tan((c.skew * Math.PI) / 180);
  const caps = cfg.visibleCaps;
  const vis = Math.min(c.visibleCards, services.length, wideXL ? caps.xl : wideLG ? caps.lg : wideMD ? caps.md : caps.sm);
  const n = vis - 1;
  const ratio = (c.width + n * c.cardDistance + 64) / (c.height + n * c.verticalDistance + c.width * slope + 64);
  const s = services[active];

  return (
    <section className="sec services" id="services" aria-labelledby="services-title" ref={root}
      style={{ '--svc-zoom': cfg.zoom, '--svc-bc': cfg.borderColor, '--svc-bw': `${cfg.borderWidth}px`, '--svc-bo': cfg.border, '--svc-bf': cfg.borderFront, '--svc-bh': cfg.borderHover, '--svc-bg': cfg.borderGlow }}>
      <div className="wrap">
      <div className="svc-panel lg lg--svc" ref={panel}>
      <div className="lg-spot" ref={spot} aria-hidden="true" />
      <div className="svc-grid">
        <div className="svc-copy">
          <p className="eyebrow" data-reveal>Our services</p>
          <MaskedHeading ref={heading} tag="h2" id="services-title" text={headline} accent="needs to grow." trigger="manual" />
          <p className="sec-lede" data-reveal>
            From search to screen, we combine creativity, technology and data-driven strategies to bring every aspect of your digital presence under one roof.
          </p>

          <div className="svc-active" data-reveal>
            {/* every service is stacked in one grid cell, so the cell is always as tall as the longest one: nothing below it ever moves */}
            <div className="svc-info-stack">
              {services.map((x, i) => (
                <div className={`svc-info${i === active ? ' is-on' : ''}`} key={x.id} aria-hidden="true">
                  <p className="svc-info-meta">{pad(i)} &middot; {x.category}</p>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </div>
              ))}
            </div>
            <p className="sr-only" aria-live="polite" aria-atomic="true">{pad(active)}, {s.category}. {s.title}. {s.text}</p>
            <a className="svc-link" href="#contact">Discuss this service <Arrow /></a>
          </div>

          <div className="svc-controls" data-reveal>
            <button type="button" onClick={() => stack.current?.prev()} aria-label="Previous service">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
            </button>
            <button type="button" onClick={() => setPlaying(p => !p)} aria-pressed={!playing}
              aria-label={playing ? 'Pause automatic swapping' : 'Resume automatic swapping'}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M9 5v14M15 5v14" /> : <path d="m8 5 11 7-11 7z" />}</svg>
            </button>
            <button type="button" onClick={() => stack.current?.next()} aria-label="Next service">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
            </button>
            {ex.enabled && (
              <button type="button" onClick={e => { engage(); openPreview(frontRef.current, e.currentTarget); }} aria-label="Open large preview of this service" aria-haspopup="dialog" aria-expanded={previewOpen}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
              </button>
            )}
            <p className="svc-count" aria-hidden="true"><b>{pad(active)}</b> / {total}</p>
            <ol className="svc-dots">
              {services.map((x, i) => (
                <li key={x.id}>
                  <button type="button" onClick={() => stack.current?.goTo(i)} aria-label={`Show ${x.title}`}
                    aria-current={i === active ? 'true' : undefined} />
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="svc-stage" style={{ aspectRatio: ratio, maxWidth: c.width + n * c.cardDistance + 64, translate: c.stackY ? `0 ${c.stackY}px` : undefined }}
          onFocus={e => setFocusIn(!restoring.current && e.target.matches(':focus-visible'))} onBlur={() => setFocusIn(false)}
          onPointerEnter={e => {
            prefetchEffects();
            if (e.pointerType !== 'mouse') return;
            inStage.current = true; engage();   // one pause for the whole stack region, not per card
          }}
          onPointerMove={onStageMove}
          onPointerLeave={e => {
            if (e.pointerType !== 'mouse') return;
            inStage.current = false; setLift(null);
            if (!preview.current?.isOpen()) resumeSoon();
          }}
          onPointerDown={e => { down.current = { x: e.clientX, y: e.clientY }; }}
          // Capture phase: a click on any exposed card opens its own preview and never reaches Card Swap's "bring to front" handler
          onClickCapture={e => {
            const d = down.current;
            if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return; // a drag, not a click
            const slot = e.target.closest?.('[data-swap-index]');
            if (!slot || !ex.enabled || preview.current?.isOpen()) return;
            e.stopPropagation();
            engage(); openPreview(Number(slot.dataset.swapIndex), slot.querySelector('.svc-card'));
          }}>
          {shown && (
            <CardSwap ref={stack} className="svc-stack" label="Services card stack" theme={{}}
              width={c.width} height={c.height} cardDistance={c.cardDistance} verticalDistance={c.verticalDistance} exitY={c.exitY} exitX={c.exitX}
              depth={c.depth} skewAmount={c.skew} visibleCards={vis} cardRadius={c.radius}
              delay={c.delay} speed={1 / c.duration} bounce={c.bounce} parallax={0.3} hoverSpread={0.08}
              autoplay={c.autoplay && playing && !focusIn && !hold} intro={!reduced} onChange={onChange}>
              {services.map((x, i) => (
                <Card key={x.id}>
                  <div className="svc-card" role="button" tabIndex={0} aria-haspopup="dialog"
                    aria-label={`${pad(i)} of ${total}: ${x.title}. Open preview`}
                    onKeyDown={e => {
                      if (e.key !== 'Enter' && e.key !== ' ') return;
                      e.preventDefault(); e.stopPropagation();
                      if (ex.enabled && !preview.current?.isOpen()) { engage(); openPreview(i, e.currentTarget); }
                    }}>
                    <ServiceCardFace service={x} index={i} total={total} frame={cfg.images[x.id]} />
                  </div>
                </Card>
              ))}
            </CardSwap>
          )}
        </div>
      </div>
      </div>
      </div>
      <ServicePreview ref={preview} services={services} total={total} cfg={cfg} frames={cfg.images} card={c}
        reduced={reduced} small={small} getFront={() => frontRef.current} onSelect={select}
        onVisibility={v => { setPreviewOpen(v); if (v) { engage(); setLift(null); } else restoring.current = true; }}
        onClosed={() => {
          restoring.current = false; setFocusIn(false);
          // the cursor may now sit over a card (or not) without having moved: re-check once, then resume if it is outside the stack
          setTimeout(() => { syncRef.current?.(); if (!inStage.current) resumeSoon(); }, 60);
        }} />
      {ServicesTune && <Suspense fallback={null}><ServicesTune cfg={cfg} setCfg={setCfg} api={stack} preview={preview} /></Suspense>}
    </section>
  );
}
