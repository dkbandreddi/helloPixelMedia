import { site } from '../data/site.js';
import MaskedHeading from './reactbits/MaskedHeading.jsx';

export default function ClosingCta() {
  return (
    <section className="sec closing" id="contact" aria-labelledby="contact-title">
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
