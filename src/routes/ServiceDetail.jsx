import { lazy, Suspense, useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { relatedServices, serviceBySlug, services } from '../data/services.js';
import { serviceLd } from '../data/jsonld.js';
import { usePage } from '../lib/usePage.js';
import ServiceSection from '../components/service/ServiceSection.jsx';
import ServiceVisual from '../components/service/ServiceVisual.jsx';
import NotFound from './NotFound.jsx';

// Section 2 of the SEO page; a separate chunk so the three.js scene is never fetched on the homepage or other routes.
const ReactorSection = lazy(() => import('../components/service/ReactorSection.jsx'));
const BenefitsSection = lazy(() => import('../components/service/BenefitsSection.jsx'));
const SupportSections = lazy(() => import('../components/service/SupportSections.jsx')); // Sections 5-8: why, FAQ, related services, contact CTA
const JourneySection = lazy(() => import('../components/service/JourneySection.jsx')); // Section 4

// Phase 1: a functional preview of the one reusable service template. Deliverables, benefits, process, FAQ and portfolio sections arrive in
// Phase 2 once the client supplies that content (the data fields already exist, empty).
export default function ServiceDetail() {
  const { slug } = useParams();
  const s = serviceBySlug(slug);
  return s ? <Detail s={s} /> : <NotFound />;
}

function Detail({ s }) {
  const jsonLd = useMemo(() => (s.published ? serviceLd(s) : null), [s]);
  usePage({ title: s.seoTitle, description: s.metaDescription, path: s.canonicalPath, noindex: !s.published, jsonLd });
  return (
    <>
      {s.hero ? (
        <ServiceSection className="sv-hero" aria-labelledby="sv-h1">
          <div className="sv-hero-copy">
            <p className="sv-eyebrow">{s.hero.eyebrow}</p>
            <h1 id="sv-h1">{s.title}</h1>
            <p className="sv-hero-tag">{s.hero.tagline}</p>
            {s.hero.paragraphs.map((t) => <p key={t} className="sv-hero-text">{t}</p>)}
            <p className="sv-hero-ctas">
              <Link className="btn pri sv-cta" to="/#contact">{s.hero.ctas.primary}</Link>
              <a className="btn ghost sv-cta" href="#search-journey">{s.hero.ctas.secondary}</a>
            </p>
          </div>
          <ServiceVisual service={s} />
        </ServiceSection>
      ) : (
      <article className="sv-article">
        <h1>{s.title}</h1>
        <p className="sv-tagline">{s.tagline}</p>
        <ServiceVisual service={s} />
        <p className="sv-text">{s.text}</p>
        <p><Link className="btn pri sv-cta" to="/#contact">Contact us about {s.navTitle}</Link></p>
      </article>
      )}
      {s.hero?.reactor && <Suspense fallback={<div className="rx-hold" aria-hidden="true" />}><ReactorSection data={s.hero.reactor} /></Suspense>}
      {s.hero?.growth && <Suspense fallback={<div className="bf-hold" aria-hidden="true" />}><BenefitsSection data={s.hero.growth} serviceId={s.id} /></Suspense>}
      {s.hero?.journey && <Suspense fallback={<div id="search-journey" className="jy-hold-sec" aria-hidden="true" />}><JourneySection data={s.hero.journey} serviceId={s.id} /></Suspense>}
      {s.hero?.why
        ? <Suspense fallback={<div className="sp-hold" aria-hidden="true" />}><SupportSections hero={s.hero} /></Suspense>
        : (
      <aside className="sv-related" aria-labelledby="sv-rel-h">
        <h2 id="sv-rel-h">Related services</h2>
        <ul>{relatedServices(s).map((r) => <li key={r.id}><Link to={r.canonicalPath}>{r.title}</Link></li>)}</ul>
      </aside>
        )}
    </>
  );
}
