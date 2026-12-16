import { useId, useRef, useState } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';

// Section 6: accessible disclosure list. Every answer is real markup in the document (collapsed with grid rows + visibility, never removed), one open at a
// time, and the open one can be closed. State is plain React; the 300 ms expansion is CSS only, so rapid clicks simply retarget it (no queue, no JS timers).
// Nothing scrolls the page. FAQ structured data is intentionally not emitted here (decided at final SEO integration).
// data.id (optional) is the section anchor; `extras` (optional) maps an item index to extra markup shown inside that answer (Google Ads: the paid-vs-organic comparison).
export default function FaqAccordion({ data, extras }) {
  const reduced = useReducedMotion(), root = useRef(null), uid = useId();
  const [open, setOpen] = useState(null);
  useHashScroll(root, data.id);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.fq-item', at: 0.2 }] });
  return (
    <ServiceSection className="sp fq" tone="quiet" ref={root} id={data.id} aria-labelledby="fq-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="fq-h"><Sentences text={data.title} /></h2>
        {data.text && <p className="sp-lead">{data.text}</p>}
      </header>
      <ul className="fq-list">
        {data.items.map((it, i) => {
          const on = open === i, b = `${uid}b${i}`, p = `${uid}p${i}`;
          return (
            <li key={it.q} className={`fq-item${on ? ' is-open' : ''}`}>
              <h3 className="fq-q"><button type="button" id={b} aria-expanded={on} aria-controls={p} onClick={() => setOpen(on ? null : i)}><span>{it.q}</span><i className="fq-ico" aria-hidden="true" /></button></h3>
              <div className="fq-panel" id={p} role="region" aria-labelledby={b}><div className="fq-in"><p>{it.a}</p>{extras?.[i]}</div></div>
            </li>
          );
        })}
      </ul>
    </ServiceSection>
  );
}
