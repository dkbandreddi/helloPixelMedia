// Nine individual services in card order. `image` files live in public/images/services/ (see docs for sources).
// google-business-profile and tv-commercials still use temporary placeholders until dedicated images arrive.
import { SEO_CONTENT } from './seo-content.js';
import { GOOGLE_ADS_CONTENT as G } from './google-ads-content.js';
import { ADS_VIEW as V } from './google-ads-view.js';
import { WEB_DEV_CONTENT as W } from './web-development-content.js';
const SLUGS = {
  seo: 'seo', 'google-ads': 'google-ads', 'web-development': 'web-development', 'app-development': 'mobile-app-development',
  'meta-ads': 'meta-advertising', 'graphic-design': 'graphic-design', 'google-business-profile': 'google-business-profile-management',
  videography: 'video-production', 'tv-commercials': 'tv-commercials-digital-ads',
};
// Compact labels for the horizontal service dock only; full titles stay the source everywhere else.
const DOCK_LABELS = {
  seo: 'SEO', 'google-ads': 'Google Ads', 'web-development': 'Web Development', 'app-development': 'Mobile Apps', 'meta-ads': 'Meta Ads',
  'graphic-design': 'Graphic Design', 'google-business-profile': 'Google Business', videography: 'Video Production', 'tv-commercials': 'TV & Digital Ads',
};
const NAV_TITLES = {
  seo: 'SEO', 'google-ads': 'Google Ads', 'web-development': 'Web Development', 'app-development': 'App Development', 'meta-ads': 'Meta Advertising',
  'graphic-design': 'Graphic Design', 'google-business-profile': 'Business Profile', videography: 'Video Production', 'tv-commercials': 'TV Commercials',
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
  // Web Development & Design: hero + scene only (Stage 1). Copy: web-development-content.js.
  'web-development': { eyebrow: W.hero.eyebrow, h1: W.hero.h1, paragraphs: W.hero.paragraphs, capabilities: W.hero.capabilities, ctas: W.hero.ctas, sceneAlt: W.scene.alt, scene: W.scene, meta: W.meta },
};
export const services = [
  { id: 'seo', category: 'Digital Marketing', title: 'Search Engine Optimization', blurb: 'Rank higher and earn relevant organic traffic.', text: 'Improve search visibility, attract relevant organic traffic and strengthen your online presence through targeted search optimization strategies.' },
  { id: 'google-ads', category: 'Digital Marketing', title: 'Google Ads', blurb: 'Targeted campaigns designed to generate leads.', text: 'Reach relevant audiences through targeted advertising campaigns designed to generate leads, increase conversions and provide actionable performance insights.' },
  { id: 'web-development', category: 'Digital Marketing', title: 'Web Development & Design', blurb: 'Responsive websites that reflect your brand.', text: 'Create visually compelling, responsive and user-friendly websites that reflect your brand identity and deliver exceptional digital experiences.' },
  { id: 'app-development', category: 'Digital Marketing', title: 'Mobile App Development', blurb: 'Apps built around how your customers use them.', text: 'Design and build mobile applications that give your customers a smooth, reliable and branded experience on the devices they use every day.' },
  { id: 'meta-ads', category: 'Social Media Marketing', title: 'Meta Advertising', blurb: 'Paid social that is creative and cost-efficient.', text: 'Reach the right audiences across Facebook and Instagram through creative, cost-efficient and results-oriented paid social media campaigns.' },
  { id: 'graphic-design', category: 'Graphic Designing', title: 'Graphic Designing', blurb: 'Creatives, logos, brochures and more.', text: 'Bring brands to life through customized social media creatives, advertising designs, logos, brochures and other visual communication materials.' },
  { id: 'google-business-profile', category: 'Digital Marketing', title: 'Google Business Profile Management', blurb: 'Be found and trusted in local search.', text: 'Set up, optimize and maintain your Google Business Profile so customers can find accurate information about your business in local search and on maps.' },
  { id: 'videography', category: 'Production House', title: 'Cinematic Video Production', blurb: 'Bring your brand to life through compelling visual storytelling.', text: 'Bring your brand to life through compelling visual storytelling, from concept and filming to polished, cinematic final edits.' },
  { id: 'tv-commercials', category: 'Production House', title: 'TV Commercials / Digital Ads', blurb: 'Story-driven commercials and digital ads.', text: 'Produce creative, story-driven commercials and digital advertisements designed to capture attention, build trust and enhance brand visibility.' },
].map((s, i) => ({
  ...s,
  image: `/images/services/${s.id}.webp`,
  // Phase 1 route data. Titles, descriptions, order and images above are the approved homepage content; everything below is derived from it or empty.
  no: i + 1,                                   // the card number shown on the homepage
  slug: SLUGS[s.id],                           // the one public URL segment: /services/<slug>
  dockLabel: DOCK_LABELS[s.id],                // label in the service dock under the header
  navTitle: NAV_TITLES[s.id],                  // short label for the service navigation
  tagline: s.blurb,                            // hero tagline: the approved one-line blurb, until a dedicated line is written
  imageAlt: `${s.title} at Hello Pixel Media`, // TEMPORARY generic alt text: replace with a description of each approved image
  seoTitle: HERO[s.id]?.meta?.title ?? `${s.title} | Hello Pixel Media`,
  metaDescription: HERO[s.id]?.meta?.description ?? `${s.blurb} Hello Pixel Media is a digital marketing agency in Mumbai and Bengaluru.`,
  canonicalPath: `/services/${SLUGS[s.id]}`,
  published: s.id === 'seo',                   // only finished pages are indexable and listed in the sitemap; the rest get noindex until their content is approved
  prerender: s.id === 'google-ads' || s.id === 'web-development',             // draft pages are prerendered (hero HTML in the build) but stay noindex and out of the sitemap until `published`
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
