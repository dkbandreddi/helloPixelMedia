import SectionHeader from './SectionHeader.jsx';
import { posts } from '../data/posts.js';

function Meta({ p }) {
  return <p className="post-meta">{p.category}{p.date ? ` · ${p.date}` : ''}{p.readTime ? ` · ${p.readTime}` : ''}</p>;
}

export default function BlogSection() {
  const [lead, ...rest] = posts;
  return (
    <section className="sec blogs" id="blogs" aria-labelledby="blogs-title">
      <div className="wrap">
        <SectionHeader id="blogs-title" label="Blogs & insights" title="Ideas worth sharing.">
          Explore perspectives on digital marketing, creative strategy, technology, branding and the evolving digital landscape.
        </SectionHeader>
        <div className="blog-grid">
          <article className="post post-lead">
            <div className="post-cover" aria-hidden="true"><span>Cover image</span></div>
            <Meta p={lead} />
            <h3>{lead.title}</h3>
            <p>{lead.excerpt}</p>
            <span className="chip">Coming soon</span>
          </article>
          <div className="post-list">
            {rest.map(p => (
              <article className="post" key={p.title}>
                <Meta p={p} />
                <h3>{p.title}</h3>
                <span className="chip">Coming soon</span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
