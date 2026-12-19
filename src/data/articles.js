// The one article registry. Add an article by adding a file in ./articles/ and one line below; the listing, routes, related lists, previous/next, sitemap and prerender all read this.
// Publication: every article is a draft (status 'draft', no dates), so every blog route is noindex and out of the sitemap. To publish one: set status 'published' and publishedAt
// (an ISO date the business approves); to hide drafts from the listing once the listing itself is live, set BLOG.listDrafts to false.
import osj from './articles/osj.js';
import steel from './articles/steel-group.js';
import futureKart from './articles/future-kart.js';
import smm from './articles/smm-2027.js';
import { LISTING } from './articles/listing.js';
import { LIST_DRAFTS } from './articles/config.js';

export const BLOG = {
  path: '/blog',
  title: 'Blogs',
  headline: 'Stories Behind the Strategy',
  eyebrow: 'Hello Pixel Media',
  seoTitle: 'Blogs: Case Studies & Marketing Insights | Hello Pixel Media',
  metaDescription: 'Real projects, creative perspectives and meaningful insights: how Hello Pixel Media brings brands to life, and the ideas shaping the future of digital marketing.',
  intro: 'Real projects. Creative perspectives. Meaningful insights. Discover how we bring brands to life and explore the ideas shaping the future of digital marketing.',
  statement: 'Ideas. Experiences. Stories That Inspire Growth.',
  featured: 'smm-2027',          // the one configurable featured article (an id below)
  listDrafts: LIST_DRAFTS,              // true while the blog is in review: the (noindex) listing shows draft articles; false lists published articles only
  categories: [{ id: 'all', label: 'All Stories' }, { id: 'case-study', label: 'Case Studies' }, { id: 'insights', label: 'Marketing Insights' }],
  cta: { title: 'Every Brand Has a Story Worth Telling.', text: 'Let us help you communicate your brand through creative storytelling, strategic marketing and professional digital experiences.' },
};

const base = { publishedAt: null, modifiedAt: null, author: 'Hello Pixel Media' }; // no invented authors or dates
// listing order is the editorial order 01 to 04; `listing` says how /blog presents each article
export const articles = [osj, steel, futureKart, smm].map((a) => ({ ...base, ...a, status: LISTING[a.id]?.status ?? 'draft', listing: LISTING[a.id] ?? null }));

const strip = (s) => s.replace(/\*\*|\[([^\]]+)\]\([^)]+\)/g, '$1');
export const articleText = (a) => a.body.flatMap((b) => [b.text, b.title, b.cite, b.caption, ...(b.items || []).flatMap((i) => (typeof i === 'string' ? [i] : [i.q, i.a])), ...(b.head || []), ...(b.rows || []).flat()]).filter(Boolean).map(strip).join(' ');
export const wordCount = (a) => articleText(a).split(/\s+/).filter(Boolean).length;
export const readingMinutes = (a) => Math.max(1, Math.round(wordCount(a) / 220));

export const isPublished = (a) => a.status === 'published';
export const articlePath = (a) => `${BLOG.path}/${a.slug}`;
export const articleBySlug = (slug) => articles.find((a) => a.slug === slug);
export const visibleArticles = () => articles.filter((a) => isPublished(a) || BLOG.listDrafts);
export const categoryLabel = (id) => BLOG.categories.find((c) => c.id === id)?.label.replace(/^All /, '') ?? id;
// related: same category first, then shared services; never itself, never a hidden draft
export const relatedArticles = (a, n = 3) => visibleArticles().filter((x) => x.id !== a.id)
  .map((x) => ({ x, s: (x.category === a.category ? 10 : 0) + x.services.filter((s) => a.services.includes(s)).length }))
  .sort((p, q) => q.s - p.s).slice(0, n).map((r) => r.x);
export const adjacentArticles = (a) => { const v = visibleArticles(), i = v.findIndex((x) => x.id === a.id); return { prev: v[i - 1] ?? null, next: v[i + 1] ?? null }; };
export const headingsOf = (a) => { // [{ id, text, level }] with stable, unique ids, used by both the body and the contents list
  const seen = new Set();
  return a.body.filter((b) => b.t === 'h2' || b.t === 'h3').map((b) => {
    let id = strip(b.text).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'section';
    while (seen.has(id)) id += '-2'; seen.add(id);
    return { id, text: strip(b.text), level: b.t === 'h2' ? 2 : 3, block: b };
  });
};
