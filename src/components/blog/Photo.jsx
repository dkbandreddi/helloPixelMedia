import { photo } from '../../data/articles/photos.js';

// One photograph from a slot (src/data/articles/photos.js). Real src, srcSet, width/height and alt always present in the prerendered HTML.
// A slot with no file yet shows a quiet panel that says so; it never fakes a picture. `priority` is for the one genuinely above-the-fold image only.
export default function Photo({ slot, sizes = '(min-width:1100px) 600px, 100vw', priority = false, className = '', caption = false }) {
  const p = photo(slot);
  const note = p.note ?? (p.status === 'client' || p.status === 'hpm' ? '' : 'Illustrative photograph');
  return (
    <figure className={`bl-ph ${p.pending ? 'is-pending' : ''} ${className}`} style={{ aspectRatio: p.ratio }} data-photo-status={p.status} data-photo-origin={p.origin || undefined} data-photo-permission={p.approval || undefined}>
      {p.pending ? (
        <div className="bl-ph-slot" role="img" aria-label={`Photograph to come: ${p.brief}`}><span>Photograph to come</span></div>
      ) : (
        <img src={p.src} srcSet={p.srcSet} sizes={sizes} width={p.w} height={p.h} alt={p.alt} decoding="async"
          style={p.pos ? { objectPosition: p.pos } : undefined} {...(priority ? { fetchPriority: 'high' } : { loading: 'lazy' })} />
      )}
      {(caption || note) && !p.pending && <figcaption>{note}</figcaption>}
    </figure>
  );
}
