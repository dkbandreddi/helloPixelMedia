import { Link, useLocation } from 'react-router';
import { usePage } from '../lib/usePage.js';
import '../styles/service-pages.css';

// Unknown URL or unknown service slug. A client-side render cannot send a 404 status: see docs/ROUTING.md for the host-level handling.
export default function NotFound() {
  const { pathname } = useLocation();
  const service = pathname.startsWith('/services/');
  usePage({ title: 'Page not found | Hello Pixel Media', description: 'This page does not exist.', noindex: true });
  return (
    <main className="sv-page sv-404" id="main">
      <div className="wrap">
        <h1>{service ? 'We could not find that service.' : 'We could not find that page.'}</h1>
        <p className="sv-tagline">The address may have changed, or it was typed incorrectly.</p>
        <p className="sv-404-links">
          {service && <Link className="btn pri" to="/services">See all services</Link>}
          <Link className={service ? 'btn ghost' : 'btn pri'} to="/">Back to the homepage</Link>
        </p>
      </div>
    </main>
  );
}
