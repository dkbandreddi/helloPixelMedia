// /blog: Blogs. A compact introduction, accessible category filters (client state only, so no filter URLs and no duplicate indexable pages), then one full-width
// editorial section per article (01 to 04), each with its own composition. Sections come from the registry (src/data/articles.js + articles/listing.js), so a new
// article only needs a registry entry. With no published article the page is noindex and out of the sitemap.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { BLOG, articles, articlePath, categoryLabel, readingMinutes, visibleArticles, isPublished } from '../data/articles.js';
import { pageLd } from '../data/jsonld.js';
import { ARTICLE_MEDIA } from '../data/articles/media.js';
import Photo from '../components/blog/Photo.jsx';
import { Media } from '../components/blog/blog-art.jsx';
import { usePage } from '../lib/usePage.js';
import { useReveal } from '../lib/reveal.js';
import { useReducedMotion } from '../lib/useReducedMotion.js';
import '../styles/service-pages.css';
import '../components/blog/blog.css';
import '../components/blog/blog-editorial.css';

const List = ({ items, label }) => <ul className="bl-pill-list" aria-label={label}>{items.map((t) => <li key={t}>{t}</li>)}</ul>;
const sid = (a) => `story-${a.id}`;

// One story = one architectural container (own id, glass surface and composition). The short editorial headline is the heading; the full SEO title stays in the registry and on the article page.
function Story({ a, first }) {
  const L = a.listing, href = articlePath(a), ref = useRef(null), reduced = useReducedMotion();
  useReveal(ref, { reduced, steps: [
    { sel: '.bl-sec-glass', v: 'fade', at: 0, dur: 0.6 },
    { sel: '.bl-sec-media .bl-ph', v: 'mask', at: 0.12 },
    { sel: '.bl-ed-no', v: 'depth', at: 0.4 },
    { sel: '.bl-sec-text > :not(.bl-ed-no):not(.bl-ed-cta)', v: 'cinematic', at: 0.5 },
    { sel: '.bl-ed-cta', v: 'cinematic', at: 0.9 },
  ] }, []);
  const [lead, ...rest] = L.slots;
  const lSizes = L.layout === 'panorama' ? '(min-width:1240px) 1240px, 100vw' : '(min-width:1100px) 640px, 100vw';
  const mag = L.layout === 'magazine';
  const text = (
    <div className="bl-sec-text">
      <p className="bl-ed-no"><span aria-hidden="true">{L.n}</span><span className="bl-ed-client">{L.client}{L.place && <> <i aria-hidden="true">/</i> {L.place}</>}</span></p>
      <h2 id={`${sid(a)}-h`} tabIndex={-1}>{a.creative}</h2>
      <p className="bl-ed-full">{a.title}</p>
      <p className="bl-ed-intro">{a.excerpt}</p>
      <List items={L.tags} label="Topics" />
      <p className="bl-meta"><span>{categoryLabel(a.category)}</span><span>{readingMinutes(a)} min read</span>{!isPublished(a) && <span className="bl-draft">Draft preview</span>}</p>
      <Link className="btn pri bl-ed-cta" to={href}>{L.cta}<span className="sr-only">: {a.title}</span></Link>
    </div>
  );
  return (
    <section ref={ref} id={sid(a)} className={`bl-sec bl-sec--${L.layout}`} aria-labelledby={`${sid(a)}-h`}>
      <span className="bl-sec-glass" aria-hidden="true" />
      {L.layout === 'panorama' && (
        <div className="bl-sec-in">
          <div className="bl-sec-media"><Photo slot={lead} sizes={lSizes} priority={first} className="bl-ed-lead" /></div>
          <div className="bl-sec-body">{text}
            <div className="bl-strip">{rest.map((s) => <Photo key={s} slot={s} sizes="(min-width:1100px) 300px, 33vw" />)}</div>
          </div>
        </div>
      )}
      {L.layout === 'lead-left' && (
        <div className="bl-sec-in">
          <div className="bl-sec-media">
            <Photo slot={lead} sizes={lSizes} priority={first} className="bl-ed-lead" />
            {rest.map((s, k) => <Photo key={s} slot={s} sizes="(min-width:1100px) 300px, 50vw" className={`bl-ed-s${k + 1}`} />)}
          </div>
          {text}
        </div>
      )}
      {L.layout === 'lead-right' && (
        <div className="bl-sec-in">
          {text}
          <div className="bl-sec-media">
            <Photo slot={lead} sizes={lSizes} priority={first} className="bl-ed-lead" />
            {rest.map((s, k) => <Photo key={s} slot={s} sizes="(min-width:1100px) 300px, 50vw" className={`bl-ed-s${k + 1}`} />)}
          </div>
        </div>
      )}
      {mag && (
        <div className="bl-sec-in">
          <p className="bl-mast"><span>{categoryLabel(a.category)}</span><i aria-hidden="true" /><span>{readingMinutes(a)} min read</span></p>
          <div className="bl-sec-media"><Photo slot={lead} sizes={lSizes} priority={first} className="bl-ed-lead" /></div>
          {text}
          <div className="bl-two bl-sec-lists">
            <div><h3>Six advantages</h3><ol>{L.pros.map((t) => <li key={t}>{t}</li>)}</ol></div>
            <div><h3>Six challenges</h3><ol>{L.cons.map((t) => <li key={t}>{t}</li>)}</ol></div>
          </div>
        </div>
      )}
    </section>
  );
}

