// Header "Services" item: the existing primary link (passed in as children, unchanged) plus a separate disclosure button and the mega menu.
// Desktop with a fine pointer: hover opens it (intent delays); everywhere else the chevron button does. Same markup on the mobile menu, where
// the panel expands in place. The list comes from data/services.js; the current service comes from the route (NavLink -> aria-current="page").
// Closed = visibility:hidden, so closed links are never focusable. No overlay, no portal, no renderer: just this subtree.
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { services } from '../data/services.js';

const HOVER = '(min-width:1000px) and (hover:hover) and (pointer:fine)';
const pad = (n) => String(n).padStart(2, '0');

export default function ServicesMenu({ children, menuOpen }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const li = useRef(null), btn = useRef(null), timer = useRef(0), hovering = useRef(false);
  const later = (v, ms) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(v), ms); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { clearTimeout(timer.current); setOpen(false); }, [pathname, menuOpen]);

  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => {
      if (e.key !== 'Escape') return;
      clearTimeout(timer.current); setOpen(false);
      if (li.current?.contains(document.activeElement)) btn.current?.focus(); // focus was inside: put it back on the trigger
    };
    const outside = (e) => { if (!li.current?.contains(e.target)) { clearTimeout(timer.current); setOpen(false); } };
    addEventListener('keydown', esc); document.addEventListener('pointerdown', outside);
    return () => { removeEventListener('keydown', esc); document.removeEventListener('pointerdown', outside); };
  }, [open]);

  const mouse = (e) => e.pointerType !== 'touch' && matchMedia(HOVER).matches;
  const close = () => { clearTimeout(timer.current); setOpen(false); };

  return (
    <li className="has-menu" ref={li}
      onPointerEnter={(e) => { if (!mouse(e)) return; hovering.current = true; later(true, 120); }}
      onPointerLeave={(e) => {
        if (!mouse(e)) return;
        hovering.current = false;
        const a = document.activeElement;
        if (li.current?.contains(a) && a.matches(':focus-visible')) return; // keyboard focus inside keeps it open
        later(false, 200);
      }}
      onBlur={(e) => { if (open && !hovering.current && !li.current.contains(e.relatedTarget)) later(false, 0); }}>
      {children}
      <button ref={btn} className="sub-toggle" type="button" aria-label="Services menu" aria-expanded={open} aria-controls="svc-menu"
        onClick={() => { clearTimeout(timer.current); setOpen((o) => !o); }}>
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className={`mm lg lg--mm${open ? ' is-open' : ''}`} id="svc-menu">
        <span className="mm-edge" aria-hidden="true" />
        <div className="mm-in">
          <p className="mm-h">Explore our expertise</p>
          <ul className="mm-list">
            {services.map((s, i) => (
              <li key={s.id} style={{ '--i': i }}>
                <NavLink className="mm-link" to={s.canonicalPath} onClick={close}>
                  <span className="sv-no" aria-hidden="true">{pad(s.no)}</span><span className="mm-t">{s.title}</span><span className="mm-go" aria-hidden="true">→</span>
                </NavLink>
              </li>
            ))}
          </ul>
          <NavLink className="mm-all" to="/services" end onClick={close}>View all services<span aria-hidden="true"> →</span></NavLink>
        </div>
      </div>
    </li>
  );
}
