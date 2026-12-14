import { useEffect, useRef, useState } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import './reactor.css';

// Section 2 of the SEO page: "SEO Intelligence Orbit". The heading, the six module controls, the info panel are real HTML; the WebGL scene
// (src/scene/createSeoReactorScene.js, its own lazy chunk) only draws the orbit and reports which orb the pointer is over or taps. Until the scene has drawn a
// frame, or if WebGL is missing or fails, the SVG below stays visible, so every description and interaction still works.
const ANG = [0, 60, 120, 180, 240, 300].map((d) => ((d - 90) * Math.PI) / 180);

function Fallback({ sel }) {
  const pt = (a) => [80 + 56 * Math.cos(a), 46 + 22 * Math.sin(a)];
  return (
    <svg className="rx-fb" viewBox="0 0 160 92" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="46" rx="56" ry="22" fill="none" stroke="var(--lavender)" strokeOpacity=".3" strokeWidth=".5" />
      {ANG.map((a, i) => { const [x, y] = pt(a); return <path key={i} className={`rx-fb-fib${sel === i ? ' on' : ''}`} d={`M${x} ${y}Q${(x + 80) / 2} ${(y + 46) / 2 - 8} 80 46`} />; })}
      <circle cx="80" cy="46" r="11" fill="var(--purple-dark)" fillOpacity=".5" stroke="var(--lavender)" strokeOpacity=".7" />
      <path d="M80 40l4 6-4 6-4-6z" fill="var(--lavender)" fillOpacity=".8" />
      {ANG.map((a, i) => { const [x, y] = pt(a); return <circle key={i} cx={x} cy={y} r={sel === i ? 5.2 : 4.2} fill="var(--purple-dark)" fillOpacity=".5" stroke="var(--lavender)" strokeOpacity={sel === i ? 1 : 0.6} />; })}
    </svg>
  );
}

export default function ReactorSection({ data }) {
  const reduced = useReducedMotion();
  const [sel, setSel] = useState(0);
  const [state, setState] = useState('idle'); // idle | ready | failed
  const root = useRef(null), host = useRef(null), scene = useRef(null);

  useEffect(() => {
    let cancelled = false, idle = 0;
    const el = host.current;
    const start = async () => {
      let mod;
      try { mod = await import('../../scene/createSeoReactorScene.js'); } catch { if (!cancelled) setState('failed'); return; }
      if (cancelled) return;
      const { createSeoReactorScene } = mod;
      scene.current = createSeoReactorScene({
        container: el, icons: data.modules.map((m) => m.icon), names: data.modules.map((m) => m.title), reduced,
        onFail: () => !cancelled && setState('failed'), onReady: () => !cancelled && setState((s) => (s === 'failed' ? s : 'ready')),
        onHover: (i) => { if (i >= 0) setSel(i); }, onTap: (i) => { setSel(i); scene.current?.burst(i); },
      });
    };
    // Arm once, from whichever comes first: the observer, a synchronous check at mount, or a passive scroll check (an observer callback can arrive late
    // under slow frames, which left the old Reactor stuck on its fallback).
    let armed = false;
    const near = () => { const r = root.current.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight + 120; };
    const arm = () => {
      if (armed || cancelled) return; armed = true; io.disconnect(); removeEventListener('scroll', onScroll);
      idle = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 600 }) : setTimeout(start, 80);
    };
    const onScroll = () => { if (near()) arm(); };
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) arm(); }, { rootMargin: '0px 0px 120px 0px' });
    io.observe(root.current); addEventListener('scroll', onScroll, { passive: true });
    if (near()) arm();
    return () => {
      cancelled = true; io.disconnect(); removeEventListener('scroll', onScroll);
      if (window.cancelIdleCallback) cancelIdleCallback(idle); else clearTimeout(idle);
      scene.current?.dispose(); scene.current = null;
    };
  }, [reduced]);

  useEffect(() => { scene.current?.setSelected(sel); }, [sel, state]);

  const pick = (i) => { setSel(i); scene.current?.burst(i); };
  const enter = (i, e) => { if (e.pointerType === 'mouse') { setSel(i); scene.current?.setHover(i); } };
  const leave = (e) => { if (e.pointerType === 'mouse') scene.current?.setHover(-1); };

  return (
    <ServiceSection className="rx" ref={root} aria-labelledby="rx-h" data-state={state}>
      <header className="rx-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="rx-h"><Sentences text={data.title} /></h2>
        <p className="rx-lead">{data.text}</p>
      </header>
      <div className="rx-intro">
        <h3>{data.intro.title}</h3>
        <div>{data.intro.paragraphs.map((t) => <p key={t}>{t}</p>)}</div>
      </div>
      <div className="rx-stage">
        <div className="rx-3d" ref={host} aria-hidden="true">{state !== 'ready' && <Fallback sel={sel} />}</div>
        <p className="rx-sr">{data.alt}</p>
      </div>
      <div className="rx-ctl" role="group" aria-label="SEO modules">
        {data.modules.map((mod, i) => (
          <button key={mod.title} type="button" className="rx-mod" aria-pressed={sel === i} onClick={() => pick(i)} onPointerEnter={(e) => enter(i, e)} onPointerLeave={leave}
            onFocus={(e) => { if (e.target.matches(':focus-visible')) { setSel(i); scene.current?.setHover(i); } }} onBlur={() => scene.current?.setHover(-1)}>
            <span className="rx-dot"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={mod.icon} /></svg></span>
            <span className="rx-lab">{mod.title}</span>
          </button>
        ))}
      </div>
      {/* every service is real markup at all times (stacked in one grid cell, so the panel keeps the height of the tallest); only the selected one is visible */}
      <p className="rx-sr" aria-live="polite">{data.modules[sel].title} selected</p>
      <div className="rx-panels">
        {data.modules.map((m, i) => (
          <article key={m.title} className="rx-panel" data-on={sel === i ? '' : undefined} aria-hidden={sel === i ? undefined : 'true'} aria-labelledby={`rx-p${i}`}>
            <h3 id={`rx-p${i}`}>{m.title}</h3>
            <p>{m.text}</p>
            <ul className="rx-list">{m.items.map((it) => <li key={it}>{it}</li>)}</ul>
          </article>
        ))}
      </div>
    </ServiceSection>
  );
}
