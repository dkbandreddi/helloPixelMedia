import { useEffect, useState } from 'react';
import { site } from '../data/site.js';

export default function Nav({ navRef }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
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
  return (
    <nav className={`nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`} id="nav" aria-label="Main" ref={navRef}>
      <a className="logo" href="#hero" onClick={() => setOpen(false)}><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>hello pixel</a>
      <ul className="links" id="nav-links">
        {site.nav.map(l => <li key={l.href}><a href={l.href} onClick={() => setOpen(false)}>{l.label}</a></li>)}
      </ul>
      <a className="btn pri nav-cta" href="#contact">Let&rsquo;s Build Something</a>
      <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(o => !o)}>
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span><i aria-hidden="true"></i>
      </button>
    </nav>
  );
}
