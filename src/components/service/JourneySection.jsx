import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { gsap } from 'gsap';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import useGlassSpot from '../useGlassSpot.js';
import './journey.css';

// Section 4 of the SEO page, written for reuse: this file owns the heading, the information panel, stage selection and the animation lifecycle; the
// visual comes from src/service-animations/<service>-journey.jsx (lazy chunk) as { Journey, build }.
//   - layout: 'serp' (wide container) or 'vert' (narrow), chosen from the section's own width; the stage reserves its aspect ratio so nothing shifts.
//   - lifecycle: the entrance plays once when the stage is mostly in view; every timeline pauses when the section is offscreen or the tab is hidden and
//     resumes without replaying. Reduced motion: markup only (the finished composition), nothing is built. No rAF loop of our own; GSAP's shared ticker only.
//   - interaction: hover/focus/tap select a stage (React state, panel only) and call build()'s hover/tap, which kill the previous one first (no queue).
const loaders = import.meta.glob('../../service-animations/*-journey.jsx');
const MQ_WIDE = 680; // container px at which the serpentine fits

const Chev = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={d} /></svg>;

export default function JourneySection({ data, serviceId }) {
  const reduced = useReducedMotion();
  const root = useRef(null), wrap = useRef(null), panel = useRef(null), spot = useRef(null);
  const [mod, setMod] = useState(null), [failed, setFailed] = useState(false);
  const [mode, setMode] = useState('serp'), [active, setActive] = useState(0);
  const run = useRef({ ctl: null, visible: false, played: false });
  const stages = data.stages, last = stages.length - 1;
  useGlassSpot(panel, spot);

  // pick the layout from our own width before first paint, then follow it
  useLayoutEffect(() => {
    const el = root.current, fit = () => setMode(el.clientWidth >= MQ_WIDE ? 'serp' : 'vert');
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // fetch the visual when the section is near
  useEffect(() => {
    const load = loaders[`../../service-animations/${serviceId}-journey.jsx`];
    if (!load) { setFailed(true); return undefined; }
    let dead = false;
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); load().then((m) => { if (!dead) setMod(m); }).catch(() => { if (!dead) setFailed(true); }); } }, { rootMargin: '500px 0px' });
    io.observe(root.current);
    return () => { dead = true; io.disconnect(); };
  }, [serviceId]);

  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.jy-head > *', at: 0 }, { sel: '.jy-wrap', v: 'depth', at: 0.2, dur: 0.9 }, { sel: '.jy-panel', at: 0.5 }] });

  const playing = () => run.current.visible && !document.hidden;

  // build the timelines for the current layout (before paint, so from-states never flash); an already-played entrance is jumped to its end
  useLayoutEffect(() => {
    if (!mod || reduced) return undefined;
    const r = run.current;
    let ctl = null;
    const ctx = gsap.context(() => {
      try { ctl = mod.build(wrap.current.querySelector('.jy-stage'), gsap, mode); } catch { ctl = null; }
    }, wrap);
    r.ctl = ctl;
    if (ctl && r.played) { ctl.start(); ctl.enter.progress(1); }
    return () => { ctl?.stopHover(); ctx.revert(); r.ctl = null; };
  }, [mod, mode, reduced]);

  // start once when the stage is mostly in view; suspend while offscreen or hidden, resume without replaying
  useEffect(() => {
    const r = run.current;
    const sync = () => (playing() ? r.ctl?.resume() : r.ctl?.suspend());
    const secIo = new IntersectionObserver(([en]) => { r.visible = en.isIntersecting; sync(); }, { threshold: 0 });
    const stageIo = new IntersectionObserver(([en]) => { if (!en.isIntersecting || r.played || !r.ctl) return; r.played = true; r.ctl.start(); sync(); }, { threshold: 0.3 });
    secIo.observe(root.current); stageIo.observe(wrap.current);
    document.addEventListener('visibilitychange', sync);
    return () => { secIo.disconnect(); stageIo.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [mod, mode]);

  // the hover mark is a data attribute (React owns className and would wipe a class on re-render)
  // delegated pointer / focus / click handling for the units
  useEffect(() => {
    const el = wrap.current, r = run.current;
    const idx = (t) => { const u = t.closest?.('.jy-unit'); return u ? [u, +u.dataset.i] : [null, -1]; };
    const pick = (i) => setActive(i);
    const over = (e) => { if (e.pointerType !== 'mouse') return; const [u, i] = idx(e.target); if (!u || u.contains(e.relatedTarget)) return; u.dataset.hot = '1'; pick(i); r.ctl?.hover(i); };
    const out = (e) => { if (e.pointerType !== 'mouse') return; const [u] = idx(e.target); if (!u || u.contains(e.relatedTarget)) return; delete u.dataset.hot; r.ctl?.stopHover(); };
    const down = (e) => { if (e.pointerType === 'mouse') return; const [u, i] = idx(e.target); if (u) { pick(i); r.ctl?.tap(i); } };
    const click = (e) => { const [u, i] = idx(e.target); if (!u) return; pick(i); if (e.detail === 0) r.ctl?.tap(i); }; // detail 0: keyboard activation
    const focus = (e) => { const [u, i] = idx(e.target); if (u && u.matches(':focus-visible')) { pick(i); r.ctl?.tap(i); } };
    el.addEventListener('pointerover', over); el.addEventListener('pointerout', out); el.addEventListener('pointerdown', down, { passive: true });
    el.addEventListener('click', click); el.addEventListener('focusin', focus);
    return () => { ['pointerover', 'pointerout', 'pointerdown', 'click', 'focusin'].forEach((t, k) => el.removeEventListener(t, [over, out, down, click, focus][k])); };
  }, []);

  const go = (i) => { setActive(i); if (!reduced) run.current.ctl?.tap(i); };
  const Stage = mod?.Journey, cur = stages[active];

  return (
    <ServiceSection className="jy" id="search-journey" ref={root} aria-labelledby="jy-h">
      <header className="jy-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="jy-h"><Sentences text={data.title} /></h2>
        <p className="jy-lead">{data.text}</p>
      </header>
      <div className="jy-wrap" ref={wrap} data-mode={mode} role="group" aria-label="SEO process stages">
        {failed
          ? <ol className="jy-fallback">{stages.map((s) => <li key={s.sym}><strong>{s.title}</strong><span>{s.label}</span><p>{s.text}</p></li>)}</ol>
          : Stage ? <Stage stages={stages} mode={mode} active={active} /> : <div className="jy-hold" aria-hidden="true" />}
      </div>
      <div className="jy-panel ft-panel lg-rim" ref={panel}>
        <i className="lg-spot" ref={spot} aria-hidden="true" />
        <div className="jy-pbody">
          <div className="jy-psize" aria-hidden="true">{stages.map((s) => <div key={s.sym}><p className="jy-pno">x</p><h3 className="jy-ph3">{s.title}</h3><p className="jy-plab">{s.label}</p><p className="jy-ptext">{s.text}</p></div>)}</div>
          <div className="jy-pcur" key={active} aria-live="polite" aria-atomic="true">
            <p className="jy-pno">Stage {String(active + 1).padStart(2, '0')} of {String(stages.length).padStart(2, '0')}</p>
            <h3 className="jy-ph3">{cur.title}</h3>
            <p className="jy-plab">{cur.label}</p>
            <p className="jy-ptext">{cur.text}</p>
          </div>
        </div>
        <div className="jy-pnav">
          <button type="button" className="jy-pbtn" disabled={active === 0} aria-label={`Previous stage${active ? `: ${stages[active - 1].title}` : ''}`} onClick={() => go(active - 1)}><Chev d="M15 5l-7 7 7 7" /></button>
          <button type="button" className="jy-pbtn" disabled={active === last} aria-label={`Next stage${active < last ? `: ${stages[active + 1].title}` : ''}`} onClick={() => go(active + 1)}><Chev d="M9 5l7 7-7 7" /></button>
        </div>
      </div>
    </ServiceSection>
  );
}
