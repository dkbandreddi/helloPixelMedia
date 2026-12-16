import { useRef } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import useGlassSpot from '../useGlassSpot.js';
import { Defs, GROWTH_ART } from './advantage-art.jsx';
import { DIFF_ICON, DIFF_KEYS, IND_ICON, IND_KEYS } from './advantage-icons.jsx';
import './support.css'; // shared .sp-head / .sp-lead / .sp-h3 / .sp-t
import './solutions.css'; // the shared sculpture material classes and the gold number
import './advantage.css';

// Google Ads Section 03, "The Performance Advantage", one section with three blocks: the Growth Matrix (six benefit cards, the seven source benefits grouped by
// ADS_VIEW.advantage.cards), The HPM Advantage (six source differentiators) and the Industry Spectrum (eight source industries). Every word is visible without
// interaction. Reuses ServiceSection + useReveal (one trigger), the shared .ft-panel glass for the six cards only (its pooled Pixel Card hover + cursor light),
// and plain CSS surfaces for the differentiators and industry tiles (no extra canvases). Hover is CSS transform/opacity on fine pointers; nothing loops.
function Card({ i, view, benefits }) {
  const panel = useRef(null), spot = useRef(null), Art = GROWTH_ART[i], src = view.from.map((k) => benefits[k]);
  useGlassSpot(panel, spot);
  return (
    <article ref={panel} className="pa-card ft-panel lg-rim">
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <span className="as-no pa-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
      <div className="as-scwrap pa-sc" aria-hidden="true"><Art /></div>
      <h3 className="sp-h3">{view.title}</h3>
      {src.map((b) => <p key={b.no} className="sp-t"><strong>{b.title}. </strong>{b.text}</p>)}
    </article>
  );
}

export default function PerformanceAdvantage({ data }) {
  const reduced = useReducedMotion(), root = useRef(null), { benefits, why, industries } = data;
  useReveal(root, {
    delay: REVEAL.lead, reduced,
    steps: [{ sel: '.pa-head > *', at: 0 }, { sel: '.pa-card', v: 'depth', at: 0.2 }, { sel: '.pa-why > *', at: 0.5 }, { sel: '.pa-t', at: 0.7 }],
  });
  useHashScroll(root, data.id);
  return (
    <ServiceSection className="sp pa" ref={root} id={data.id} aria-labelledby="pa-h">
      <Defs />
      <header className="sp-head pa-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="pa-h"><Sentences text={data.heading} /></h2>
        <p className="sp-lead pa-kicker">{benefits.title}</p>
        <p className="as-intro">{benefits.lead}</p>
      </header>
      <div className="pa-grid">{data.cards.map((v, i) => <Card key={v.title} i={i} view={v} benefits={benefits.items} />)}</div>

      <div className="pa-why">
        <header className="pa-why-head">
          <p className="sv-eyebrow">{data.whyEyebrow}</p>
          <h3 className="pa-h3">{data.whyHeading}</h3>
          <p className="pa-sub">{why.title}</p>
          {[...why.paragraphs, ...data.agencyIntro].map((t) => <p key={t} className="as-intro">{t}</p>)}
        </header>
        <ul className="pa-dgrid">
          {why.items.map((d, i) => (
            <li key={d.title} className="pa-d">
              <span className="pa-ic" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">{DIFF_ICON[DIFF_KEYS[i]]}</svg></span>
              <h4 className="pa-h4">{d.title}</h4>
              <p className="sp-t">{d.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="pa-ind">
        <header className="sp-head pa-ind-head">
          <h3 className="pa-h3">{data.industriesHeading}</h3>
          <p className="pa-sub">{industries.title}</p>
          <p className="as-intro">{industries.lead}</p>
        </header>
        <ul className="pa-tiles">
          {industries.items.map((d, i) => (
            <li key={d.title} className="pa-t">
              <span className="pa-ic" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">{IND_ICON[IND_KEYS[i]]}</svg></span>
              <h4 className="pa-h4">{d.title}</h4>
              <p className="sp-t">{d.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </ServiceSection>
  );
}
