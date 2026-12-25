// Branded opening. The overlay is plain HTML in index.html (so the dark screen shows before any script); this module plays the approved animated logo
// (one muted <video>, no library) and docks the finished logo into the real header with the Web Animations API (transform + opacity only).
//
// Two independent conditions, never simulated with a timer:
//   animDone  the single logo assembly finished (or was skipped)
//   ready     essential page readiness, reported by the parts themselves through markReady(key):
//               react  the route content and the header are committed (RootLayout)
//               fonts  Instrument Sans and Cinzel are loaded
//               earth  the hero Earth drew its first frame, or it failed and the CSS fallback applies (non-home routes mark it at once)
// Aero Shards is decorative: markReady('shards') is accepted but never required. Below-the-fold sections initialise on their own.
// The reveal runs at the first moment both are true; MAX_MS is the fail-open for readiness that never arrives.
import { INTRO_SRC, POSTER } from './logoSrc.js';

const MAX_MS = 10000, FONT_CAP = 4000, DOCK_MS = 800, FADE_MS = 400, WAIT_GRACE = 300, LONG_WAIT = 6000;
const need = new Set(['react', 'fonts', 'earth']);
const waiters = [];
let revealed = false, covered = false, failOpen = 0, el = null, animDone = false, anims = [], timers = [], waiting = false;

export const markReady = (key) => { need.delete(key); check(); };
// run fn once the page is revealed (immediately if it already is): entrances wait for this so the visitor sees them, not the opening or a route transition
export const whenRevealed = (fn) => { if (revealed && !covered) fn(); else waiters.push(fn); };
const flush = () => waiters.splice(0).forEach((fn) => { try { fn(); } catch (e) { /* one failing entrance must not block the others */ } });
// the route transition (components/RouteTransition.jsx) holds entrances back again while it covers the next page
export const isOpening = () => !revealed;
export const isCovered = () => covered;
export const setCovered = (v) => { covered = v; if (!v && revealed) flush(); };

const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const html = document.documentElement;
const rootEl = () => document.getElementById('root');
const $ = (s) => el.querySelector(s);

function check() {
  if (revealed || !el) return;
  if (animDone && !need.size) reveal();
  else if (animDone && !waiting) { waiting = true; later(showWait, WAIT_GRACE); }
}

// shown only when the finished logo is still waiting for the page
function showWait() {
  if (revealed || !el) return;
  $('.pl-wait').hidden = false;
  $('.pl-sr').textContent = 'Preparing your experience';
  const b = $('.pl-skip'); b.textContent = 'Continue to site'; // recovery: the visitor is never forced to sit through a slow load
  later(() => { if (!revealed && el) $('.pl-sr').textContent = 'Still loading, this is taking longer than usual'; }, LONG_WAIT);
}

function cleanup() {
  if (!el) return;
  anims.forEach((a) => { try { a.cancel(); } catch (e) { /* already gone */ } });
  anims = []; timers.forEach(clearTimeout); timers = [];
  if (el.contains(document.activeElement)) document.activeElement.blur(); // focus goes back to the start of the document, never into a removed node
  el.remove(); el = null;
  const r = rootEl(); if (r) r.inert = false;
  html.classList.remove('preloading', 'pl-dock');
}

// where the logo lands: the visible artwork inside the header's animated logo box (poster alpha bounds 69,49 to 476,228 of 480x254), or the whole static logo
function dockTarget() {
  const n = document.querySelector('.logo-wrap .logo'); if (!n) return null;
  const v = n.querySelector('.logo-vid'), r = (v || n).getBoundingClientRect();
  if (r.width < 24 || r.height < 8 || r.bottom < 0 || r.top > innerHeight) return null;
  return v ? { left: r.left + r.width * 69 / 480, top: r.top + r.height * 49 / 254, width: r.width * 407 / 480, height: r.height * 179 / 254 } : r;
}

