import { lazy, Suspense, useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { relatedServices, serviceBySlug, services } from '../data/services.js';
import { serviceLd } from '../data/jsonld.js';
import { usePage } from '../lib/usePage.js';
import ServiceSection from '../components/service/ServiceSection.jsx';
import ServiceVisual from '../components/service/ServiceVisual.jsx';
import SocialHold from '../components/service/SocialHold.jsx';
import MetaHold from '../components/service/MetaHold.jsx';
import NotFound from './NotFound.jsx';

// Section 2 of the SEO page; a separate chunk so the three.js scene is never fetched on the homepage or other routes.
const ReactorSection = lazy(() => import('../components/service/ReactorSection.jsx'));
const BenefitsSection = lazy(() => import('../components/service/BenefitsSection.jsx'));
const SupportSections = lazy(() => import('../components/service/SupportSections.jsx')); // Sections 5-8: why, FAQ, related services, contact CTA
const AdvertisingSolutions = lazy(() => import('../components/service/AdvertisingSolutions.jsx')); // Google Ads Section 02
const PerformanceAdvantage = lazy(() => import('../components/service/PerformanceAdvantage.jsx')); // Google Ads Section 03
const CampaignPipeline = lazy(() => import('../components/service/CampaignPipeline.jsx')); // Google Ads Section 04
const GoogleAdsClosing = lazy(() => import('../components/service/GoogleAdsClosing.jsx')); // Google Ads Sections 05 (FAQ) and 06 (activation)
const WebSections = lazy(() => import('../components/service/WebSections.jsx')); // Website Design & Development sections 2-5
const SocialTunnel3D = lazy(() => import('../components/service/SocialTunnel3D.jsx')); // Social Media Marketing: the Three.js cinematic hero (default; its own static fallback covers phones, reduced motion and no WebGL)
const SocialHero = lazy(() => import('../components/service/SocialHero.jsx')); // the original CSS3D hero, a development rollback only: /services/social-media-marketing?hero=legacy (never fetched otherwise)
const SocialSections = lazy(() => import('../components/service/SocialSections.jsx')); // Social Media Marketing sections 2-6
const MetaHero = lazy(() => import('../components/service/MetaHero.jsx')); // Meta Ads hero: CSS3D + SVG precision core (no canvas)
const MetaSections = lazy(() => import('../components/service/MetaSections.jsx')); // Meta Ads sections 2-7
const MobileHero = lazy(() => import('../components/service/MobileHero.jsx')); // Mobile App Development hero: CSS3D exploded AURA phone (no canvas)
const GbpHero = lazy(() => import('../components/service/GbpHero.jsx')); // Google Business Profile hero: isometric SVG "Obsidian City" (no canvas)
const GbpSections = lazy(() => import('../components/service/GbpSections.jsx')); // Google Business Profile sections 2-5
const CinemaHero = lazy(() => import('../components/service/CinemaHero.jsx')); // Cinematic Video Production hero: SVG cinema camera with an exploded optical axis (no canvas)
const TvHero = lazy(() => import('../components/service/TvHero.jsx')); // TV Commercials & Digital Ads hero: six CSS 3D screens (no canvas)
const TvSections = lazy(() => import('../components/service/TvSections.jsx')); // TV Commercials & Digital Ads sections 2-5
const CinemaSections = lazy(() => import('../components/service/CinemaSections.jsx')); // Cinematic Video Production sections 2-5
const MobileSections = lazy(() => import('../components/service/MobileSections.jsx')); // Mobile App Development sections 2-5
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
  const { search } = useLocation(), legacy = !!s.hero?.social && new URLSearchParams(search).get('hero') === 'legacy';
  useEffect(() => { if (!s.hero?.social || !search.includes('fps')) return undefined; let stop, dead = false; import('../lib/fpsMeter.js').then((m) => { if (!dead) stop = m.startFpsMeter(); }); return () => { dead = true; stop?.(); }; }, [s, search]);
  usePage({ title: s.seoTitle, description: s.metaDescription, path: s.canonicalPath, noindex: !s.published, jsonLd });
  return (
    <>
      {s.hero?.social ? (
        <Suspense fallback={<SocialHold />}>{legacy ? <SocialHero /> : <SocialTunnel3D />}</Suspense>
      ) : s.hero?.ma ? (
        <Suspense fallback={<MetaHold />}><MetaHero hero={s.hero} /></Suspense>
      ) : s.hero?.app ? (
        <Suspense fallback={<MetaHold c={s.hero} />}><MobileHero hero={s.hero} /></Suspense>
      ) : s.hero?.gbp ? (
        <Suspense fallback={<MetaHold c={s.hero} />}><GbpHero hero={s.hero} /></Suspense>
      ) : s.hero?.tvc ? (
        <Suspense fallback={<MetaHold c={s.hero} />}><TvHero hero={s.hero} /></Suspense>
      ) : s.hero?.cine ? (
        <Suspense fallback={<MetaHold c={s.hero} />}><CinemaHero hero={s.hero} /></Suspense>
      ) : s.hero ? (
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
      {s.hero?.gallery && <Suspense fallback={<div id={s.hero.gallery.id} className="sp-hold" aria-hidden="true" />}><WebSections hero={s.hero} /></Suspense>}
      {s.hero?.sections && <Suspense fallback={<div className="sp-hold" aria-hidden="true" />}><SocialSections sections={s.hero.sections} /></Suspense>}
      {s.hero?.ma && <Suspense fallback={<div className="sp-hold" aria-hidden="true" />}><MetaSections ma={s.hero.ma} /></Suspense>}
      {s.hero?.gbp && <Suspense fallback={<div className="sp-hold" aria-hidden="true" />}><GbpSections gbp={s.hero.gbp} /></Suspense>}
      {s.hero?.tvc && <Suspense fallback={<div className="sp-hold" aria-hidden="true" />}><TvSections tv={s.hero.tvc} /></Suspense>}
      {s.hero?.cine && <Suspense fallback={<div className="sp-hold" aria-hidden="true" />}><CinemaSections cinema={s.hero.cine} /></Suspense>}
      {s.hero?.app && <Suspense fallback={<div className="sp-hold" aria-hidden="true" />}><MobileSections app={s.hero.app} /></Suspense>}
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
