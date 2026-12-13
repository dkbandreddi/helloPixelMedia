import { useRef } from 'react';
import { useReveal } from '../lib/reveal.js';
import { useReducedMotion } from '../lib/useReducedMotion.js';
import { site } from '../data/site.js';
import MaskedHeading from './reactbits/MaskedHeading.jsx';

export default function ClosingCta() {
  const root = useRef(null);
  useReveal(root, { reduced: useReducedMotion(), steps: [{ sel: '.sec-lede', at: 0.3 }, { sel: '.ctas .btn', at: 0.45 }] }); // heading is a masked heading that plays itself
  return (
    <section className="sec closing" id="contact" aria-labelledby="contact-title" ref={root}>
      <div className="wrap">
        <MaskedHeading tag="h2" id="contact-title" text="Let’s build something remarkable together." accent="remarkable" />
        <p className="sec-lede">We&rsquo;d love to work with you.</p>
        <div className="ctas">
          <a className="btn pri" href={`mailto:${site.email}`}>Email us</a>
          <a className="btn ghost" href={site.phones[0].href}>Call {site.phones[0].label}</a>
        </div>
      </div>
    </section>
  );
}
