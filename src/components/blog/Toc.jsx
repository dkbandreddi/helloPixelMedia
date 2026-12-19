import { useEffect, useState } from 'react';

// Contents list for one article (h2 headings). Desktop: a sticky list that marks the section being read (aria-current="location", one IntersectionObserver, no scroll loop).
// Mobile: the same list behind a disclosure button. Links are plain in-page anchors, so they work without script too.
export default function Toc({ headings }) {
  const items = headings.filter((h) => h.level === 2);
  const [active, setActive] = useState(null), [open, setOpen] = useState(false);
  useEffect(() => {
    const els = items.map((h) => document.getElementById(h.id)).filter(Boolean);
    if (!els.length || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }); }, { rootMargin: '-12% 0px -78% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [headings]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <nav className={`bl-toc${open ? ' is-open' : ''}`} aria-label="Table of contents">
      <button type="button" className="bl-toc-btn" aria-expanded={open} aria-controls="bl-toc-list" onClick={() => setOpen((v) => !v)}>
        <span>In this article</span><i aria-hidden="true" />
      </button>
      <p className="bl-toc-h" aria-hidden="true">In this article</p>
      <ol id="bl-toc-list">
        {items.map((h) => <li key={h.id}><a href={`#${h.id}`} aria-current={active === h.id ? 'location' : undefined} onClick={() => setOpen(false)}>{h.text}</a></li>)}
      </ol>
    </nav>
  );
}
