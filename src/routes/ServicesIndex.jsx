import { Link } from 'react-router';
import { services } from '../data/services.js';
import { usePage } from '../lib/usePage.js';
import { pageLd } from '../data/jsonld.js';

const TITLE = 'Services | Hello Pixel Media';
const DESCRIPTION = 'SEO, Google Ads, web and app development, Meta advertising, social media marketing and video production from Hello Pixel Media in Mumbai and Bengaluru.';
const LD = pageLd('CollectionPage', TITLE, DESCRIPTION, '/services', 'Services');

// A plain overview from the shared service data.
export default function ServicesIndex() {
  usePage({ title: TITLE, description: DESCRIPTION, path: '/services', jsonLd: LD });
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
