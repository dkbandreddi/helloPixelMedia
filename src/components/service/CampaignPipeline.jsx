import { useRef } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import { Defs, SYMBOL_ART } from './pipeline-art.jsx';
import './support.css';
import './pipeline.css';

// Google Ads Section 04, "The Connected Campaign Engine": the seven source stages as glass modules joined by optical fibres. DOM order is always stage 01..07
// (an <ol>); the serpentine (row 1 left to right, row 2 right to left) is CSS grid placement, and below ~960px the modules stack in one column with a fibre
// down the symbol column. Every description is visible text, nothing depends on hover or script. One entrance pulse: after the modules appear, each module
// lights briefly and a bright segment runs along the fibre to the next one (about 2 s in all), once, in the shared reveal timeline (killed on unmount, skipped
// for reduced motion). Hover or keyboard focus only brightens that module and its outgoing fibre (CSS). No loop, no canvas.
export default function CampaignPipeline({ data }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, {
    delay: REVEAL.lead, reduced,
    steps: [{ sel: '.pl-head > *', at: 0 }, { sel: '.pl-m', v: 'depth', at: 0.2 }],
    play: (tl, q) => {
      const lit = q('.pl-lit'), pu = q('.pl-pu');
      lit.forEach((el, i) => {
        const t = 1.3 + i * 0.28;
        tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out' }, t).to(el, { opacity: 0, duration: 0.5, ease: 'power1.in' }, t + 0.3);
        if (pu[i]) tl.fromTo(pu[i], { opacity: 1, '--s': 0 }, { '--s': 1, duration: 0.28, ease: 'none' }, t + 0.1).to(pu[i], { opacity: 0, duration: 0.3, ease: 'power1.in' }, t + 0.38);
      });
    },
  });
  useHashScroll(root, data.id);
  return (
    <ServiceSection className="sp pl" ref={root} id={data.id} aria-labelledby="pl-h">
      <Defs />
      <header className="sp-head pl-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="pl-h"><Sentences text={data.heading} /></h2>
        <p className="sp-lead pl-kicker">{data.title}</p>
        <p className="as-intro">{data.text}</p>
      </header>
      <ol className="pl-grid">
        {data.steps.map((s, i) => {
          const Art = SYMBOL_ART[i];
          return (
            <li key={s.no} className="pl-m">
              <span className="pl-lit" aria-hidden="true" />
              <span className="pl-tile" aria-hidden="true"><Art /></span>
              <div className="pl-body">
                <span className="as-no pl-no" aria-hidden="true">{s.no}</span>
                <h3 className="sp-h3">{s.title}</h3>
                <p className="sp-t">{s.text}</p>
              </div>
              {i < data.steps.length - 1 && <span className="pl-fb" aria-hidden="true"><i className="pl-pu" /></span>}
            </li>
          );
        })}
      </ol>
    </ServiceSection>
  );
}
