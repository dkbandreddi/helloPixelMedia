// Eager, tiny stand-in for the Social Media Marketing hero while its chunk loads (and the crawler-readable copy before the stage exists): the real H1, the first
// paragraph and the consultation CTA, so none of them waits for the animation code. Styles: existing .sv-hero-* rules.
import { Link } from 'react-router';
import { SOCIAL_CONTENT as C } from '../../data/social-media-content.js';

export default function SocialHold() {
  return (
    <section className="smh-hold" data-route-hold aria-labelledby="sv-h1">
      <div className="sv-hero-copy">
        <p className="sv-eyebrow">{C.hero.eyebrow}</p>
        <h1 id="sv-h1">{C.hero.h1}</h1>
        <p className="sv-hero-text">{C.hero.paragraphs[0]}</p>
        <p className="sv-hero-ctas"><Link className="btn pri sv-cta" to="/#contact">{C.hero.ctas.primary}</Link></p>
      </div>
    </section>
  );
}
