import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { site } from '../data/site.js';
import ServicesMenu from './ServicesMenu.jsx';
import { LogoMedia } from './HeaderLogo.jsx';
import { cancelScroll, scrollToSection } from '../lib/navScroll.js';

export default function Nav({ navRef }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(site.nav[0].href);
  const { pathname } = useLocation(), navigate = useNavigate();
  const isHome = pathname === '/';
  const inServices = pathname === '/services' || pathname.startsWith('/services/');
  const syncT = useRef(0);
  const lock = useRef(false);            // true while a header click is scrolling: scroll-based detection must not light intermediate links
  useEffect(() => () => clearTimeout(syncT.current), []);
  useEffect(() => { setOpen(false); if (!isHome) { cancelScroll(); lock.current = false; clearTimeout(syncT.current); } }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  // real URL for each header link on every route (so it can be opened in a new tab); on the homepage the in-page anchors are used as before
  const hrefOf = (h) => (h === '#about' ? '/about' : h === '#blogs' ? '/blog' : isHome ? h : h === '#hero' ? '/' : h === '#services' ? '/services' : `/${h}`);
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

  // Header clearance: the capsule's real bottom edge (top inset + height, closed state) published as --header-clear, so anchors,
  // sticky blocks and the veil all follow the actual header at every width and safe-area inset.
  useLayoutEffect(() => {
    const el = navRef?.current; if (!el) return undefined;
    const set = () => {
      if (el.classList.contains('is-open')) return; // the open mobile menu is an overlay: it must not move the page's clearance
      const b = Math.round(el.getBoundingClientRect().bottom);
      document.documentElement.style.setProperty('--header-bottom', `${b}px`);
      document.documentElement.style.setProperty('--header-clear', `${b + 12}px`);
    };
    set();
    const ro = new ResizeObserver(set); ro.observe(el);
    addEventListener('resize', set);
    return () => { ro.disconnect(); removeEventListener('resize', set); };
  }, [navRef]);

  // active link = the section crossing a band just above the viewport middle (no scroll listener, no layout reads)
  useEffect(() => {
    if (!isHome) return undefined; // the homepage sections are not mounted on other routes
    if (!window.location.hash) setActive('#hero');
    const els = site.nav.map(l => document.querySelector(l.href)).filter(Boolean);
    const io = new IntersectionObserver(entries => {
      if (lock.current) return;
      entries.forEach(e => { if (e.isIntersecting) setActive(`#${e.target.id}`); });
    }, { rootMargin: '-42% 0px -52% 0px' });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [isHome]);

  const detect = () => {
    const y = innerHeight * 0.45;
    const hit = site.nav.map(l => document.querySelector(l.href)).find(el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    if (hit) setActive(`#${hit.id}`);
  };

  // header link click: highlight the destination now, scroll once, then hand detection back
  const go = (e, href) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab / window: the real href handles it
    setOpen(false);
    if (href === '#blogs') { e.preventDefault(); if (pathname === '/blog') scrollTo({ top: 0, behavior: 'smooth' }); else navigate('/blog'); return; } // the Insights page
    if (href === '#about') { e.preventDefault(); if (pathname === '/about') scrollTo({ top: 0, behavior: 'smooth' }); else navigate('/about'); return; } // the About Us page
    if (!isHome) { // another route: go to the destination URL; the homepage jumps to its section once it has mounted
      e.preventDefault();
      const to = hrefOf(href);
      if (to === pathname) scrollTo({ top: 0, behavior: 'smooth' }); else navigate(to);
      return;
    }
    setActive(href);
    const el = document.querySelector(href);
    if (!el) return;
    e.preventDefault();
    clearTimeout(syncT.current);
    lock.current = true;
    window.dispatchEvent(new CustomEvent('hpm:nav-start', { detail: href }));
    scrollToSection(el, (arrived) => {
      lock.current = false;
      // interrupted: the highlight follows where the visitor actually is, not the abandoned destination (deferred, so a click that
      // interrupts to start the next header scroll never flashes the section under the cursor)
      if (!arrived) syncT.current = setTimeout(() => { if (!lock.current) detect(); }, 250);
      else { history.replaceState(history.state, '', href); window.dispatchEvent(new CustomEvent('hpm:nav-arrive', { detail: href })); }
    });
  };

  const current = isHome ? active : inServices ? '#services' : pathname === '/about' ? '#about' : pathname.startsWith('/blog') ? '#blogs' : null;
  return (
    <>
    <div className={`header-veil${scrolled ? ' is-on' : ''}`} aria-hidden="true" />
    <nav className={`nav lg lg--nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`} id="nav" aria-label="Main" ref={navRef}>
      <div className="logo-wrap">
        <a className="logo" href={hrefOf('#hero')} aria-label="Hello Pixel Media, home" onClick={(e) => go(e, '#hero')}><LogoMedia /></a>
      </div>
      <ul className="links" id="nav-links">
        {site.nav.map(l => {
          const a = <a href={hrefOf(l.href)} data-nav={l.href} aria-current={current === l.href ? 'true' : undefined} onClick={(e) => go(e, l.href)}>{l.label}</a>;
          return l.href === '#services' ? <ServicesMenu key={l.href} menuOpen={open}>{a}</ServicesMenu> : <li key={l.href}>{a}</li>;
        })}
      </ul>
      <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(o => !o)}>
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span><i aria-hidden="true"></i>
      </button>
    </nav>
    </>
  );
}
