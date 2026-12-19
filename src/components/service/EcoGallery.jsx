import { useId, useRef, useState } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import useGlassSpot from '../useGlassSpot.js';
import './support.css';
import './solutions.css';
import './mobile-sections.css';

// The shared "service gallery" section: eight .as-card tiles with an SVG composition each and an expandable deliverables panel (all in the markup).
// Used by the Mobile App Development and Google Business Profile pages; `art` maps each item's `art` key to its SVG children.
function Service({ c, uid, i, art }) {
  const panel = useRef(null), spot = useRef(null), [open, setOpen] = useState(false);
  useGlassSpot(panel, spot);
  const b = `${uid}b${c.no}`, h = `${uid}h${c.no}`, p = `${uid}p${c.no}`;
  return (
    <article ref={panel} className={`as-card mb-svc mb-c${i}${open ? ' is-open' : ''} ft-panel lg-rim`}>
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <div className="mb-art" aria-hidden="true"><svg viewBox="0 0 250 130" focusable="false">{art[c.art]}</svg></div>
      <div className="as-top" aria-hidden="true"><span className="as-no">{c.no}</span><span className="mb-concept">{c.concept}</span></div>
      <h3 className="as-h3" id={h}>{c.title}</h3>
      <p className="as-t">{c.lead}</p>
      <p className="as-ideal"><span>Typical uses:</span> {c.uses}</p>
      <p className="mb-count">{c.deliverables.length} deliverables</p>
      <button type="button" className="as-btn" id={b} aria-expanded={open} aria-controls={p} onClick={() => setOpen(!open)}>
        <span>{open ? 'Hide' : 'Explore'} Deliverables</span><i className="as-pm" aria-hidden="true" />
      </button>
      <div className="as-panel" id={p} role="region" aria-labelledby={`${h} ${b}`}>
        <div className="as-pin"><ul className="as-list">{c.deliverables.map((t) => <li key={t}>{t}</li>)}</ul>{c.note && <p className="mb-qual">{c.note}</p>}</div>
      </div>
    </article>
  );
}

export default function Ecosystem({ d, art }) {
  const reduced = useReducedMotion(), root = useRef(null), uid = useId(), total = d.items.reduce((n, c) => n + c.deliverables.length, 0);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.mb-intro > *', at: 0.15 }, { sel: '.mb-svc', v: 'depth', at: 0.3, dur: 0.8 }] });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp as mb mb-eco" ref={root} id={d.id} aria-labelledby="mb-e-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="mb-e-h"><Sentences text={d.heading} /></h2>
        <p className="mb-tally"><strong>{d.items.length}</strong> services · <strong>{total}</strong> deliverables</p>
      </header>
      <div className="mb-intro">{d.intro.map((t) => <p key={t} className="as-intro">{t}</p>)}</div>
      <div className="as-grid mb-grid">{d.items.map((c, i) => <Service key={c.no} c={c} uid={uid} i={i} art={art} />)}</div>
    </ServiceSection>
  );
}

