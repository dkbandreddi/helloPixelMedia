// Eager, tiny stand-in for the Meta Ads hero while its chunk loads: the real H1, first paragraph and consultation CTA (styles: the existing .sv-hero-* rules).
import { Link } from 'react-router';
import { META_ADS_CONTENT as C } from '../../data/meta-ads-content.js';

export default function MetaHold({ c = C.hero }) {
  return (
    <section className="mh-hold" data-route-hold aria-labelledby="sv-h1">
      <div className="sv-hero-copy">
        <p className="sv-eyebrow">{c.eyebrow}</p>
        <h1 id="sv-h1">{c.h1}</h1>
        <p className="sv-hero-text">{c.paragraphs[0]}</p>
        <p className="sv-hero-ctas"><Link className="btn pri sv-cta" to="/#contact">{c.ctas.primary}</Link></p>
      </div>
    </section>
  );
}
