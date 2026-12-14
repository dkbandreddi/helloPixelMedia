import { Link } from 'react-router';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { useRef } from 'react';
import { services } from '../../data/services.js';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';

// Section 7: related service cards for any service page. `data.items` lists service ids from the central `services` list; titles, URLs and thumbnails come
// from there, the one-line descriptions from the page content. Real <a> links (React Router <Link>): modifier-click, new tab and history work; there is no
// hover prefetch. The card is the shared .ft-panel material, so the pooled Pixel Card hover applies. Thumbnails are lazy with reserved dimensions.
export default function RelatedServices({ data }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.rs-card', v: 'depth', at: 0.2, dur: 0.9 }] });
  const items = data.items.map((it) => ({ ...it, s: services.find((x) => x.id === it.id) })).filter((it) => it.s);
  return (
    <ServiceSection className="sp rs" tone="quiet" ref={root} aria-labelledby="rs-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="rs-h"><Sentences text={data.title} /></h2>
        <p className="sp-lead">{data.text}</p>
      </header>
      <ul className="rs-grid">
        {items.map(({ s, text }) => (
          <li key={s.id}>
            <Link to={s.canonicalPath} className="rs-card ft-panel lg-rim">
              <span className="rs-img"><img src={s.image} alt="" width="640" height="400" loading="lazy" decoding="async" /></span>
              <span className="sp-h3">{s.title}</span>
              <span className="sp-t">{text}</span>
              <span className="rs-go">Explore {s.navTitle}<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
            </Link>
          </li>
        ))}
      </ul>
    </ServiceSection>
  );
}
