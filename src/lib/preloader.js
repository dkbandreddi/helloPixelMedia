// Branded preloader controller. The overlay itself is plain HTML in index.html (visible before any JavaScript runs, with the still logo as its
// static fallback); this module plays the approved animated logo in it and removes it once the above-the-fold experience is really ready.
//
// Readiness is reported by the parts themselves through markReady(key):
//   react   App has rendered the header and the hero copy
//   fonts   Instrument Sans and Cinzel are loaded
//   earth   the hero Earth drew its first frame, or it failed and the CSS fallback applies
//   shards  Aero Shards drew its first frame, or WebGPU is unavailable / failed and the 2D fallback is drawing
// Everything below the fold (About particles, Services, Process, Clients, Reviews, the gallery effects) initialises on its own as it nears
// the viewport and is never waited for. The reveal happens at the first moment all four are ready, or after MAX_MS regardless.
import { LOGO_SRC } from './logoSrc.js';

const MAX_MS = 4000, FADE_MS = 500;
const need = new Set(['react', 'fonts', 'earth', 'shards']);
const waiters = [];
let revealed = false, el = null, timer = 0;

export const markReady = (key) => { need.delete(key); if (!need.size) reveal(); };
// run fn once the page is revealed (immediately if it already is): entrances wait for this so the visitor sees them, not the loading screen
export const whenRevealed = (fn) => { if (revealed) fn(); else waiters.push(fn); };

function reveal() {
  if (revealed) return;
  revealed = true; clearTimeout(timer);
  const done = () => {
    if (!el) return;
    const v = el.querySelector('video');
    if (v) { v.pause(); v.removeAttribute('src'); v.load(); } // release the decoder
    el.remove(); el = null;
    document.documentElement.classList.remove('preloading');
  };
  waiters.splice(0).forEach((fn) => { try { fn(); } catch (e) { /* one failing entrance must not block the others */ } });
  if (!el) return done();
  el.classList.add('is-done', 'is-leaving'); // the bar completes while the overlay fades: no extra wait
  el.addEventListener('transitionend', done, { once: true });
  setTimeout(done, FADE_MS + 150); // transitionend can be skipped (hidden tab, reduced motion), so the removal never depends on it
}

function markFonts() {
  const fonts = document.fonts;
  Promise.race([
    Promise.all([fonts?.load('400 1em "Instrument Sans"'), fonts?.load('600 1em "Instrument Sans"'), fonts?.load('600 1em "Cinzel"')]),
    new Promise((r) => setTimeout(r, MAX_MS)),
  ]).catch(() => {}).then(() => markReady('fonts'));
}

export function startPreloader() {
  el = document.getElementById('preloader');
  // once per browser session: later full page loads (for example the /about page and back) go straight to the page
  try { if (sessionStorage.getItem('hpm-seen')) { document.documentElement.classList.remove('pl-skip'); el?.remove(); el = null; revealed = true; waiters.length = 0; markFonts(); return; } sessionStorage.setItem('hpm-seen', '1'); } catch (e) { /* storage blocked: the preloader simply shows each load */ }
  document.documentElement.classList.add('preloading');
  timer = setTimeout(reveal, MAX_MS);
  markFonts();
  if (!el) return;
  // the video starts from the poster (the still logo); if it cannot play (unsupported codec, Low Power Mode, error) the poster simply stays
  if (LOGO_SRC && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const v = el.querySelector('video');
    v.muted = true; v.src = LOGO_SRC; v.play().catch(() => {});
  }
}
