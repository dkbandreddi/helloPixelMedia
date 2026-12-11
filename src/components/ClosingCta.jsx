import { site } from '../data/site.js';

export default function ClosingCta() {
  return (
    <section className="sec closing" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title">Let&rsquo;s build something remarkable together.</h2>
        <p className="sec-lede">We&rsquo;d love to work with you.</p>
        <div className="ctas">
          <a className="btn pri" href={`mailto:${site.email}`}>Email us</a>
          <a className="btn ghost" href={site.phones[0].href}>Call {site.phones[0].label}</a>
        </div>
      </div>
    </section>
  );
}