function reveal(force) {
  if (revealed) return;
  revealed = true; timers.forEach(clearTimeout); timers = [];
  if (!covered) flush();
  if (!el) return;
  const logo = $('.pl-logo'), t = !force && !reduced() && !logo.hidden && dockTarget();
  const out = (nodes, ms, o = {}) => anims.push(...nodes.map((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards', ...o })));
  el.style.pointerEvents = 'none';
  out([...el.querySelectorAll('.pl-wait,.pl-skip')], 200);
  let ms = FADE_MS;
  if (t) {
    ms = DOCK_MS;
    // scale and move the clip's frame so its visible artwork lands exactly on the header logo's artwork (transform-origin is the frame's top-left)
    const s = logo.getBoundingClientRect(), k = t.width / (s.width * ART.w);
    const dx = t.left - s.left - k * ART.x * s.width, dy = t.top + t.height / 2 - s.top - k * (ART.y + ART.h / 2) * s.height;
    html.classList.add('pl-dock'); // hides the header logo (layout kept) until the docked copy replaces it
    anims.push(logo.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${k})` }], { duration: ms, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }));
    out([$('.pl-bg')], ms, { easing: 'cubic-bezier(.4,0,.8,1)' });
  } else out([$('.pl-bg'), logo], ms);
  later(cleanup, ms + 60);
}

// the visitor skipped, or pressed "Continue to site" while waiting: jump to the clip's lit last frame and dock at once; if it was already finished, stop waiting
function skip() {
  if (animDone) return reveal(true);
  const v = $('.pl-vid');
  if (started) { try { v.pause(); if (v.duration) v.currentTime = v.duration; } catch (e) { /* the frame in view is docked as it is */ } } else $('.pl-logo').hidden = true;
  done();
  mark('skipped'); // after done(): jumping to the last frame must not read as 'played'
}
function done() {
  if (animDone) return;
  animDone = true;
  const v = el && $('.pl-vid');
  if (started && v && (v.ended || v.currentTime > v.duration * 0.9)) mark('played');
  check();
}
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The opening plays the approved animated logo itself (the spotlight reveal: the camera figure lights P-I-X-E-L, ending on the lit logo), once, muted.
// Its last frame is the docked logo. `started` flips when the first frame is really playing; until then nothing of the logo is visible.
// If the clip cannot play (autoplay refused, e.g. iOS Low Power Mode; error; too slow) the still logo takes its place and docks the same way.
// sessionStorage 'hpm-seen' says why the opening will not run again: 'played', 'skipped' or 'blocked'. A slow or broken load writes nothing.
const START_CAP = 6000, START_GRACE = 3000, TAIL = 1500; // one grace period if the clip has begun to arrive
let started = false, fell = false;
const mark = (why) => { try { sessionStorage.setItem('hpm-seen', why); } catch (e) { /* storage blocked: the opening simply plays each load */ } };
// the visible artwork inside the intro clip's frame, as fractions of that frame (measured on its last, lit frame)
const ART = { x: 0.1479, y: 0.1867, w: 0.7042, h: 0.6266 };

// the official still logo, placed so its artwork sits exactly where the clip's artwork would (CSS .pl-still in index.html)
function still() {
  if (fell || animDone || !el) return;
  fell = true;
  const v = $('.pl-vid'), logo = $('.pl-logo'), img = new Image();
  v.removeAttribute('src'); v.load(); v.hidden = true; // stop the download; a video that will not play must not stay on screen
  img.className = 'pl-still'; img.alt = '';
  img.onload = done;
  img.onerror = () => { logo.hidden = true; done(); };
  later(done, 800); // never hold the page for the picture
  img.src = POSTER; // the same file the header logo uses
  logo.appendChild(img);
}

function play() {
  const v = $('.pl-vid');
  if (!INTRO_SRC) return still();
  let extended = false;
  const attempt = () => v.play()?.catch((e) => {
    if (started || animDone || fell) return;
    if (e?.name === 'AbortError') return; // interrupted (hidden tab, power saving): tried again on return, and the start cap still applies
    if (e?.name === 'NotAllowedError') mark('blocked');
    still();
  });
  const cap = () => {
    if (started || animDone || fell) return;
    if (!extended && v.readyState >= 1) { extended = true; later(cap, START_GRACE); } else still();
  };
  v.addEventListener('playing', () => { if (fell) return; started = true; v.classList.add('on'); const ms = (v.duration || 4) * 1000; later(done, ms + TAIL); clearTimeout(failOpen); failOpen = later(() => reveal(true), ms + MAX_MS - 3000); }, { once: true }); // the clock also covers a hidden tab
  v.addEventListener('ended', done, { once: true });
  v.addEventListener('error', () => { if (!animDone) still(); });
  later(cap, START_CAP);
  // set as properties and attributes before the source: WebKit decides about inline, muted playback from them
  v.muted = v.defaultMuted = true; v.playsInline = true; v.controls = false; v.disableRemotePlayback = true;
  v.setAttribute('webkit-playsinline', '');
  v.src = INTRO_SRC;
  attempt();
  // back from another tab or app, or restored from the back-forward cache
  const resume = () => { if (!document.hidden && !animDone && !fell && v.isConnected && v.paused && !v.ended) attempt(); };
  document.addEventListener('visibilitychange', resume); addEventListener('pageshow', resume);
  whenRevealed(() => { document.removeEventListener('visibilitychange', resume); removeEventListener('pageshow', resume); });
}

// a tab opened in the background: nothing is played or timed until someone can see it
function begin() {
  if (!document.hidden) return play();
  clearTimeout(failOpen);
  const shown = () => {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', shown);
    clearTimeout(failOpen); failOpen = later(() => reveal(true), MAX_MS);
    play();
  };
  document.addEventListener('visibilitychange', shown);
}

function markFonts() {
  const fonts = document.fonts;
  Promise.race([
    Promise.all([fonts?.load('400 1em "Instrument Sans"'), fonts?.load('600 1em "Instrument Sans"'), fonts?.load('600 1em "Cinzel"')]),
    new Promise((r) => setTimeout(r, FONT_CAP)),
  ]).catch(() => {}).then(() => markReady('fonts'));
}

export function startPreloader() {
  el = document.getElementById('preloader');
  // once per browser session, and never on data saver or a 2g/3g connection (index.html decides that before any script loads and sets pl-skip)
  let skipped = html.classList.contains('pl-skip'), seen = null;
  try { seen = sessionStorage.getItem('hpm-seen'); } catch (e) { /* storage blocked */ }
  if (skipped && !seen) mark('skipped'); // data saver or a slow connection
  skipped ||= !!seen || !el; // no overlay (removed by index.html's last-resort timer before this ran): reveal at once
  if (skipped) { html.classList.remove('pl-skip'); el?.remove(); el = null; revealed = true; waiters.length = 0; markFonts(); return; }
  html.classList.add('preloading');
  window.__hpmOpening = true; // this script now owns the overlay: index.html's "script never ran" timer must not cut the opening off
  failOpen = later(() => reveal(true), MAX_MS);
  markFonts();
  if (!el) return;
  const r = rootEl(); if (r) r.inert = true; // nothing behind the overlay is reachable by keyboard or screen reader
  $('.pl-skip').addEventListener('click', skip);
  if (reduced()) { mark('skipped'); $('.pl-logo').hidden = true; done(); return; } // reduced motion: no animation, the page simply fades in
  begin();
}
