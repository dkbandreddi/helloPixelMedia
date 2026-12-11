import SectionHeader from './SectionHeader.jsx';
import { reviews, googleProfile } from '../data/reviews.js';

export default function ReviewsSection() {
  const [featured, ...rest] = reviews;
  const card = (r, i, big) => (
    <figure className={`review${big ? ' review-featured' : ''}`} key={i}>
      {r.placeholder && <span className="chip">Development placeholder &middot; not a real review</span>}
      <blockquote><p>{r.text}</p></blockquote>
      <figcaption>
        <b>{r.name}</b>
        <span>{r.rating ? `${r.rating} / 5` : 'Rating pending'}{r.date ? ` · ${r.date}` : ''} &middot; Google</span>
      </figcaption>
    </figure>
  );
  return (
    <section className="sec reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="wrap">
        <SectionHeader id="reviews-title" label="Google reviews" title="Good work. Genuine words." />
        <div className="reviews-grid">
          {card(featured, 'f', true)}
          <div className="reviews-side">{rest.map((r, i) => card(r, i, false))}</div>
        </div>
        <div className="ctas">
          {googleProfile.url && <a className="btn ghost" href={googleProfile.url} target="_blank" rel="noreferrer">Read More Reviews</a>}
          {googleProfile.reviewUrl && <a className="btn ghost" href={googleProfile.reviewUrl} target="_blank" rel="noreferrer">Leave a Review</a>}
        </div>
      </div>
    </section>
  );
}
