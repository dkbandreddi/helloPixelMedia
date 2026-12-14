import { useRef } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { gsap } from 'gsap';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import useGlassSpot from '../useGlassSpot.js';

// Section 5: five trust / differentiation cards (Liquid Glass panels on the shared .ft-panel material, so the pooled Pixel Card hover and the cursor light come free).
// Symbols are deliberately simple line drawings on a glass tile; each stroke has pathLength=1 so the entrance can draw it once. No loops.
const LAV = '#C4B5FD', GOLD = '#F4B740', PLAT = '#EDE8F7';
const SYM = {
  layers: <><path className="dr" pathLength="1" d="M32 8l22 12-22 12L10 20z" /><path className="dr" pathLength="1" d="M10 31l22 12 22-12" /><path className="dr gold" pathLength="1" d="M10 42l22 12 22-12" /></>,
  sliders: <><path className="dr" pathLength="1" d="M10 18h44M10 32h44M10 46h44" /><circle cx="24" cy="18" r="4.4" fill="#150d29" /><circle cx="42" cy="32" r="4.4" fill="#150d29" /><circle cx="30" cy="46" r="4.4" fill={GOLD} stroke="none" /></>,
  target: <><circle className="dr" pathLength="1" cx="32" cy="32" r="20" /><circle className="dr" pathLength="1" cx="32" cy="32" r="11" /><path className="dr" pathLength="1" d="M32 6v10M32 48v10M6 32h10M48 32h10" /><circle cx="32" cy="32" r="3" fill={GOLD} stroke="none" /></>,
  wave: <><path className="dr" pathLength="1" d="M8 48h48" /><path className="dr" pathLength="1" d="M8 34h10l6-16 8 28 7-18 4 6h13" /><circle cx="24" cy="18" r="2.6" fill={GOLD} stroke="none" /></>,
  shield: <><path className="dr" pathLength="1" d="M32 7l20 7v15c0 13-9 22-20 27C21 51 12 42 12 29V14z" /><path className="dr gold" pathLength="1" d="M22 32l7 7 13-15" /></>,
  bubbles: <><rect className="dr" pathLength="1" x="8" y="12" width="32" height="22" rx="7" /><path className="dr" pathLength="1" d="M16 34v8l9-8" /><rect className="dr" pathLength="1" x="24" y="26" width="32" height="22" rx="7" /><path className="dr gold" pathLength="1" d="M33 37h14M33 42h8" /></>,
};

function Card({ c }) {
  const panel = useRef(null), spot = useRef(null);
  useGlassSpot(panel, spot);
  return (
    <article ref={panel} className="wy-card ft-panel lg-rim">
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <span className="wy-sym" aria-hidden="true"><svg viewBox="0 0 64 64" focusable="false" fill="none" stroke={LAV} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ '--plat': PLAT }}>{SYM[c.sym]}</svg></span>
      <h3 className="sp-h3">{c.title}</h3>
      <p className="sp-t">{c.text}</p>
    </article>
  );
}

export default function WhyCards({ data }) {
  const reduced = useReducedMotion(), root = useRef(null);
  // shared reveal for head + cards; the symbols' strokes draw once as each card settles
  useReveal(root, {
    delay: REVEAL.lead,
    reduced,
    steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.wy-card', v: 'depth', at: 0.2, dur: 0.9 }],
    hide: (q) => gsap.set(q('.wy-sym .dr'), { strokeDashoffset: 1 }),
    play: (tl, q) => tl.to(q('.wy-sym .dr'), { strokeDashoffset: 0, duration: 0.9, stagger: 0.04, ease: 'power2.inOut' }, 0.7),
  });
  return (
    <ServiceSection className="sp wy" tone="quiet" ref={root} aria-labelledby="wy-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="wy-h"><Sentences text={data.title} /></h2>
        {data.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
      </header>
      <h3 className="wy-sub">{data.subheading}</h3>
      <div className="wy-grid">{data.cards.map((c) => <Card key={c.sym} c={c} />)}</div>
    </ServiceSection>
  );
}
