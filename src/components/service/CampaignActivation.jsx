import { useRef } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import ActivationArt from './activation-art.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import './support.css';
import './solutions.css';
import './activation.css';

// Google Ads Section 06, "The Conversion Gateway": the final call to action. Headline, copy and both buttons are the source's; the Mumbai / Bangalore / India
// coverage follows inside the same panel (not a separate section). Destinations are the ones the SEO page's CTA already uses: the primary button goes to the
// homepage Contact section (<Link to="/#contact">, handled by HomePage), the secondary to the footer's Get in Touch panel (#ft-touch). Motion: the shared panel
// entrance (with its perimeter sweep) plus, once, a brief light on the three rings and the crystal; nothing loops.
export default function CampaignActivation({ data }) {
  const reduced = useReducedMotion(), root = useRef(null), l = data.local;
  useReveal(root, {
    delay: REVEAL.lead, reduced,
    steps: [{ sel: '.ca-copy > *', at: 0.1 }, { sel: '.ca-art', v: 'fade', at: 0.2 }, { sel: '.ca-local > *', at: 0.5 }],
    hide: (q) => gsap.set(q('.ca-glow'), { opacity: 0.5 }),
    play: (tl, q) => {
      tl.to(q('.ca-ring'), { keyframes: { opacity: [1, 0.45, 1] }, duration: 0.7, stagger: 0.12, ease: 'sine.inOut' }, 1.1)
        .fromTo(q('.ca-halo'), { opacity: 0 }, { keyframes: { opacity: [0, 0.9, 0] }, duration: 1.1, ease: 'sine.inOut' }, 1.3)
        .to(q('.ca-glow'), { opacity: 1, duration: 0.9, ease: 'sine.out' }, 1.2);
    },
  });
  useHashScroll(root, data.id);
  return (
    <ServiceSection className="sp ca" ref={root} id={data.id} aria-labelledby="ca-h">
      <div className="ca-main">
        <div className="ca-copy">
          <p className="sv-eyebrow">{data.eyebrow}</p>
          <h2 id="ca-h"><Sentences text={data.title} /></h2>
          {data.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
          <p className="ca-sign">{data.signoff}</p>
          <p className="cx-btns">
            <Link className="btn pri ca-btn" to="/#contact">{data.ctas.primary}</Link>
            <a className="btn ghost ca-btn" href="#ft-touch">{data.ctas.secondary}</a>
          </p>
        </div>
        <div className="ca-art" aria-hidden="true"><ActivationArt /></div>
      </div>
      <div className="ca-local">
        <h3 className="ca-h3">{l.title}</h3>
        {l.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <p className="ca-lead">{l.listLead}</p>
        <ul className="ca-list">{l.list.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="as-intro">{l.closing}</p>
      </div>
    </ServiceSection>
  );
}
