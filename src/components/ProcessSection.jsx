import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { useReveal } from '../lib/reveal.js';
import MaskedHeading from './reactbits/MaskedHeading.jsx';
import ProcessDna from './ProcessDna.jsx';
import useGlassSpot from './useGlassSpot.js';
import { processSteps } from '../data/process.js';
import { processConfig as cfg } from '../scene/processConfig.js';



const headline = 'The DNA of\nMeaningful Growth.';
const useReduced = () => useSyncExternalStore(
  (fn) => { const m = window.matchMedia('(prefers-reduced-motion: reduce)'); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); },
  () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
);

export default function ProcessSection() {
  const root = useRef(null), panel = useRef(null), spot = useRef(null), stage = useRef(null), list = useRef(null);
  const heading = useRef(null), sceneRef = useRef(null);
  const reduced = useReduced();
  const state = useMemo(() => ({ lit: new Float32Array(6) }), []); // written by the entrance timeline, read by the DNA renderer
  useGlassSpot(panel, spot);

  // Entrance (shared reveal): panel, label, masked headline, lede, the DNA fades in, then each stage with its line and node lighting the DNA in order
  useLayoutEffect(() => { if (reduced) state.lit.fill(1); }, [reduced, state]);
  useReveal(root, {
    reduced,
    steps: [
      { sel: '.proc-panel', v: 'depth', at: 0, dur: 0.9 }, { sel: '.eyebrow', at: 0.15 }, { call: () => heading.current?.play(), at: 0.25 },
      { sel: '.proc-lede', at: 0.5 }, { sel: '.proc-dna', v: 'fade', at: 0.45, dur: 1.3 },
    ],
    hide: (q) => {
      const e = cfg.entrance;
      q('.stage').forEach((s, i) => gsap.set(s, { opacity: 0, x: (processSteps[i].side === 'l' ? -1 : 1) * e.distance }));
      gsap.set(q('.stage-line, .stage-node'), { scale: 0 });
      q('.proc-panel')[0].classList.add('is-pre');
    },
    play: (tl, q) => {
      const d = cfg.entrance, lit = () => sceneRef.current?.invalidate();
      tl.call(() => q('.proc-panel')[0].classList.remove('is-pre'), null, 0.15);
      q('.stage').forEach((s, i) => {
        const at = 0.8 + i * d.stagger;
        tl.to(s, { opacity: 1, x: 0, duration: d.duration, clearProps: 'transform,opacity' }, at)
          .to(q('.stage-line')[i], { scale: 1, duration: d.duration * 0.7 }, at + 0.15)
          .to(q('.stage-node')[i], { scale: 1, duration: d.duration * 0.5, ease: 'back.out(2)' }, at + 0.3)
          .to(state.lit, { [i]: 1, duration: d.duration * 0.8, ease: 'power2.out', onUpdate: lit }, at + 0.3);
      });
    },
  }, [state]);

  // Highlight a stage (pointer, keyboard focus or touch tap): CSS attributes + the matching DNA level. No React state, no layout reads.
  const activate = useCallback((i) => {
    if (i < 0) delete list.current.dataset.active; else list.current.dataset.active = String(i);
    Array.from(list.current.children).forEach((li, k) => { if (k === i) li.setAttribute('data-on', ''); else li.removeAttribute('data-on'); });
    sceneRef.current?.setActive(i);
  }, []);
  const keep = (li) => li.matches(':focus-visible');
  const touch = useRef(false);

  // Stationary-cursor hover (same approach as Services): pointer events only fire when the mouse moves, so a stage that scrolls under a
  // still cursor would never highlight. Remember the last mouse position and hit-test it once per animation frame in which the page scrolled.
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const P = { x: 0, y: 0, ok: false }, ul = list.current;
    let raf = 0, listening = false;
    const sync = () => {
      raf = 0;
      if (!P.ok) return;
      const li = document.elementFromPoint(P.x, P.y)?.closest('.stage');
      const i = li && ul.contains(li) ? Array.from(ul.children).indexOf(li) : -1;
      if (i >= 0) activate(i);
      else if (ul.dataset.active !== undefined && !ul.querySelector('[data-on]:focus-visible')) activate(-1);
    };
    const sched = () => { if (!raf) raf = requestAnimationFrame(sync); };
    const onMove = (e) => { if (e.pointerType === 'mouse') { P.x = e.clientX; P.y = e.clientY; P.ok = true; } else P.ok = false; };
    const onGone = () => { P.ok = false; };
    const io = new IntersectionObserver(([en]) => {
      sched();
      if (en.isIntersecting === listening) return;
      listening = en.isIntersecting;
      if (listening) addEventListener('scroll', sched, { passive: true }); else removeEventListener('scroll', sched);
    });
    io.observe(stage.current);
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('blur', onGone);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', sched); removeEventListener('pointermove', onMove); removeEventListener('blur', onGone); };
  }, [activate]);

  useEffect(() => {
    const away = (e) => { if (touch.current && !e.target.closest('.stage')) activate(-1); };
    document.addEventListener('pointerdown', away, { passive: true });
    return () => document.removeEventListener('pointerdown', away);
  }, [activate]);

  return (
    <section className="sec process" id="process" aria-labelledby="process-title" ref={root}>
      <div className="wrap">
        <div className="proc-panel lg lg--proc" ref={panel}>
          <span className="lg-spot" ref={spot} aria-hidden="true" />
          <header className="proc-head">
            <p className="eyebrow">Our process</p>
            <MaskedHeading ref={heading} tag="h2" id="process-title" text={headline} accent="Meaningful Growth." trigger="manual" />
            <p className="proc-lede">
              Every great result begins with a thoughtful process. We combine strategy, creativity and technology to turn ambitious ideas into meaningful growth.
            </p>
          </header>
          <div className="proc-stage" ref={stage}>
            <ProcessDna stage={stage} state={state} sceneRef={sceneRef} reduced={reduced} />
            <ol className="proc-list" ref={list}>
              {processSteps.map((s, i) => (
                <li key={s.title} className="stage" data-side={s.side} data-level={i} style={{ gridRow: i + 1 }} tabIndex={0}
                  onPointerDown={(e) => { touch.current = e.pointerType === 'touch'; }}
                  onPointerEnter={(e) => { if (e.pointerType === 'mouse') activate(i); }}
                  onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !keep(e.currentTarget)) activate(-1); }}
                  onClick={(e) => { if (touch.current) activate(e.currentTarget.hasAttribute('data-on') ? -1 : i); }}
                  onFocus={(e) => { if (keep(e.currentTarget)) activate(i); }}
                  onBlur={(e) => { if (!e.currentTarget.matches(':hover')) activate(-1); }}>
                  <div className="stage-text">
                    <span className="stage-no">{String(i + 1).padStart(2, '0')}</span>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                  <span className="stage-line" aria-hidden="true" />
                  <span className="stage-node" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
