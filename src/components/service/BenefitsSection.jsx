import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { gsap } from 'gsap';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import BenefitCard from './BenefitCard.jsx';
import './benefits.css';

// Section 3 of the SEO page, written to be reused by other services: the section owns layout, the shared scroll reveal, and the lifecycle of the
// sculptures' GSAP timelines; the sculptures themselves come from src/service-animations/<service>-sculptures.jsx (a separate lazy chunk, fetched when
// the section nears the viewport). Each sculpture's markup is its final resting composition and `build(root)` returns { enter, pulse } paused timelines.
//   - enter: plays once per sculpture, staggered after the card reveal. pulse: a short local replay on desktop hover or touch tap (never queued).
//   - Timelines pause when the section is offscreen or the tab is hidden. Reduced motion: markup only, nothing is built. No rAF loop of our own.
const loaders = import.meta.glob('../../service-animations/*-sculptures.jsx');

export default function BenefitsSection({ data, serviceId }) {
  const reduced = useReducedMotion();
  const root = useRef(null), grid = useRef(null);
  const [mod, setMod] = useState(null);
  const run = useRef({ seen: new Set(), built: [], started: new Set(), visible: false });

  // load the sculpture module when the section is near
  useEffect(() => {
    const load = loaders[`../../service-animations/${serviceId}-sculptures.jsx`];
    if (!load) return undefined;
    let dead = false;
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); load().then((m) => { if (!dead) setMod(m); }).catch(() => {}); } }, { rootMargin: '500px 0px' });
    io.observe(root.current);
    return () => { dead = true; io.disconnect(); };
  }, [serviceId]);

  const playing = () => run.current.visible && !document.hidden;
  const start = (i) => { const r = run.current, b = r.built[i]; if (!b || r.started.has(i)) return; r.started.add(i); b.enter.delay(0.5); b.enter.restart(); if (!playing()) b.enter.pause(); };

  // shared reveal for the heading and the cards
  useReveal(root, {
    delay: REVEAL.lead,
    reduced,
    steps: [{ sel: '.bf-head > *', at: 0 }, { sel: '.bf-card', v: 'depth', at: 0.25, dur: 0.9 }],
  });

  // build the timelines once the markup exists (before paint, so the from-states never flash)
  useLayoutEffect(() => {
    if (!mod || reduced) return undefined;
    const r = run.current;
    const ctx = gsap.context(() => {
      r.built = [...grid.current.querySelectorAll('[data-art]')].map((el) => { const art = mod.sculptures[el.dataset.art]; return art ? art.build(el, gsap) : null; });
    }, grid);
    r.started = new Set();
    r.seen.forEach((i) => start(i));
    return () => { ctx.revert(); r.built = []; r.started = new Set(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod, reduced]);

  // suspend while offscreen or hidden; resume only what was started and is unfinished
  useEffect(() => {
    const r = run.current;
    const sync = () => r.built.forEach((b, i) => { if (!b) return; const on = playing(); [b.enter, b.pulse].forEach((t) => { if (on) { if (r.started.has(i) && (t === b.enter || t.progress() > 0) && t.progress() < 1) t.resume(); } else t.pause(); }); });
    const io = new IntersectionObserver(([en]) => { r.visible = en.isIntersecting; sync(); }, { threshold: 0 });
    io.observe(root.current);
    // each sculpture starts when its own card is mostly in view (cards below the fold do not animate unseen)
    const cardIo = new IntersectionObserver((es) => es.forEach((en) => { if (!en.isIntersecting) return; const i = [...grid.current.children].indexOf(en.target); cardIo.unobserve(en.target); r.seen.add(i); start(i); }), { threshold: 0.4 });
    [...grid.current.children].forEach((c) => cardIo.observe(c));
    document.addEventListener('visibilitychange', sync);
    return () => { io.disconnect(); cardIo.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, []);

  // local response: desktop hover (once per entry into the card) or a touch tap. Skips while that sculpture is already animating, so nothing queues.
  useEffect(() => {
    if (reduced) return undefined;
    const g = grid.current, cards = () => [...g.children];
    const pulse = (card) => { const b = run.current.built[cards().indexOf(card)]; if (!b || !playing() || b.enter.isActive() || b.enter.progress() < 1 || b.pulse.isActive()) return; b.pulse.restart(); };
    const over = (e) => { if (e.pointerType !== 'mouse') return; const c = e.target.closest('.bf-card'); if (c && !c.contains(e.relatedTarget)) pulse(c); };
    const down = (e) => { if (e.pointerType === 'mouse') return; const c = e.target.closest('.bf-card'); if (c) pulse(c); };
    g.addEventListener('pointerover', over); g.addEventListener('pointerdown', down, { passive: true });
    return () => { g.removeEventListener('pointerover', over); g.removeEventListener('pointerdown', down); };
  }, [reduced]);

  const Art = mod?.sculptures;
  return (
    <ServiceSection className="bf" ref={root} aria-labelledby="bf-h">
      <header className="bf-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="bf-h"><Sentences text={data.title} /></h2>
        <p className="bf-lead">{data.text}</p>
      </header>
      <div className="bf-grid" ref={grid}>
        {data.cards.map((c) => {
          const A = Art?.[c.art]?.Art;
          return <BenefitCard key={c.art} title={c.title} text={c.text} visual={A ? <div className="bf-art" data-art={c.art}><A /></div> : null} />;
        })}
      </div>
    </ServiceSection>
  );
}