// smooth in-page jump (instant with reduced motion); focus lands on the story's heading so keyboard and screen-reader users arrive at the right place
function jump(e, id, reduced) {
  e.preventDefault();
  const el = document.getElementById(id); if (!el) return;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  document.getElementById(`${id}-h`)?.focus({ preventScroll: true });
}

const LD = pageLd('CollectionPage', BLOG.seoTitle, BLOG.metaDescription, BLOG.path, 'Blogs');

export default function Blog() {
  const [cat, setCat] = useState('all');
  usePage({ title: BLOG.seoTitle, description: BLOG.metaDescription, path: BLOG.path, noindex: !articles.some(isPublished), jsonLd: LD });
  useEffect(() => { document.documentElement.dataset.bg = 'calm'; return () => { delete document.documentElement.dataset.bg; }; }, []); // calmer shards on blog routes only (aero.css)
  const reduced = useReducedMotion();
  const list = visibleArticles().filter((a) => cat === 'all' || a.category === cat);
  return (
    <main className="sv-page bl-page bl-list" id="main">
      <div className="bl-wrap">
        <header className="bl-intro bl-intro--compact">
          <p className="bl-eyebrow">{BLOG.title}</p>
          <h1>{BLOG.headline}</h1>
          <p className="bl-lead">{BLOG.intro}</p>
        </header>
        <div className="bl-bar">
          <nav className="bl-jump" aria-label="Jump to a story">
            <ol>{list.filter((a) => a.listing).map((a) => <li key={a.id}><a href={`#${sid(a)}`} onClick={(e) => jump(e, sid(a), reduced)}><span aria-hidden="true">{a.listing.n}</span> {a.listing.client}</a></li>)}</ol>
          </nav>
          <div className="bl-filter" role="group" aria-label="Filter stories by category">
            {BLOG.categories.map((c) => <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</button>)}
          </div>
          <p className="sr-only" role="status" aria-live="polite">Showing {list.length} {list.length === 1 ? 'story' : 'stories'}{cat !== 'all' && ` in ${BLOG.categories.find((c) => c.id === cat).label}`}</p>
        </div>

        {list.map((a, i) => (a.listing ? <Story key={a.id} a={a} first={i === 0} /> : (
          <section key={a.id} className="bl-ed bl-ed--lead-left"><div className="bl-ed-media"><Media m={ARTICLE_MEDIA.featured[a.media]} sizes="640px" /></div>
            <div className="bl-ed-text"><h2><Link to={articlePath(a)}>{a.title}</Link></h2><p className="bl-ed-intro">{a.excerpt}</p><Link className="btn pri bl-ed-cta" to={articlePath(a)}>Read the story</Link></div></section>
        )))}
        {list.length === 0 && <p className="bl-empty">No stories in this category yet.</p>}

        <aside className="bl-cta" aria-labelledby="bl-cta-h">
          <h2 id="bl-cta-h">{BLOG.cta.title}</h2>
          <p>{BLOG.cta.text}</p>
          <Link className="btn pri" to="/#contact">Start a conversation</Link>
        </aside>
      </div>
    </main>
  );
}
