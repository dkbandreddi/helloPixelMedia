// Contact Hub choreography. One GSAP context for the whole section: awakening timeline, idle float, card -> phone energy pulses, phone interfaces.
// No scroll locking or scrubbing: the awakening plays once when the stage is 30% visible. No loop of its own: everything rides GSAP's shared ticker,
// and the idle tweens are paused whenever the stage is offscreen or the tab is hidden. The idle float is finite (about 22 s, then it settles), so no manual pause control is needed.
import { gsap } from 'gsap';

const IDS = ['call', 'email', 'whatsapp', 'instagram'];
const SIDE = { call: -1, email: -1, whatsapp: 1, instagram: 1 };
const UP = { call: 1, email: -1, whatsapp: 1, instagram: -1 }; // +1: the card sits above the phone's middle
// Energy pulse = five dashes sharing one head: a bright core, a halo and three trail layers of growing length (so the trail fades toward its tail).
// On a pathLength=1000 path a dash of length L with offset o sits at [-o, -o+L], so its head is L - o; giving every layer o = L - head keeps the heads together.
// (1000 units, because GSAP rounds style values to whole numbers: a coarser scale would visibly step.) The head runs from just before the card (-40) to just past the phone (1040).
const LEN = { halo: 70, core: 70, t1: 160, t2: 280, t3: 420 }, H0 = -40, H1 = 1040;
const from = (i, el) => LEN[el.dataset.l] - H0, to = (i, el) => LEN[el.dataset.l] - H1;
// Continuous flow while a card is hovered: each pulse takes TRAVEL s, a new one leaves every SPACING s, from a pool of POOL pulses per fibre (about two on the fibre at once).
const TRAVEL = 0.65, SPACING = 0.38, POOL = 3, ARRIVE = TRAVEL * (1000 - H0) / (H1 - H0);
// Where each app opens from, as a point on the display (roughly its home-screen icon).
const ORIGIN = { call: '30% 60%', whatsapp: '67% 60%', email: '30% 77%', instagram: '67% 77%' };

// Curved connection paths, recomputed from layout (not from transformed boxes) whenever the stage resizes.
export function layoutPaths(root) {
  const stage = root.querySelector('.ct-stage'), svg = stage.querySelector('.ct-links'), phone = stage.querySelector('.ct-phone');
  const s = stage.getBoundingClientRect(), p = phone.getBoundingClientRect();
  const show = getComputedStyle(svg).display !== 'none';
  if (!show) return;
  svg.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`);
  IDS.forEach((id) => {
    const r = stage.querySelector(`.ct-slot[data-id="${id}"]`).getBoundingClientRect(), side = SIDE[id];
    const sx = (side < 0 ? r.right : r.left) - s.left, sy = r.top + r.height / 2 - s.top;
    const ex = p.left + p.width / 2 + side * p.width * 0.4 - s.left, ey = p.top + p.height * (UP[id] > 0 ? 0.4 : 0.64) - s.top;
    const dx = ex - sx;
    const d = `M${sx.toFixed(1)} ${sy.toFixed(1)}C${(sx + dx * 0.55).toFixed(1)} ${sy.toFixed(1)} ${(ex - dx * 0.55).toFixed(1)} ${ey.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    svg.querySelectorAll(`g[data-p="${id}"] path`).forEach((el) => el.setAttribute('d', d));
    const o = svg.querySelector(`g[data-p="${id}"] .ct-origin`); o.setAttribute('cx', sx.toFixed(1)); o.setAttribute('cy', sy.toFixed(1));
  });
}

