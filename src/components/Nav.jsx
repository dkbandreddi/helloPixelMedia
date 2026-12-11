import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { site } from '../data/site.js';
import { LogoMedia, LogoMotionToggle } from './HeaderLogo.jsx';

export default function Nav({ navRef }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(site.nav[0].href);
  const [pill, setPill] = useState(null);
  const list = useRef(null);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 40);
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = e => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open]);

  // active link = the section crossing a band just above the viewport middle (no scroll listener, no layout reads)
  useEffect(() => {
    const els = site.nav.map(l => document.querySelector(l.href)).filter(Boolean);
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(`#${e.target.id}`); });
    }, { rootMargin: '-42% 0px -52% 0px' });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  // glass capsule position: measured only when the active link or the layout changes
  useLayoutEffect(() => {
    const place = () => {
      const a = list.current?.querySelector('a[aria-current=true]');
      setPill(a && a.offsetParent ? { x: a.offsetLeft, w: a.offsetWidth } : null);
    };
    place();
    const ro = new ResizeObserver(place);
    if (list.current) ro.observe(list.current);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [active]);

  return (
    <nav className={`nav lg lg--nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`} id="nav" aria-label="Main" ref={navRef}>
      <div className="logo-wrap">
        <a className="logo" href="#hero" aria-label="Hello Pixel Media, home" onClick={() => { setOpen(false); setActive('#hero'); }}><LogoMedia /></a>
        <LogoMotionToggle />
      </div>
      <ul className="links" id="nav-links" ref={list} style={pill ? { '--ix': `${pill.x}px`, '--iw': `${pill.w}px` } : undefined}>
        <li className={`nav-pill${pill ? ' is-on' : ''}`} aria-hidden="true" />
        {site.nav.map(l => (
          <li key={l.href}>
            <a href={l.href} aria-current={active === l.href ? 'true' : undefined} onClick={() => { setOpen(false); setActive(l.href); }}>{l.label}</a>
          </li>
        ))}
      </ul>
      <a className="btn pri nav-cta" href="#contact">Let&rsquo;s Build Something</a>
      <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(o => !o)}>
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span><i aria-hidden="true"></i>
      </button>
    </nav>
  );
}
