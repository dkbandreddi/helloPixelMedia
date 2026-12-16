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
const AdvertisingSolutions = lazy(() => import('../components/service/AdvertisingSolutions.jsx')); // Google Ads Section 02
const PerformanceAdvantage = lazy(() => import('../components/service/PerformanceAdvantage.jsx')); // Google Ads Section 03
const CampaignPipeline = lazy(() => import('../components/service/CampaignPipeline.jsx')); // Google Ads Section 04
const GoogleAdsClosing = lazy(() => import('../components/service/GoogleAdsClosing.jsx')); // Google Ads Sections 05 (FAQ) and 06 (activation)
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
        <ServiceSection className={`sv-hero${s.hero.h1 ? ' sv-hero--long' : ''}`} aria-labelledby="sv-h1">
          <div className="sv-hero-copy">
            <p className="sv-eyebrow">{s.hero.eyebrow}</p>
            <h1 id="sv-h1">{s.hero.h1 ?? s.title}</h1>
            {s.hero.tagline && <p className="sv-hero-tag">{s.hero.tagline}</p>}
            {s.hero.paragraphs.map((t) => <p key={t} className="sv-hero-text">{t}</p>)}
            {s.hero.capabilities && <ul className="sv-hero-caps">{s.hero.capabilities.map((c) => <li key={c}>{c}</li>)}</ul>}
            <p className="sv-hero-ctas">
              <Link className="btn pri sv-cta" to="/#contact">{s.hero.ctas.primary}</Link>
              {/* secondary: a target section id, or (Google Ads, until Advertising Solutions exists) a disabled button rather than a dead anchor */}
              {s.hero.ctas.secondaryTarget === null
                ? <button type="button" className="btn ghost sv-cta" disabled title={s.hero.ctas.secondaryNote ?? "Available when the Advertising Solutions section is added"}>{s.hero.ctas.secondary}</button>
                : <a className="btn ghost sv-cta" href={`#${s.hero.ctas.secondaryTarget ?? 'search-journey'}`}>{s.hero.ctas.secondary}</a>}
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
      {s.hero?.solutions && <Suspense fallback={<div className="as-hold" aria-hidden="true" />}><AdvertisingSolutions data={s.hero.solutions} /></Suspense>}
      {s.hero?.advantage && <Suspense fallback={<div className="pa-hold" aria-hidden="true" />}><PerformanceAdvantage data={s.hero.advantage} /></Suspense>}
      {s.hero?.pipeline && <Suspense fallback={<div className="pl-hold" aria-hidden="true" />}><CampaignPipeline data={s.hero.pipeline} /></Suspense>}
      {s.hero?.activation && <Suspense fallback={<div className="ga-hold" aria-hidden="true" />}><GoogleAdsClosing hero={s.hero} /></Suspense>}
      {s.hero?.reactor && <Suspense fallback={<div className="rx-hold" aria-hidden="true" />}><ReactorSection data={s.hero.reactor} /></Suspense>}
      {s.hero?.growth && <Suspense fallback={<div className="bf-hold" aria-hidden="true" />}><BenefitsSection data={s.hero.growth} serviceId={s.id} /></Suspense>}
      {s.hero?.journey && <Suspense fallback={<div id="search-journey" className="jy-hold-sec" aria-hidden="true" />}><JourneySection data={s.hero.journey} serviceId={s.id} /></Suspense>}
      {s.hero?.why
        ? <Suspense fallback={<div className="sp-hold" aria-hidden="true" />}><SupportSections hero={s.hero} /></Suspense>
        : s.hero ? null : (
      <aside className="sv-related" aria-labelledby="sv-rel-h">
        <h2 id="sv-rel-h">Related services</h2>
        <ul>{relatedServices(s).map((r) => <li key={r.id}><Link to={r.canonicalPath}>{r.title}</Link></li>)}</ul>
      </aside>
        )}
    </>
  );
}
