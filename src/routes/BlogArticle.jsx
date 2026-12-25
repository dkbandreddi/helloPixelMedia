// /blog/:slug: the one reusable article template. Unknown slugs render the site's normal not-found page. A draft is noindex, with no canonical and no sitemap entry.
import { useEffect, useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { BLOG, adjacentArticles, articleBySlug, articlePath, categoryLabel, headingsOf, isPublished, readingMinutes, relatedArticles } from '../data/articles.js';
import { ARTICLE_MEDIA } from '../data/articles/media.js';
import { articleLd } from '../data/jsonld.js';
import { serviceBySlug } from '../data/services.js';
import { Media } from '../components/blog/blog-art.jsx';
import Photo from '../components/blog/Photo.jsx';
import { photo } from '../data/articles/photos.js';
import ArticleBody from '../components/blog/ArticleBody.jsx';
import Toc from '../components/blog/Toc.jsx';
import ReadingProgress from '../components/blog/ReadingProgress.jsx';
import ShareBar from '../components/blog/ShareBar.jsx';
import Rich from '../components/blog/Rich.jsx';
import NotFound from './NotFound.jsx';
import { usePage } from '../lib/usePage.js';
import '../styles/service-pages.css';
import '../components/blog/blog.css';
import '../components/blog/blog-editorial.css';

const fmt = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default function BlogArticle() {
  const { slug } = useParams();
  const a = articleBySlug(slug);
  return a ? <Article key={a.id} a={a} /> : <NotFound />; // keyed: moving to a related story resets the contents list and share state
}

function Article({ a }) {
  const body = useRef(null);
  useEffect(() => { document.documentElement.dataset.bg = 'calm'; return () => { delete document.documentElement.dataset.bg; }; }, []); // calmer shards on blog routes only (aero.css)
  const path = articlePath(a), m = ARTICLE_MEDIA.featured[a.media], hero = a.listing?.slots[0], headings = useMemo(() => headingsOf(a), [a]);
  const ld = useMemo(() => articleLd(a, path, categoryLabel(a.category), hero && !photo(hero).pending ? photo(hero).src : m.type === 'photo' ? m.src : null), [a, path, m, hero]);
  usePage({ title: a.seoTitle, description: a.metaDescription, path, noindex: !isPublished(a), jsonLd: ld, ogType: 'article' });
  const { prev, next } = adjacentArticles(a), related = relatedArticles(a, 3);
  const services = a.services.map(serviceBySlug).filter(Boolean);
  return (
    <main className="sv-page bl-page bl-article-page" id="main">
      <ReadingProgress target={body} />
      <div className="bl-wrap">
        <nav className="sv-crumbs" aria-label="Breadcrumb">
          <ol><li><Link to="/">Home</Link></li><li><Link to={BLOG.path}>Blogs</Link></li><li><span aria-current="page">{a.creative}</span></li></ol>
        </nav>
        <article className="bl-article" aria-labelledby="bl-h1">
          <header className="bl-head">
            <p className="bl-eyebrow">{categoryLabel(a.category)}<span className="bl-eyebrow-sep" aria-hidden="true" />{a.creative}</p>
            <h1 id="bl-h1">{a.title}</h1>
            <p className="bl-sub">{a.subtitle}</p>
            <p className="bl-meta">
              <span>By {a.author}</span>
              {!isPublished(a) && <span className="bl-draft">Draft preview, not yet published</span>}
              {a.publishedAt && <time dateTime={a.publishedAt}>{fmt(a.publishedAt)}</time>}
              {a.modifiedAt && <span>Updated <time dateTime={a.modifiedAt}>{fmt(a.modifiedAt)}</time></span>}
              <span>{readingMinutes(a)} min read</span>
            </p>
            <ShareBar article={a} />
          </header>
          {hero && !photo(hero).pending
            ? <Photo slot={hero} sizes="(min-width:1100px) 1120px, 100vw" priority className="bl-hero-img bl-hero-photo" caption />
            : <figure className="bl-hero-img"><Media m={m} sizes="(min-width:1100px) 1120px, 100vw" eager /><figcaption>{m.caption}</figcaption></figure>}
          <div className="bl-layout">
            <aside className="bl-aside"><Toc headings={headings} /></aside>
            <div className="bl-main">
              <div className="bl-prose" ref={body}><ArticleBody article={a} headings={headings} /></div>
              {a.sources.length > 0 && (
                <section className="bl-sources" aria-labelledby="bl-src-h">
                  <h2 id="bl-src-h">Sources and further reading</h2>
                  <ul>{a.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}<span className="sr-only"> (opens in a new tab)</span></a><span>{s.note}</span></li>)}</ul>
                </section>
              )}
              <section className="bl-services" aria-labelledby="bl-svc-h">
                <h2 id="bl-svc-h">Related services</h2>
                <ul>{services.map((s) => <li key={s.slug}><Link to={s.canonicalPath}>{s.title}</Link></li>)}</ul>
              </section>
            </div>
          </div>
        </article>

        <aside className="bl-cta" aria-labelledby="bl-cta-h">
          <h2 id="bl-cta-h">{a.cta.title}</h2>
          <p><Rich text={a.cta.text} /></p>
          <Link className="btn pri" to="/#contact">Start a conversation</Link>
        </aside>

        {related.length > 0 && (
          <section className="bl-related" aria-labelledby="bl-rel-h">
            <h2 id="bl-rel-h">Related stories</h2>
            <ul>{related.map((r) => <li key={r.id}>{r.listing && !photo(r.listing.slots[0]).pending && <Link to={articlePath(r)} tabIndex={-1} aria-hidden="true" className="bl-rel-img"><Photo slot={r.listing.slots[0]} sizes="(min-width:900px) 380px, 100vw" /></Link>}<span>{categoryLabel(r.category)}</span><Link to={articlePath(r)}>{r.title}</Link></li>)}</ul>
          </section>
        )}
        <nav className="bl-pn" aria-label="More articles">
          {prev ? <Link rel="prev" to={articlePath(prev)}><span>Previous story</span>{prev.title}</Link> : <i />}
          {next ? <Link rel="next" to={articlePath(next)}><span>Next story</span>{next.title}</Link> : <i />}
        </nav>
      </div>
    </main>
  );
}
