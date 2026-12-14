// Service navigation. One <nav>, one list of real links, two presentations driven by CSS only:
// from 768px up it is the Services Dock, a sticky glass bar under the header (it scrolls sideways when the nine items do not fit);
// below that it is a compact disclosure ("Explore Services / current / chevron") that expands in place. The active item comes from the route (NavLink -> aria-current="page"), never from local state.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { services } from '../../data/services.js';

const pad = (n) => String(n).padStart(2, '0');

export default function ServiceNav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const btn = useRef(null), rail = useRef(null);
  const listId = useId();
  const current = services.find((s) => s.canonicalPath === pathname);

  useEffect(() => setOpen(false), [pathname]); // a selection (or any route change) closes the disclosure; the dock ignores `open`
  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open]);

  // Dock overflow: keep the current service in view and mark which edges have more items (data attributes, no React state while scrolling).
  useLayoutEffect(() => {
    const el = rail.current; if (!el) return undefined;
    const edges = () => { el.dataset.l = el.scrollLeft > 2 ? '1' : '0'; el.dataset.r = el.scrollLeft + el.clientWidth < el.scrollWidth - 2 ? '1' : '0'; };
    const a = el.querySelector('[aria-current=page]');
    if (a && el.scrollWidth > el.clientWidth) el.scrollLeft = a.offsetLeft - (el.clientWidth - a.offsetWidth) / 2;
    edges();
    const ro = new ResizeObserver(edges); ro.observe(el);
    el.addEventListener('scroll', edges, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener('scroll', edges); };
  }, [pathname]);

  return (
    <nav className={`sv-nav sv-dock lg lg--sv${open ? ' is-open' : ''}`} aria-label="Services">
      <button ref={btn} className="sv-nav-toggle" type="button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((o) => !o)}>
        <span className="sv-nav-toggle-l">Explore Services</span>
        <span className="sv-nav-toggle-c">{current ? `${pad(current.no)} · ${current.title}` : 'All services'}</span>
        <svg className="sv-chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="sv-nav-panel" id={listId}>
        <div className="sv-nav-in">
          <div className="sv-dock-rail" ref={rail}>
            <ul>
              {services.map((s) => (
                <li key={s.id}>
                  <NavLink className="sv-nav-link" to={s.canonicalPath} title={s.title}>
                    <span className="sv-no" aria-hidden="true">{pad(s.no)}</span>
                    <span className="sv-nav-t sv-nav-full">{s.title}</span><span className="sv-nav-t sv-nav-short">{s.dockLabel}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
          <Link className="sv-nav-all" to="/services" aria-current={pathname === '/services' ? 'page' : undefined}><span className="sv-all-l">View all services</span><span className="sv-all-s">All services</span><span aria-hidden="true"> →</span></Link>
        </div>
      </div>
    </nav>
  );
}
