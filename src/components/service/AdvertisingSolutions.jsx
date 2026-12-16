import { useId, useRef, useState } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import useGlassSpot from '../useGlassSpot.js';
import { ICON, ICON_KEYS, SCULPTURE } from './ads-sculptures.jsx';
import './support.css'; // shared .sp-head / .sp-lead (also loaded by the support sections; one file, deduplicated by the bundler)
import './solutions.css';

// Google Ads Section 02, "The Campaign Gallery": four campaign cards (number, icon, glass sculpture, title, description, ideal-for) with the management
// deliverables in a disclosure. Reuses: ServiceSection (glass panel + entrance), useReveal (shared timing, one trigger), the shared .ft-panel glass material
// (its pooled Pixel Card hover, engine: lib/pixelButtons.js, and the cursor light from useGlassSpot) and the FAQ's disclosure pattern (grid-rows collapse,
// plus-to-minus icon). Every deliverable is real markup from first paint (collapsed with visibility, never removed), so it is in the prerendered HTML.
// Cards open independently; nothing scrolls the page and no panel scrolls internally. No effects of its own: CSS only, no listeners, no loops.
function Card({ c, i, uid, label }) {
  const panel = useRef(null), spot = useRef(null), [open, setOpen] = useState(false);
  useGlassSpot(panel, spot);
  const Sculpture = SCULPTURE[i], b = `${uid}b${i}`, h = `${uid}h${i}`, p = `${uid}p${i}`;
  return (
    <article ref={panel} className={`as-card ft-panel lg-rim${open ? ' is-open' : ''}`}>
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <div className="as-top" aria-hidden="true">
        <span className="as-no">{c.no}</span>
        <span className="as-ico"><svg viewBox="0 0 24 24" focusable="false">{ICON[ICON_KEYS[i]]}</svg></span>
        <span className="as-tag">{label}</span>
      </div>
      <div className="as-scwrap" aria-hidden="true"><Sculpture /></div>
      <h3 className="as-h3" id={h}>{c.title}</h3>
      <p className="as-t">{c.text}</p>
      <p className="as-ideal"><span>Ideal for</span> {c.ideal}</p>
      <button type="button" className="as-btn" id={b} aria-expanded={open} aria-controls={p} onClick={() => setOpen(!open)}>
        <span>{open ? 'Hide' : 'Explore'} Management Deliverables</span><i className="as-pm" aria-hidden="true" />
      </button>
      <div className="as-panel" id={p} role="region" aria-labelledby={`${h} ${b}`}>
        <div className="as-pin">
          <p className="as-lead">{c.includesLead}</p>
          <ul className="as-list">{c.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
      </div>
    </article>
  );
}

export default function AdvertisingSolutions({ data }) {
  const reduced = useReducedMotion(), root = useRef(null), uid = useId();
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.as-card', v: 'depth', at: 0.2, dur: 0.8 }] });
  useHashScroll(root, data.id);
  return (
    <ServiceSection className="sp as" ref={root} id={data.id} aria-labelledby="as-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="as-h"><Sentences text={data.heading} /></h2>
        <p className="sp-lead as-kicker">{data.title}</p>
        <p className="sp-lead">{data.text}</p>
        {data.introShown.map((k) => <p key={k} className="as-intro">{k === 0 && <strong>{data.intro.title} </strong>}{data.intro.paragraphs[k]}</p>)}
        <p className="as-intro">{data.extra}</p>
      </header>
      <div className="as-grid">{data.items.map((c, i) => <Card key={c.no} c={c} i={i} uid={uid} label={data.labels[i]} />)}</div>
    </ServiceSection>
  );
}
