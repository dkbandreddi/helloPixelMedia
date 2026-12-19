// Branded opening ("Pixel Gravity"). The overlay is plain HTML in index.html (so it shows before any script); this module animates the original logo
// layers with the Web Animations API (transform + opacity only, no library) and docks the finished logo into the real header.
//
// Two independent conditions, never simulated with a timer:
//   animDone  the single logo assembly finished (or was skipped)
//   ready     essential page readiness, reported by the parts themselves through markReady(key):
//               react  the route content and the header are committed (RootLayout)
//               fonts  Instrument Sans and Cinzel are loaded
//               earth  the hero Earth drew its first frame, or it failed and the CSS fallback applies (non-home routes mark it at once)
// Aero Shards is decorative: markReady('shards') is accepted but never required. Below-the-fold sections initialise on their own.
// The reveal runs at the first moment both are true; MAX_MS is the fail-open for readiness that never arrives.
const MAX_MS = 10000, FONT_CAP = 4000, DOCK_MS = 800, FADE_MS = 400, WAIT_GRACE = 300, LONG_WAIT = 6000;
const need = new Set(['react', 'fonts', 'earth']);
const waiters = [];
let revealed = false, el = null, animDone = false, anims = [], timers = [], waiting = false;

export const markReady = (key) => { need.delete(key); check(); };
// run fn once the page is revealed (immediately if it already is): entrances wait for this so the visitor sees them, not the opening
export const whenRevealed = (fn) => { if (revealed) fn(); else waiters.push(fn); };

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
  html.classList.remove('preloading', 'pl-anim', 'pl-dock');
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
  waiters.splice(0).forEach((fn) => { try { fn(); } catch (e) { /* one failing entrance must not block the others */ } });
  if (!el) return;
  const logo = $('.pl-logo'), t = !force && !reduced() && !logo.hidden && dockTarget();
  const out = (nodes, ms, o = {}) => anims.push(...nodes.map((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards', ...o })));
  el.style.pointerEvents = 'none';
  out([...el.querySelectorAll('.pl-wait,.pl-skip')], 200);
  let ms = FADE_MS;
  if (t) {
    ms = DOCK_MS;
    const s = logo.getBoundingClientRect(), k = t.width / s.width;
    const dx = t.left - s.left, dy = t.top + t.height / 2 - (s.top + (s.height * k) / 2);
    html.classList.add('pl-dock'); // hides the header logo (layout kept) until the docked copy replaces it
    anims.push(logo.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${k})` }], { duration: ms, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }));
    out([$('.pl-bg')], ms, { easing: 'cubic-bezier(.4,0,.8,1)' });
  } else out([$('.pl-bg'), logo], ms);
  later(cleanup, ms + 60);
}

// the visitor skipped, or pressed "Continue to site" while waiting: finish the assembly at once; if it was already finished, stop waiting
function skip() {
  if (!animDone) { anims.forEach((a) => { try { a.finish(); } catch (e) { /* ignore */ } }); done(); }
  else reveal(true);
}
function done() { if (animDone) return; animDone = true; check(); }
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// P, humanoid, camera, X, E, L fall one after another; HELLO descends, MEDIA slides in, then one reflection follows the logo surfaces. Times in ms.
const FALL = { p: [80, 580], man: [290, 650], cam: [480, 580], x: [650, 580], e: [830, 580], l: [1010, 580] };
const EASE_IN = 'cubic-bezier(.55,.06,.68,.19)', EASE_LAND = 'cubic-bezier(.2,.7,.4,1)';

function play() {
  const logo = $('.pl-logo'), q = (k) => $(`.pl-pc[data-k="${k}"]`), add = (a) => { anims.push(a); return a; };
  const W = logo.getBoundingClientRect().width, hop = Math.max(2, W * 0.004);
  for (const [k, [delay, dur]] of Object.entries(FALL)) {
    const n = q(k), d = n.getBoundingClientRect().bottom + 24; // far enough that the piece starts above the visible screen
    add(n.animate([
      { transform: `translateY(${-d}px)`, easing: EASE_IN },
      { offset: 0.82, transform: 'translateY(0)', easing: EASE_LAND },
      { offset: 0.91, transform: `translateY(${-hop}px)`, easing: 'cubic-bezier(.5,0,.8,.5)' },
      { offset: 1, transform: 'translateY(0)' },
    ], { delay, duration: dur, fill: 'both' }));
  }
  const glow = (k, at, peak) => add($(`.pl-fx[data-fx="${k}"]`).animate(
    [{ opacity: 0, transform: 'scale(.6)' }, { opacity: peak, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.15)' }], { delay: at, duration: 520, easing: 'ease-out' }));
  glow('p', FALL.p[0] + FALL.p[1] * 0.82, 0.85); glow('cam', FALL.cam[0] + FALL.cam[1] * 0.82, 0.55);
  const hello = q('hello'), media = q('media'), ease = 'cubic-bezier(.16,1,.3,1)';
  add(hello.animate([{ opacity: 0, transform: `translateY(${-W * 0.05}px)` }, { opacity: 1, transform: 'none' }], { delay: 1600, duration: 480, easing: ease, fill: 'both' }));
  add(media.animate([{ opacity: 0, transform: `translateX(${W * 0.08}px)` }, { opacity: 1, transform: 'none' }], { delay: 1800, duration: 480, easing: ease, fill: 'both' }));
  // the sheen is masked by the logo's own silhouette; without the mask it would be a rectangle, so it only runs once the mask has loaded
  const m = new Image();
  m.onload = () => { if (!el) return; logo.style.setProperty('--pl-mask', 'url(/brand/open/mask.webp)'); add($('.pl-sheen i').animate([{ transform: 'translateX(-110%)' }, { transform: 'translateX(390%)' }], { delay: 2250, duration: 550, easing: 'cubic-bezier(.45,0,.25,1)' })); };
  m.src = '/brand/open/mask.webp';
  html.classList.remove('pl-anim'); // the layers are now driven by their own (filled) animations
  later(done, 2800); // the opening's one clock (also correct in a hidden tab, where animation events are throttled)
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
  // once per browser session: later full page loads (for example /about and back) go straight to the page
  try { if (sessionStorage.getItem('hpm-seen')) { html.classList.remove('pl-skip'); el?.remove(); el = null; revealed = true; waiters.length = 0; markFonts(); return; } sessionStorage.setItem('hpm-seen', '1'); } catch (e) { /* storage blocked: the opening simply plays each load */ }
  html.classList.add('preloading');
  later(() => reveal(true), MAX_MS);
  markFonts();
  if (!el) return;
  const r = rootEl(); if (r) r.inert = true; // nothing behind the overlay is reachable by keyboard or screen reader
  $('.pl-skip').addEventListener('click', skip);
  const logo = $('.pl-logo'), imgs = [...logo.querySelectorAll('img')];
  const fail = () => { logo.hidden = true; html.classList.remove('pl-anim'); done(); }; // a missing layer must never leave a broken logo or a held page
  if (reduced()) { html.classList.remove('pl-anim'); done(); return; }
  // start the assembly once every layer is decoded; the page keeps loading meanwhile
  Promise.race([Promise.all(imgs.map((i) => i.decode())), new Promise((_, no) => setTimeout(no, 3000))]).then(() => { if (el && !animDone && !revealed) play(); }, fail);
}