export function createContactFx(root, { reduced }) {
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const ac = new AbortController(), { signal } = ac;
  const ro = new ResizeObserver(() => layoutPaths(root));
  ro.observe($('.ct-stage'));
  layoutPaths(root);
  if (reduced) return { dispose: () => { ro.disconnect(); } }; // static final state; layout only

  const fine = matchMedia('(hover:hover) and (pointer:fine)'), wide = matchMedia('(min-width:1000px)'), phoneSized = matchMedia('(max-width:699px)');
  let ready = false, played = false, visible = false, cur = null, shown = null, grace = 0;
  const flows = {}; // one pulse timeline per fibre, only ever alive for the connection being transmitted on
  const apps = {}, ctx = gsap.context(() => {}, root), inCtx = (fn) => (...a) => ctx.add(() => fn(...a));
  const stage = $('.ct-stage'), enter = $('.ct-enter'), floatEl = $('.ct-float'), vib = $('.ct-vib'), tilt = $('.ct-tilt');
  const glare = $('.ct-glare'), dark = $('.scr-dark'), home = $('.scr-home'), boot = $('.scr-boot'), lock = $('.scr-lock');
  const groups = $$('.ct-pulse'), slots = $$('.ct-in'), icons = $$('.ct-app'), fibers = $$('.ct-fib,.ct-fib-glow'), pulses = $$('.ct-pulse path'), lead = $$('.ct-pulse[data-k="0"]'), hots = $$('.ct-hot');
  const groupsOf = (id) => $$(`g[data-p="${id}"] .ct-pulse`), hotOf = (id) => $(`g[data-p="${id}"] .ct-hot`), originOf = (id) => $(`g[data-p="${id}"] .ct-origin`), cardOf = (id) => $(`.ct-card[data-id="${id}"]`);
  let floatTl, glareTl, rx, ry, showCall;

  ctx.add(() => {
    // dormant start state (the CSS default is the finished state, so no script means a complete static section)
    gsap.set(enter, { autoAlpha: 0 }); gsap.set(slots, { opacity: 0 }); gsap.set(dark, { opacity: 1 }); gsap.set(icons, { opacity: 0 });
    gsap.set(fibers, { opacity: 0 }); gsap.set(pulses, { strokeDashoffset: from }); gsap.set('.ct-origin,.ct-arrive', { opacity: 0 }); gsap.set(groups, { opacity: 0 }); gsap.set(hots, { opacity: 0 });
    gsap.set([boot, lock], { autoAlpha: 0 });
    rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.7, ease: 'power3.out' }); ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.7, ease: 'power3.out' });
  });

  // Built on first use: nothing infinite sits in GSAP's global timeline (which keeps its ticker awake) until the section is actually in play.
  const app = (id) => apps[id] || (apps[id] = { el: $(`.scr-app[data-id="${id}"]`), tl: buildScreen(id) });
  const startIdle = () => {
    // finite on purpose: 4 cycles of 5.6 s (+-8 px, +-2.6 deg), ending exactly at rest; it replays when the section is re-entered after settling
    floatTl = gsap.timeline({ paused: true }).to(floatEl, { keyframes: { y: [-8, 0, 8, 0], rotationY: [-2.6, 0, 2.6, 0], rotationZ: [-0.7, 0, 0.7, 0], easeEach: 'sine.inOut' }, duration: 5.6, repeat: 3, ease: 'none' });
    glareTl = gsap.timeline({ paused: true, delay: 3, repeat: 2, repeatDelay: 6 }).fromTo(glare, { xPercent: -150 }, { xPercent: 150, duration: 1.1, ease: 'power2.inOut' });
  };

  function buildScreen(id) {
    const e = $(`.scr-app[data-id="${id}"]`), q = gsap.utils.selector(e), t = gsap.timeline({ paused: true });
    if (id === 'call') {
      t.from(q('.cl-ico,.cl-id,.cl-sub,.cl-num'), { y: 14, opacity: 0, stagger: 0.07, duration: 0.5, ease: 'expo.out' }, 0)
        .fromTo(q('.cl-ring i'), { scale: 0.5, opacity: 0.55 }, { scale: 2.1, opacity: 0, duration: 1.8, ease: 'power1.out', repeat: -1, stagger: 0.6 }, 0.1)
        .to(vib, { keyframes: { x: [0, -2.5, 2.5, -2, 2, -1, 0] }, duration: 0.5, ease: 'none' }, 0.35);
    } else if (id === 'whatsapp') {
      // illustrative chat, about 2.8 s: customer message, agency typing, welcome, typing, follow-up. It plays once per opening; later pulses never touch it.
      const pop = { opacity: 0, y: 10, scale: 0.94, duration: 0.3, ease: 'back.out(1.4)' }, dots = { y: -3, duration: 0.2, stagger: 0.08, repeat: 1, yoyo: true, ease: 'sine.inOut' };
      t.from(q('.wa-head'), { y: -8, opacity: 0, duration: 0.3, ease: 'expo.out' }, 0)
        .from(q('.wa-m1'), pop, 0.2)
        .from(q('.wa-t1'), { opacity: 0, scale: 0.8, duration: 0.2 }, 0.65).to(q('.wa-t1 i'), dots, 0.65)
        .to(q('.wa-t1'), { opacity: 0, duration: 0.1 }, 1.3).from(q('.wa-m2'), pop, 1.3)
        .from(q('.wa-t2'), { opacity: 0, scale: 0.8, duration: 0.2 }, 1.8).to(q('.wa-t2 i'), dots, 1.8)
        .to(q('.wa-t2'), { opacity: 0, duration: 0.1 }, 2.4).from(q('.wa-m3'), pop, 2.4);
    } else if (id === 'email') {
      // the envelope opens as an introduction (about 1.4 s), then gives way to the compose sheet
      t.from(q('.env'), { y: 30, opacity: 0, scale: 0.9, duration: 0.45, ease: 'expo.out' }, 0)
        .fromTo(q('.env-flap'), { rotationX: 0, zIndex: 3 }, { rotationX: 178, duration: 0.5, ease: 'power2.inOut' }, 0.35)
        .set(q('.env-flap'), { zIndex: 0 }, 0.6)
        .fromTo(q('.env-letter'), { yPercent: 6 }, { yPercent: -38, duration: 0.6, ease: 'expo.out' }, 0.65)
        .to(q('.env'), { opacity: 0, scale: 0.82, y: 16, duration: 0.3, ease: 'power2.in' }, 1.35)
        .from(q('.em-bar'), { y: -8, opacity: 0, duration: 0.3, ease: 'expo.out' }, 1.45)
        .from(q('.em-row,.em-body'), { y: 10, opacity: 0, stagger: 0.1, duration: 0.35, ease: 'expo.out' }, 1.5);
    } else {
      t.from(q('.ig-top'), { y: -8, opacity: 0, duration: 0.3, ease: 'expo.out' }, 0)
        .from(q('.ig-prof'), { y: 10, opacity: 0, duration: 0.4, ease: 'expo.out' }, 0.12)
        .from(q('.ig-tile'), { opacity: 0, scale: 0.88, filter: 'blur(6px)', stagger: 0.12, duration: 0.5, ease: 'power2.out' }, 0.45);
    }
    return t;
  }

  // ---- idle (offscreen / hidden tab) --------------------------------------------------------------------------------------------------------------------------------
  const sync = () => {
    const live = visible && !document.hidden;
    const idle = ready && live;
    floatTl?.paused(!idle); glareTl?.paused(!idle);
    if (shown) apps[shown].tl.paused(!live);
    if (cur && flows[cur]) flows[cur].paused(!live);
  };

  // ---- phone interfaces ----------------------------------------------------------------------------------------------------------------------------
  const resetApp = (id) => { const a = app(id); a.tl.pause(0); gsap.set(vib, { x: 0 }); gsap.set(a.el, { scale: 1 }); };
  // An app opens by scaling up out of its icon (0.3 s) and closes back toward it (0.26 s); going straight from one app to another is a quick crossfade, with no home-screen flash.
  const showScreen = (id) => {
    if (shown === id) return;
    const prev = shown; shown = id;
    if (prev) { const a = app(prev); a.tl.pause(); gsap.to(a.el, { autoAlpha: 0, scale: id ? 0.97 : 0.86, duration: id ? 0.2 : 0.26, ease: 'power2.in', overwrite: true, onComplete: () => { if (shown !== prev) resetApp(prev); } }); }
    if (id) {
      const a = app(id); resetApp(id);
      gsap.fromTo(a.el, { autoAlpha: 0, scale: prev ? 0.97 : 0.8, transformOrigin: ORIGIN[id] }, { autoAlpha: 1, scale: 1, duration: prev ? 0.25 : 0.3, ease: 'power3.out', overwrite: true });
      a.tl.restart(); if (!visible || document.hidden) a.tl.pause();
      if (!prev) gsap.to(home, { autoAlpha: 0, duration: 0.25, overwrite: true });
    } else gsap.to(home, { autoAlpha: 1, duration: 0.35, overwrite: true });
  };

  // ---- cards ---------------------------------------------------------------------------------------------------------------------------------------
  const icon = (id) => $(`.ct-app--${id}`);
  const heat = (id) => { cardOf(id).classList.add('is-hot'); gsap.to(cardOf(id), { y: -7, duration: 0.35, ease: 'power3.out', overwrite: 'auto' }); gsap.to(hotOf(id), { opacity: 1, duration: 0.3, overwrite: true }); };
  const cool = (id) => { showCall?.kill(); stopFlow(id); icon(id).classList.remove('is-on'); gsap.to(icon(id), { scale: 1, duration: 0.3, overwrite: 'auto' }); cardOf(id).classList.remove('is-hot'); gsap.to(cardOf(id), { y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }); gsap.to(hotOf(id), { opacity: 0, duration: 0.6, overwrite: true }); };
  const aim = (id) => { if (!wide.matches) return; ry(SIDE[id] * 5); rx(UP[id] * 4); }; // on top of the -7 deg resting pose: about 12 deg toward a left card, 2 toward a right one
  const rest = () => { ry(0); rx(0); };
  // Arrival of the FIRST pulse only: a flash on the phone's rim, the matching app icon lights up and pops, then the interface follows 160 ms later (one pending call at most).
  const arrive = (id) => {
    if (cur !== id) return;
    gsap.fromTo(`.ct-arrive[data-id="${id}"]`, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true });
    icon(id).classList.add('is-on'); gsap.fromTo(icon(id), { scale: 1 }, { scale: 1.14, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' });
    showCall = gsap.delayedCall(0.16, () => { if (cur === id) showScreen(id); });
  };
  // Transmit on one fibre until told to stop: POOL pulse groups, each looping with a stagger of SPACING, inside ONE timeline per fibre (rebuilt on each hover, killed on leave).
  const send = (id) => {
    flows[id]?.kill(); gsap.killTweensOf(groupsOf(id)); showCall?.kill();
    gsap.set(groupsOf(id), { opacity: 1 });
    gsap.fromTo(originOf(id), { opacity: 1, scale: 0.4 }, { opacity: 0, scale: 1.7, duration: 0.45, ease: 'power2.out', overwrite: true });
    const tl = (flows[id] = gsap.timeline());
    groupsOf(id).forEach((g, k) => tl.fromTo(g.children, { strokeDashoffset: from }, { strokeDashoffset: to, duration: TRAVEL, ease: 'none', repeat: -1, repeatDelay: POOL * SPACING - TRAVEL }, k * SPACING));
    tl.call(() => arrive(id), null, ARRIVE);
    if (!visible || document.hidden) tl.pause();
  };
  // Stop transmitting: no new pulses, whatever is on the fibre fades out, then the timeline is released.
  const stopFlow = (id) => {
    const tl = flows[id]; if (!tl) return;
    gsap.to(groupsOf(id), { opacity: 0, duration: 0.35, overwrite: true, onComplete: () => tl.kill() });
  };
  const activate = inCtx((id) => {
    if (!ready) return;
    clearTimeout(grace);
    if (cur === id) { heat(id); if (wide.matches) send(id); return; } // came back within the grace period: transmit again (the app is still open, so it does not replay)
    if (cur) cool(cur);
    cur = id; heat(id); aim(id);
    if (wide.matches) send(id); else showScreen(id);
  });
  const release = inCtx((id) => {
    if (cur !== id) return;
    cool(id);
    clearTimeout(grace);
    grace = setTimeout(inCtx(() => { cur = null; showCall?.kill(); showScreen(null); rest(); }), 140);
  });
  // Touch has no hover: a tap gives a brief transmission (about 1.6 s) instead of a loop that would never end.
  let tapEnd;
  const tap = inCtx((id) => { activate(id); tapEnd?.kill(); tapEnd = gsap.delayedCall(1.6, () => release(id)); });
  $$('.ct-slot').forEach((slot) => {
    const id = slot.dataset.id;
    slot.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch' && fine.matches) activate(id); }, { signal });
    slot.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') release(id); }, { signal });
    slot.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && wide.matches) tap(id); }, { passive: true, signal });
    slot.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) activate(id); }, { signal });
    slot.addEventListener('focusout', (e) => { if (!slot.contains(e.relatedTarget)) release(id); }, { signal });
  });
  stage.addEventListener('pointermove', (e) => {
    if (cur || e.pointerType === 'touch' || !fine.matches || !ready) return;
    const r = stage.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width * 2 - 1) * 3.5); rx(-((e.clientY - r.top) / r.height * 2 - 1) * 2.5);
  }, { passive: true, signal });
  stage.addEventListener('pointerleave', () => { if (!cur) rest(); }, { signal });

  // ---- awakening -----------------------------------------------------------------------------------------------------------------------------------
  const awaken = inCtx(() => {
    gsap.set(slots, { clearProps: 'transform' });
    const p = $('.ct-phone').getBoundingClientRect(), px = p.left + p.width / 2, py = p.top + p.height / 2;
    slots.forEach((el) => { const r = el.getBoundingClientRect(); gsap.set(el, { x: (px - r.left - r.width / 2) * 0.7, y: (py - r.top - r.height / 2) * 0.7, scale: 0.5 }); });
    gsap.set(enter, { y: 70, scale: 0.94, rotationY: wide.matches ? -26 : 0, rotationX: 10 });
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => gsap.set(slots, { clearProps: 'transform,opacity' }) });
    tl.to(enter, { autoAlpha: 1, y: 0, scale: 1, rotationY: 0, rotationX: 0, duration: 0.85 }, 0.2)
      .fromTo(glare, { xPercent: -150 }, { xPercent: 150, duration: 0.6, ease: 'power2.inOut' }, 0.5)
      .to(dark, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 0.9)
      .fromTo(boot, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.45 }, 0.9)
      .to(boot, { autoAlpha: 0, duration: 0.25, ease: 'power1.in' }, 1.35)
      .fromTo(lock, { autoAlpha: 0, yPercent: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.4)
      .to(lock, { yPercent: -108, duration: 0.55, ease: 'power3.inOut' }, 1.75)
      .set(lock, { autoAlpha: 0 }, 2.35)
      .to(icons, { opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power2.out' }, 1.85)
      .fromTo(icons, { scale: 0.6, y: 8 }, { scale: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(1.6)' }, 1.85)
      .to(slots, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.8, stagger: 0.1 }, 1.6)
      .to(fibers, { opacity: 1, duration: 0.4 }, 1.7)
      .set(lead, { opacity: 1 }, 1.95)
      .fromTo(lead.flatMap((g) => [...g.children]), { strokeDashoffset: from }, { strokeDashoffset: to, duration: 0.6, stagger: 0.012, ease: 'power1.inOut' }, 1.95)
      .set(lead, { opacity: 0 }, 2.75)
      .call(() => { startIdle(); ready = true; sync(); }, null, 2.3)
      .fromTo(hots, { opacity: 0 }, { opacity: 0.6, duration: 0.25, stagger: 0.1, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 1.9);
    if (phoneSized.matches) tl.timeScale(1.3);
  });

  const io = new IntersectionObserver(inCtx((entries) => {
    const e = entries[entries.length - 1];
    visible = e.isIntersecting;
    if (visible && ready && floatTl.progress() === 1) { floatTl.restart(); glareTl.restart(); }
    if (!played && e.intersectionRatio >= 0.3) { played = true; awaken(); }
    sync();
  }), { threshold: [0, 0.3] });
  io.observe(stage);
  document.addEventListener('visibilitychange', inCtx(sync), { signal });

  return {
    dispose() { ac.abort(); ro.disconnect(); io.disconnect(); clearTimeout(grace); ctx.revert(); },
  };
}
