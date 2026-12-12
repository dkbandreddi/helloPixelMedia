// Pieces shared by the loop cards and the expanded gallery card, so both read identically.
export const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';

export const Stars = ({ rating }) => (rating ? (
  <span className="rv-stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => <svg key={n} viewBox="0 0 24 24" aria-hidden="true" className={n <= rating ? 'on' : ''}><path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" /></svg>)}
  </span>
) : null);

// Avatar: reviewer initials only (a profile photo is used only if the review record legitimately carries `photo`)
export const Avatar = ({ review }) => (review.photo
  ? <img className="rv-avatar" src={review.photo} alt="" width="40" height="40" loading="lazy" decoding="async" />
  : <span className="rv-avatar" aria-hidden="true">{review.placeholder ? '?' : initials(review.name)}</span>);

export const Who = ({ review }) => (
  <div className="rv-who">
    <Avatar review={review} />
    <div className="rv-name"><b>{review.name}</b><span>{review.date ?? (review.placeholder ? 'Placeholder' : 'Google review')}</span></div>
  </div>
);
export const Arrow = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>;
