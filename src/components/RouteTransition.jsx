// Page-to-page transition. An Obsidian Violet plate comes down the moment a navigation starts, stays only while the next page's first screen is still being
// prepared (route and hero chunks, images in view, the hero scene), then dissolves in pixels. A page that is already there shows just the dissolve.
// Never during the opening (preloader.js), never on a direct visit whose content is already on screen, and never longer than MAX_MS.
// Entrances wait behind it through whenRevealed (setCovered). Plain DOM and CSS; nothing runs while the plate is away.
import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { isOpening, setCovered } from '../lib/preloader.js';
import './route-transition.css';

const MAX_MS = 4000, SCENE_MS = 2500, OUT_MS = 300, SAY_MS = 400, POLL_MS = 40;
const POSTER = '/brand/hpm-animated-logo-poster.png'; // the header logo's own still: already downloaded
// 96 tiles, each leaving at its own moment (a fixed scatter, not random per render)
const TILES = Array.from({ length: 96 }, (_, i) => ({ '--d': `${(i * 37) % 97}` }));

const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };

// is the first screen of this page still being prepared? A direct visit only waits for code (its HTML was already readable).
function pending(direct, age) {
  if (document.querySelector('[data-route-hold]')) return true;
  if (direct) return false;
  if ([...document.querySelectorAll('#root main img')].some((i) => !i.complete && onScreen(i))) return true; // a broken image counts as complete
  if (age > SCENE_MS) return false;
  const hero = document.getElementById('hero'); // homepage: the Earth's first frame, or the no-WebGL fallback
  if (hero && onScreen(hero) && !hero.querySelector('canvas.on') && !document.body.classList.contains('nogl')) return true;
  const tunnel = document.querySelector('.smh3:not(.smh--static):not(.is-3d)'); // social media: the 3D corridor
  return Boolean(tunnel && onScreen(tunnel));
}

export default function RouteTransition() {
  const { pathname } = useLocation();
  const [phase, setPhase] = useState(null); // null | 'in' | 'out'
  const [slow, setSlow] = useState(false);
  const shown = useRef(pathname), timers = useRef([]);
  // the page React has actually put on screen: it lags the address bar until the next page's code has arrived
  useLayoutEffect(() => { shown.current = pathname; }, [pathname]);

  useLayoutEffect(() => {
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    const cover = (direct) => {
      if (window.__HPM_PRERENDER || isOpening()) return;
      clear();
      const started = performance.now();
      setCovered(true); setPhase('in'); setSlow(false);
      later(() => setSlow(true), SAY_MS);
      const poll = () => {
        const age = performance.now() - started;
        if (age < MAX_MS && (shown.current !== location.pathname || pending(direct, age))) return later(poll, POLL_MS);
        clear(); setSlow(false); setPhase('out'); setCovered(false); // entrances start as the plate starts to go
        // the page's heading was inside a loading stand-in that has since been replaced: give keyboard and screen-reader users the new one
        if (!direct && !location.hash && document.activeElement === document.body) { const h = document.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
        later(() => setPhase(null), OUT_MS);
      };
      later(poll, 0);
    };
    if (pending(true, 0)) cover(true); // a direct visit whose page code is still on its way
    // React Router keeps the old page up until the new one is ready, so the start of a navigation is read from history itself
    let path = location.pathname;
    const moved = () => { if (location.pathname === path) return; path = location.pathname; cover(false); };
    const push = history.pushState;
    history.pushState = function pushState(...args) { push.apply(this, args); moved(); };
    addEventListener('popstate', moved);
    return () => { history.pushState = push; removeEventListener('popstate', moved); clear(); setCovered(false); };
  }, []);

  return (
    <>
      <p className="sr-only" role="status">{slow ? 'Loading page' : ''}</p>
      {phase && (
        <div className={`rt is-${phase}`} aria-hidden="true">
          <div className="rt-grid">{TILES.map((style, i) => <i key={i} style={style} />)}</div>
          <div className="rt-mark">
            <img src={POSTER} width="480" height="254" alt="" />
            <span className="rt-bar" />
          </div>
        </div>
      )}
    </>
  );
}
