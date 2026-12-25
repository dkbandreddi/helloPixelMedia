// Nine individual services in the official order (see below). `image` files live in public/images/services/ (see docs for sources).
// google-business-profile and tv-commercials still use temporary placeholders until dedicated images arrive.
import { SEO_CONTENT } from './seo-content.js';
import { GOOGLE_ADS_CONTENT as G } from './google-ads-content.js';
import { ADS_VIEW as V } from './google-ads-view.js';
import { WEB_DEV_CONTENT as W } from './web-development-content.js';
import { SOCIAL_CONTENT as SM } from './social-media-content.js';
import { SOCIAL_SECTIONS as SS } from './social-media-sections.js';
import { META_ADS_CONTENT as MA } from './meta-ads-content.js';
import { MOBILE_APP_CONTENT as AP } from './mobile-app-content.js';
import { GBP_CONTENT as GB } from './gbp-content.js';
import { CINEMA_CONTENT as CN } from './cinema-content.js';
import { TV_ADS_CONTENT as TV } from './tv-ads-content.js';
const SLUGS = {
  seo: 'seo', 'google-ads': 'google-ads', 'web-development': 'web-development', 'app-development': 'mobile-app-development',
  'meta-ads': 'meta-ads', 'social-media-marketing': 'social-media-marketing', 'google-business-profile': 'google-business-profile-management',
  videography: 'video-production', 'tv-commercials': 'tv-commercials-digital-ads',
};
// Compact labels for the horizontal service dock only; full titles stay the source everywhere else.
const DOCK_LABELS = {
  seo: 'SEO', 'google-ads': 'Google Ads', 'web-development': 'Web Development', 'app-development': 'Mobile Apps', 'meta-ads': 'Meta Ads',
  'social-media-marketing': 'Social Media Marketing', 'google-business-profile': 'Google Business', videography: 'Video Production', 'tv-commercials': 'TV & Digital Ads',
};
const NAV_TITLES = {
  seo: 'SEO', 'google-ads': 'Google Ads', 'web-development': 'Web Development', 'app-development': 'App Development', 'meta-ads': 'Meta Advertising',
  'social-media-marketing': 'Social Media Marketing', 'google-business-profile': 'Business Profile', videography: 'Video Production', 'tv-commercials': 'TV Commercials',
};
// Services with a dedicated page build: the hero block is composed here from that service's content module (SEO: src/data/seo-content.js, the client's
// document). Components read these keys; animation files never hold copy. Deferred content (`deferred`) is carried but no component renders it.
const C = SEO_CONTENT;
const HERO = {
  seo: {
    eyebrow: C.hero.eyebrow,
    tagline: C.hero.headline,
    paragraphs: C.hero.paragraphs,
    ctas: C.hero.ctas,
    sceneAlt: C.scene.alt,
    scene: C.scene,
    meta: C.meta,
    reactor: C.services,
    growth: C.benefits,
    journey: C.process,
    why: C.why,
    faq: C.faq,
    related: C.related,
    contact: C.contact,
    deferred: C.deferred,
  },
  // Google Ads: hero + scene, then the five sections below it (solutions, advantage, pipeline, faq, activation). Copy: google-ads-content.js; grouping and labels: google-ads-view.js.
  'google-ads': { eyebrow: G.hero.eyebrow, h1: G.hero.h1, paragraphs: G.hero.paragraphs, capabilities: G.hero.capabilities, ctas: G.hero.ctas, solutions: { ...G.solutions, extra: G.hero.extra },
    advantage: { ...G.advantage, ...V.advantage, agencyIntro: G.solutions.intro.paragraphs.slice(3) }, pipeline: { ...G.process, ...V.pipeline },
    faq: { ...V.faq, items: G.faq, comparison: G.comparison }, activation: { ...G.activation, ...V.activation },
    sceneAlt: G.scene.alt, scene: G.scene, meta: G.meta },
  // Web Development & Design: hero + scene + the four sections below it (gallery, blueprint, faq, creation). Copy: web-development-content.js.
  'web-development': { eyebrow: W.hero.eyebrow, h1: W.hero.h1, paragraphs: W.hero.paragraphs, capabilities: W.hero.capabilities, ctas: W.hero.ctas, extra: W.hero.extra, gallery: W.gallery, blueprint: W.blueprint, faq: W.faq, creation: W.creation, sceneAlt: W.scene.alt, scene: W.scene, meta: W.meta },
  // Social Media Marketing: a full-width cinematic scroll hero (Stage 1 only). `social` marks it; the component reads copy from social-media-content.js.
  'social-media-marketing': { eyebrow: SM.hero.eyebrow, h1: SM.hero.h1, paragraphs: SM.hero.paragraphs, ctas: SM.hero.ctas, social: true, sections: SS, sceneAlt: SM.scene.alt, meta: SS.meta },
  // Meta Ads Management: a CSS3D/SVG precision-core hero (MetaHero) plus seven sections in one lazy chunk (MetaSections). Copy: meta-ads-content.js. `ma` marks it.
  'meta-ads': { eyebrow: MA.hero.eyebrow, h1: MA.hero.h1, paragraphs: MA.hero.paragraphs, ctas: MA.hero.ctas, ma: MA, sceneAlt: MA.meta.alts.hero, meta: MA.meta },
  // Mobile App Development: a CSS3D exploded-phone hero (MobileHero) plus sections 2-5 (MobileSections). Original copy: mobile-app-content.js. `app` marks it.
  // Cinematic Video Production (service id `videography`, slug video-production): an SVG cinema-camera hero (CinemaHero) plus sections 2-5 (CinemaSections). Copy: cinema-content.js. `cine` marks it.
  videography: { eyebrow: CN.hero.eyebrow, h1: CN.hero.h1, paragraphs: CN.hero.paragraphs, ctas: CN.hero.ctas, cine: CN, sceneAlt: CN.meta.alts.hero, meta: CN.meta },
  // TV Commercials & Digital Ads (service id `tv-commercials`, slug tv-commercials-digital-ads): a six-screen CSS 3D hero (TvHero) plus sections 2-5 (TvSections). Copy: tv-ads-content.js. `tvc` marks it.
  'tv-commercials': { eyebrow: TV.hero.eyebrow, h1: TV.hero.h1, paragraphs: TV.hero.paragraphs, ctas: TV.hero.ctas, tvc: TV, sceneAlt: TV.meta.alts.hero, meta: TV.meta },
  'google-business-profile': { eyebrow: GB.hero.eyebrow, h1: GB.hero.h1, paragraphs: GB.hero.paragraphs, ctas: GB.hero.ctas, gbp: GB, sceneAlt: GB.meta.alts.hero, meta: GB.meta },
  'app-development': { eyebrow: AP.hero.eyebrow, h1: AP.hero.h1, paragraphs: AP.hero.paragraphs, ctas: AP.hero.ctas, app: AP, sceneAlt: AP.meta.alts.hero, meta: AP.meta },
};
// OFFICIAL SERVICE ORDER (client, 2026-12-19): this array is the single source for every list, menu, dock, card number (`no`) and prev/next; reorder only here.
// descriptive alt text for the supplied illustrative service visuals (AI-style illustrations, not photographs of HPM work or clients)
const ALT = {
  'social-media-marketing': 'Illustration: a smartphone on a glowing platform showing a social video, surrounded by floating content panels, engagement icons, analytics and content-creation equipment',
  'meta-ads': 'Illustration: a smartphone showing a fictional advertisement, surrounded by audience-targeting rings and campaign panels',
  'google-ads': 'Illustration: a search bar above a sponsored result, with keyword and channel panels feeding a funnel',
  'google-business-profile': 'Illustration: a premium storefront beside a smartphone showing a map pin and star reviews, with location markers and business analytics panels',
  'tv-commercials': 'Illustration: a cinema camera and studio lights facing a large screen showing a luxury perfume commercial, with editing and advertising screens',
};
const RESP = new Set(['social-media-marketing', 'google-business-profile', 'tv-commercials', 'meta-ads', 'google-ads']);
export const services = [
  { id: 'social-media-marketing', category: 'Social Media Marketing', title: 'Social Media Marketing', blurb: 'Strategy, content and community for your brand.', text: 'Build your brand on social media through strategy, content planning and creation, short-form video, community management and clear performance reporting.' },
  { id: 'web-development', category: 'Digital Marketing', title: 'Web Development & Design', blurb: 'Responsive websites that reflect your brand.', text: 'Create visually compelling, responsive and user-friendly websites that reflect your brand identity and deliver exceptional digital experiences.' },
  { id: 'videography', category: 'Production House', title: 'Cinematic Video Production', blurb: 'Bring your brand to life through compelling visual storytelling.', text: 'Bring your brand to life through compelling visual storytelling, from concept and filming to polished, cinematic final edits.' },
  { id: 'seo', category: 'Digital Marketing', title: 'Search Engine Optimization', blurb: 'Rank higher and earn relevant organic traffic.', text: 'Improve search visibility, attract relevant organic traffic and strengthen your online presence through targeted search optimization strategies.' },
  { id: 'google-ads', category: 'Digital Marketing', title: 'Google Ads', blurb: 'Targeted campaigns designed to generate leads.', text: 'Reach relevant audiences through targeted advertising campaigns designed to generate leads, increase conversions and provide actionable performance insights.' },
  { id: 'meta-ads', category: 'Social Media Marketing', title: 'Meta Advertising', blurb: 'Paid social that is creative and cost-efficient.', text: 'Reach the right audiences across Facebook and Instagram through creative, cost-efficient and results-oriented paid social media campaigns.' },
  { id: 'google-business-profile', category: 'Digital Marketing', title: 'Google Business Profile Management', blurb: 'Be found and trusted in local search.', text: 'Set up, optimize and maintain your Google Business Profile so customers can find accurate information about your business in local search and on maps.' },
  { id: 'app-development', category: 'Digital Marketing', title: 'Mobile App Development', blurb: 'Apps built around how your customers use them.', text: 'Design and build mobile applications that give your customers a smooth, reliable and branded experience on the devices they use every day.' },
  { id: 'tv-commercials', category: 'Production House', title: 'TV Commercials / Digital Ads', blurb: 'Story-driven commercials and digital ads.', text: 'Produce creative, story-driven commercials and digital advertisements designed to capture attention, build trust and enhance brand visibility.' },
].map((s, i) => ({
  ...s,
  // these services have 16:9 art with responsive variants (-480/-768/-1280; `image` = the 768 one, used by the large preview and its preload); the rest are single files
  image: RESP.has(s.id) ? `/images/services/${s.id}-768.webp` : `/images/services/${s.id}.webp`,
  imageSet: RESP.has(s.id) ? [480, 768, 1280].map((w) => `/images/services/${s.id}-${w}.webp ${w}w`).join(', ') : undefined,
  // Phase 1 route data. Titles, descriptions, order and images above are the approved homepage content; everything below is derived from it or empty.
  no: i + 1,                                   // the card number shown on the homepage
  slug: SLUGS[s.id],                           // the one public URL segment: /services/<slug>
  dockLabel: DOCK_LABELS[s.id],                // label in the service dock under the header
  navTitle: NAV_TITLES[s.id],                  // short label for the service navigation
  tagline: s.blurb,                            // hero tagline: the approved one-line blurb, until a dedicated line is written
  imageAlt: ALT[s.id] ?? `${s.title} at Hello Pixel Media`, // TEMPORARY generic alt text: replace with a description of each approved image
  seoTitle: HERO[s.id]?.meta?.title ?? `${s.title} | Hello Pixel Media`,
  metaDescription: HERO[s.id]?.meta?.description ?? `${s.blurb} Hello Pixel Media is a digital marketing agency in Mumbai and Bengaluru.`,
  canonicalPath: `/services/${SLUGS[s.id]}`,
  published: true,                             // owner approved all nine pages (2026-12-24); set false to return one to noindex and out of the sitemap
  prerender: s.id === 'google-ads' || s.id === 'web-development' || s.id === 'social-media-marketing' || s.id === 'meta-ads' || s.id === 'app-development' || s.id === 'google-business-profile' || s.id === 'videography' || s.id === 'tv-commercials', // draft pages are prerendered (hero HTML in the build) but stay noindex and out of the sitemap until `published`
  animation: s.id,                             // id of the optional animation module: src/service-animations/<id>.jsx (none exist yet)
  // Content the client has not supplied. Left empty on purpose (no invented deliverables, results, process or questions); Phase 2 fills them in.
  hero: HERO[s.id] ?? null,                    // optional dedicated hero block (see HERO above)
  deliverables: [], benefits: [], process: [], faq: [],
}));

export const servicePath = (s) => s.canonicalPath;
export const serviceBySlug = (slug) => services.find((s) => s.slug === slug);
// Related services: the others in the same category first, then the next ones in card order; three at most.
export const relatedServices = (s) => {
  const rest = services.filter((x) => x.id !== s.id);
  return [...rest.filter((x) => x.category === s.category), ...rest.filter((x) => x.category !== s.category)].slice(0, 3);
};
