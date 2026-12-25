// Per-route page behaviour, called once by every page component: document title + description + canonical, scroll position, focus, and a
// ScrollTrigger refresh (the persistent footer's trigger must re-measure when the page height changes).
// Scroll: history.scrollRestoration is manual. A new page (PUSH) starts at the top; back / forward / reload (POP) returns to the position saved
// for that history entry (saved on scroll in a Map, kept across reloads in sessionStorage). A #hash is left to its page.
import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '../data/site.js';
import { isCovered } from './preloader.js';

const STORE = 'hpm-scroll';
const saved = new Map();
try { Object.entries(JSON.parse(sessionStorage.getItem(STORE) || '{}')).forEach(([k, v]) => saved.set(k, v)); } catch { /* storage blocked: positions live in memory only */ }
export const scrollKey = { v: '' }; // the history entry the scroll listener writes to; RootLayout keeps it current
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('scroll', () => { if (scrollKey.v && !isCovered()) saved.set(scrollKey.v, scrollY); }, { passive: true }); // not while a route transition covers a half-loaded page: that clamped position is not the visitor's
addEventListener('pagehide', () => { try { sessionStorage.setItem(STORE, JSON.stringify(Object.fromEntries([...saved].slice(-60)))); } catch { /* ignore */ } });

const base = { title: document.title, description: document.querySelector('meta[name="description"]')?.content ?? '' };
const tag = (sel, make) => document.head.querySelector(sel) ?? document.head.appendChild(make());
const meta = (name) => tag(`meta[name="${name}"]`, () => Object.assign(document.createElement('meta'), { name }));
const canon = () => tag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }));
const og = (property, content) => { let m = document.head.querySelector(`meta[property="${property}"]`); if (!m) { m = document.createElement('meta'); m.setAttribute('property', property); document.head.appendChild(m); } m.content = content; };
const ld = (data) => { // one JSON-LD block owned by the current page; removed again when the page has none
  let s = document.head.querySelector('script[data-page-ld]');
  if (!data) { s?.remove(); return; }
  if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.dataset.pageLd = ''; document.head.appendChild(s); }
  s.textContent = JSON.stringify(data);
};
let firstKey = null;
const STAGING = import.meta.env.VITE_STAGING === '1'; // staging build: every page stays noindex with no canonical, also after the client boots

export function usePage({ title = base.title, description = base.description, path, noindex: nx = false, keepCanonical: kc = false, jsonLd = null, ogType = 'website' } = {}) {
  const noindex = nx || STAGING, keepCanonical = kc && !STAGING;
  const loc = useLocation(), type = useNavigationType();
  useLayoutEffect(() => {
    document.title = title;
    meta('description').content = description;
    if (noindex && !keepCanonical) document.head.querySelector('link[rel="canonical"]')?.remove(); else canon().href = site.url + (path ?? loc.pathname);
    const robots = noindex ? Object.assign(meta('robots'), { content: 'noindex' }) : document.head.querySelector('meta[name="robots"]');
    if (!noindex) robots?.remove();
    og('og:title', title); og('og:description', description); og('og:url', site.url + (path ?? loc.pathname)); og('og:type', ogType);
    ld(jsonLd);
  }, [title, description, path, noindex, keepCanonical, loc.pathname, jsonLd, ogType]);

  useLayoutEffect(() => {
    if (loc.hash) return undefined; // a section target: the homepage jumps to it once its layout settles
    const y = type === 'POP' ? saved.get(loc.key) ?? 0 : 0;
    scrollTo({ top: y, behavior: 'instant' });
    // the homepage grows as its sections settle: a restored position is re-applied until the visitor scrolls
    if (!y || loc.pathname !== '/') return undefined;
    let touched = false; const stop = () => { touched = true; };
    const evs = ['wheel', 'touchstart', 'keydown'];
    evs.forEach((e) => addEventListener(e, stop, { once: true, passive: true }));
    const ids = [300, 900, 1800].map((t) => setTimeout(() => { if (!touched) scrollTo({ top: y, behavior: 'instant' }); }, t));
    return () => { ids.forEach(clearTimeout); evs.forEach((e) => removeEventListener(e, stop)); };
  }, [loc.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    firstKey ??= loc.key;
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (loc.key === firstKey || loc.hash) return; // not on the first load, and not when a section is the target
      const h = document.querySelector('h1');
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } // route change: announce the new page and restart keyboard order
    });
    return () => cancelAnimationFrame(raf);
  }, [loc.key]); // eslint-disable-line react-hooks/exhaustive-deps
}
