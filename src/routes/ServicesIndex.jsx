import { Link } from 'react-router';
import { services } from '../data/services.js';
import { usePage } from '../lib/usePage.js';

// Phase 1: a plain overview from the shared service data. The final All Services directory design comes later.
export default function ServicesIndex() {
  usePage({
    title: 'Services | Hello Pixel Media',
    description: 'SEO, Google Ads, web and app development, Meta advertising, social media marketing and video production from Hello Pixel Media in Mumbai and Bengaluru.',
    path: '/services',
    noindex: true,        // Phase 1 placeholder: out of the index (meta and header) until its design and content are final
    keepCanonical: true,  // the canonical stays on the page's own URL
  });
  return (
    <>
      <h1>Our services</h1>
      <p className="sv-tagline">Everything your brand needs to grow, under one roof.</p>
      <ul className="sv-list">
        {services.map((s) => (
          <li key={s.id}>
            <Link to={s.canonicalPath}>
              <span className="sv-no" aria-hidden="true">{String(s.no).padStart(2, '0')}</span>
              <span className="sv-li-t"><b>{s.title}</b><span>{s.blurb}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
