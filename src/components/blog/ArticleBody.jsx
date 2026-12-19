import Rich from './Rich.jsx';
import Photo from './Photo.jsx';
import Diagram from './Diagrams.jsx';
import { Media } from './blog-art.jsx';
import { ARTICLE_MEDIA } from '../../data/articles/media.js';

// Renders an article's block list. Heading ids come from headingsOf() so the contents list and the body always agree.
export default function ArticleBody({ article, headings }) {
  const idOf = new Map(headings.map((h) => [h.block, h.id]));
  return article.body.map((b, i) => {
    switch (b.t) {
      case 'h2': return <h2 key={i} id={idOf.get(b)}><Rich text={b.text} /></h2>;
      case 'h3': return <h3 key={i} id={idOf.get(b)}><Rich text={b.text} /></h3>;
      case 'p': return <p key={i}><Rich text={b.text} /></p>;
      case 'tag': return <p key={i} className="bl-tag">{b.text}</p>;
      case 'ul': return <ul key={i}>{b.items.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>;
      case 'ol': return <ol key={i}>{b.items.map((t) => <li key={t}><Rich text={t} /></li>)}</ol>;
      case 'quote': return <figure key={i} className="bl-quote"><blockquote><p>{b.text}</p></blockquote>{b.cite && <figcaption>{b.cite}</figcaption>}</figure>;
      case 'note': return <aside key={i} className="bl-note"><Rich text={b.text} /></aside>;
      case 'take': return <aside key={i} className="bl-take" aria-label={b.title}><h3 className="bl-take-h">{b.title}</h3><ul>{b.items.map((t) => <li key={t}><Rich text={t} /></li>)}</ul></aside>;
      case 'table': return (
        <div key={i} className="bl-table" role="region" aria-label={b.caption} tabIndex={0}>
          <table><caption>{b.caption}</caption><thead><tr>{b.head.map((h, j) => <th key={j} scope="col">{h || <span className="sr-only">Measure</span>}</th>)}</tr></thead>
            <tbody>{b.rows.map((r) => <tr key={r[0]}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}><Rich text={c} /></td>))}</tr>)}</tbody></table>
        </div>
      );
      case 'fig': { const m = ARTICLE_MEDIA.inline[b.media]; return <figure key={i} className="bl-fig"><Media m={m} sizes="(min-width:1100px) 720px, 100vw" /><figcaption>{m.caption}</figcaption></figure>; }
      case 'pho': return <Photo key={i} slot={b.slot} sizes="(min-width:1100px) 720px, 100vw" className="bl-fig bl-fig-photo" caption />;
      case 'dia': return <Diagram key={i} id={b.id} />;
      case 'faq': return <div key={i} className="bl-faq">{b.items.map((f) => <details key={f.q}><summary>{f.q}</summary><p><Rich text={f.a} /></p></details>)}</div>;
      default: return null;
    }
  });
}
