// Layout route for /services and /services/:slug: the breadcrumb and the service navigation stay mounted while the page between them changes.
// An unknown slug skips the shell and renders the not-found page on its own.
import { Suspense } from 'react';
import { Link, Outlet, useParams } from 'react-router';
import { serviceBySlug } from '../data/services.js';
import ServiceNav from '../components/service/ServiceNav.jsx';
import '../styles/service-pages.css';

function Breadcrumb({ s }) {
  return (
    <nav className="sv-crumbs" aria-label="Breadcrumb">
      <ol>
        <li><Link to="/">Home</Link></li>
        <li>{s ? <Link to="/services">Services</Link> : <span aria-current="page">Services</span>}</li>
        {s && <li><span aria-current="page">{s.title}</span></li>}
      </ol>
    </nav>
  );
}

export default function ServiceShell() {
  const { slug } = useParams();
  const s = slug ? serviceBySlug(slug) : null;
  if (slug && !s) return <Outlet />;
  return (
    <main className="sv-page" id="main">
      <ServiceNav />
      <div className="sv-wrap">
        <Breadcrumb s={s} />
        {/* the dock stays put while a page chunk loads; the body holds its height meanwhile */}
        <div className="sv-body"><Suspense fallback={<div className="sv-hold" data-route-hold aria-hidden="true" />}><Outlet /></Suspense></div>
      </div>
    </main>
  );
}
