// "The Search Ascension": the SEO hero scene. CSS 3D + SVG + GSAP, no canvas, no WebGL, no media. Loaded only on /services/seo.
// Everything is authored in a fixed 600x640 stage that CSS scales to the figure's width (--k), so fibre endpoints always land on the cards.
// The markup IS the final resting composition: with reduced motion, or if GSAP never runs, that is what the visitor sees.
// Lifecycle: one gsap.context (timelines, quickTo) + one IntersectionObserver + a few listeners, all released on unmount. The entrance is one
// paused timeline that plays once when the scene is on screen, the page has been revealed and the tab is visible; it pauses when any of those stops
// being true. After it ends nothing runs until the pointer moves (quickTo tweens only exist while the cursor tilts the scene).
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { whenRevealed } from '../lib/preloader.js';
import './seo.css';

const W = 600, H = 640, CARD_X = 165, CARD_W = 270, CARD_H = 72;
const SLOTS = [136, 222, 308, 394], SLOT_Z = [46, 36, 26, 16]; // card top (y) and elevation (z) for result position 1..4
const NODE_W = 118, NODE_H = 46;
// order matches scene.nodes: Keywords, Content, Technical SEO, Authority. `a`: fibre leaves from the node's bottom edge ('b') or its inner side ('e')
const NODES = [{ x: 0, y: 118, side: -1, a: 'b', z: 84, w: NODE_W }, { x: 0, y: 146, side: 1, a: 'b', z: 70, w: NODE_W }, { x: 0, y: 446, side: -1, a: 'e', z: 62, w: NODE_W }, { x: 0, y: 462, side: 1, a: 'e', z: 92, w: NODE_W }];
const ICONS = [
  'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16',                       // keywords: a hash / tag
  'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',                   // content: a document
  'M8 7l-4 5 4 5M16 7l4 5-4 5M13.5 5l-3 14',                     // technical: code
  'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', // authority: a star
];
const RINGS = [540, 410, 280];

// Node boxes size to their content (min NODE_W), so each node's real width `w` is measured at runtime (layout() below); the left nodes are anchored at x=0 and
// the right ones at the stage's right edge (CSS `right:0`), so their left x is W - w. Fibres start from those real edges.
const left = (n) => (n.side < 0 ? n.x : W - n.w);
const fibre = (n, ey) => {
  const nx = left(n), sx = n.a === 'b' ? nx + n.w / 2 : n.side < 0 ? nx + n.w : nx, sy = n.a === 'b' ? n.y + NODE_H : n.y + NODE_H / 2;
  const ex = n.side < 0 ? CARD_X : CARD_X + CARD_W, dir = -n.side, L = Math.min(110, Math.abs(ey - sy) * 0.55 + 24), sg = Math.sign(ey - sy) || 1;
  const c1 = n.a === 'b' ? [sx, sy + sg * L] : [sx + dir * 18, sy], c2 = n.a === 'b' ? [ex + n.side * 70, ey] : [ex - dir * 20, ey];
  return { d: `M${sx} ${sy}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${ex} ${ey}`, ex, ey, sx, sy };
};
const endY = (slot) => SLOTS[slot] + CARD_H / 2;

function Card({ title, url, slot, brand, letter }) {
  return (
    <div className={`ss-card${brand ? ' ss-card--brand' : ''}`} data-slot={slot} style={{ transform: `translate3d(0,${SLOTS[slot]}px,${SLOT_Z[slot]}px)` }}>
      <div className="ss-card-in ss-glass">
        <span className={`ss-fav${brand ? ' ss-fav--brand' : ''}`}>{letter}</span>
        <span className="ss-ct"><b>{title}</b><i>{url}</i><u className="ss-sub" /></span>
        <span className="ss-clip"><span className="ss-sheen" /></span>
      </div>
    </div>
  );
}

export default function SearchAscension({ service }) {
  const fig = useRef(null);
  const sc = service.hero.scene;

  useLayoutEffect(() => {
    const root = fig.current;
    if (!root) return undefined;
    const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const ac = new AbortController();
    let dead = false, inView = false, shown = false, tl = null, hot = null, io = null;

    const fit = () => root.style.setProperty('--k', String(root.clientWidth / W));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(root);

    const P = { ey: reduce ? endY(0) : endY(3) };
    // measure the real node widths and put the fibres on the real edges (the width changes when the web font arrives, hence the second pass)
    const layout = () => {
      $$('.ss-node').forEach((el, i) => { NODES[i].w = Math.max(NODE_W, el.offsetWidth); });
      $$('.ss-fib g').forEach((g, i) => { const f = fibre(NODES[i], P.ey); [...g.children].slice(0, 3).forEach((c) => c.setAttribute('d', f.d)); g.children[3].setAttribute('cx', f.sx); g.children[3].setAttribute('cy', f.sy); g.children[4].setAttribute('cx', f.ex); g.children[4].setAttribute('cy', f.ey); });
    };
    layout(); document.fonts?.ready.then(() => { if (!dead) layout(); });

    const qEl = $('.ss-q');
    const ctx = gsap.context(() => {
      // ---- cursor perspective (fine pointers only; quickTo tweens exist only while the pointer moves the scene)
      if (fine && !reduce) {
        const cur = $('.ss-cursor');
        const rx = gsap.quickTo(cur, 'rotationX', { duration: 0.7, ease: 'power3.out' }), ry = gsap.quickTo(cur, 'rotationY', { duration: 0.7, ease: 'power3.out' });
        root.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch') return;
          const r = root.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 2 * 7); rx(-((e.clientY - r.top) / r.height - 0.5) * 2 * 5.5);
        }, { passive: true, signal: ac.signal });
        root.addEventListener('pointerleave', () => { rx(0); ry(0); }, { signal: ac.signal });
      }
      if (reduce) return;

      // ---- entrance
      const rings = $$('.ss-ring'), plat = [$('.ss-disc'), $('.ss-glow')], barPlate = $('.ss-bar-plate'), barGlass = $('.ss-bar-glass'), barRim = $('.ss-bar-rim'), icon = $('.ss-bar-ico');
      const cards = [$$('.ss-card')[0], $$('.ss-card')[1], $$('.ss-card')[2], $('.ss-card--brand')];
      const startSlot = [0, 1, 2, 3], nodes = $$('.ss-node'), svg = $('.ss-fib'), gs = $$('.ss-fib g'), pulses = $$('.ss-pulse'), ends = $$('.ss-fend'), sheen = $('.ss-card--brand .ss-sheen'), base = $('.ss-base');
      const draw = () => gs.forEach((g, i) => { const f = fibre(NODES[i], P.ey); g.children[0].setAttribute('d', f.d); g.children[1].setAttribute('d', f.d); g.children[2].setAttribute('d', f.d); ends[i].setAttribute('cy', f.ey); });

      gsap.set(rings, { scale: 0.25, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(plat, { opacity: 0 });
      gsap.set(barPlate, { opacity: 0, z: -60 }); gsap.set(barGlass, { opacity: 0, y: -18, z: 50 }); gsap.set(barRim, { opacity: 0 });
      gsap.set(icon, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      qEl.textContent = '';
      cards.forEach((c, i) => gsap.set(c, { opacity: 0, y: SLOTS[startSlot[i]] + 36, z: SLOT_Z[startSlot[i]] - 34 }));
      gsap.set(nodes, { opacity: 0, scale: 0.7, y: 14 });
      gsap.set(svg, { '--fo': 0 }); gsap.set(pulses, { strokeDashoffset: 8, opacity: 0 }); gsap.set(ends, { opacity: 0 });
      draw();

      tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      // A  platform 0-0.8
      tl.to(plat, { opacity: 1, duration: 0.9 }, 0).to(rings, { scale: 1, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'expo.out' }, 0);
      // B  search bar assembles from separate layers 0.8-1.8
      tl.to(barPlate, { opacity: 1, z: -14, duration: 0.6 }, 0.8).to(barGlass, { opacity: 1, y: 0, z: 0, duration: 0.7 }, 1.0)
        .to(icon, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.2)' }, 1.45)
        .to(barRim, { opacity: 1, duration: 0.25, ease: 'power2.out' }, 1.5).to(barRim, { opacity: 0.5, duration: 0.6, ease: 'power2.inOut' }, 1.75);
      // C  typing 1.8-3.0, with an uneven human rhythm
      tl.call(() => root.classList.add('is-typing'), null, 1.8);
      let t = 1.95;
      [...sc.query].forEach((_, i) => { t += 0.035 + ((i * 37) % 7) / 7 * 0.06; tl.call(() => { qEl.textContent = sc.query.slice(0, i + 1); }, null, t); });
      tl.call(() => root.classList.remove('is-typing'), null, Math.max(t + 0.25, 3.0));
      // D  results emerge 3.0-4.5, each at its own elevation
      cards.forEach((c, i) => tl.to(c, { opacity: 1, y: SLOTS[startSlot[i]], z: SLOT_Z[startSlot[i]], duration: 0.75 }, 3.0 + i * 0.3));
      // E  intelligence nodes and optical energy toward the brand card 4.5-6.0
      tl.to(nodes, { opacity: 1, scale: 1, y: 0, duration: 0.6, stagger: 0.14, ease: 'back.out(1.5)' }, 4.5)
        .to(svg, { '--fo': 1, duration: 0.5, ease: 'power1.out' }, 4.8);
      pulses.forEach((p, i) => {
        const at = 5.0 + i * 0.12;
        tl.set(p, { opacity: 1 }, at).fromTo(p, { strokeDashoffset: 8 }, { strokeDashoffset: -100, duration: 0.9, ease: 'power1.inOut' }, at).set(p, { opacity: 0 }, at + 0.9)
          .fromTo(ends[i], { scale: 0.3, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.3 }, at + 0.7);
      });
      // F  the brand card ascends 6.0-7.5; the others make room; the fibres follow the card
      tl.to(P, { ey: endY(0), duration: 1.5, ease: 'power2.inOut', onUpdate: draw }, 6.0)
        .to(cards[3], { y: SLOTS[0], duration: 1.5, ease: 'power2.inOut' }, 6.0)
        .to(cards[3], { z: 80, duration: 0.6, ease: 'power2.out' }, 6.0).to(cards[3], { z: SLOT_Z[0], duration: 0.9, ease: 'power2.inOut' }, 6.6);
      [2, 1, 0].forEach((k, j) => tl.to(cards[k], { y: SLOTS[k + 1], z: SLOT_Z[k + 1], duration: 1.1, ease: 'power2.inOut' }, 6.1 + j * 0.22));
      // G  settle 7.5-9.0: gold reflection, energy back to a calm glow, then a short gentle float
      tl.fromTo(sheen, { xPercent: -140, opacity: 0 }, { xPercent: 160, opacity: 1, duration: 1.2, ease: 'power2.inOut' }, 7.5).set(sheen, { opacity: 0 }, 8.7)
        .to(svg, { '--fo': 0.4, duration: 1.3, ease: 'power1.inOut' }, 7.6)
        .to(base, { y: -5, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 8.2); // four legs: up, down, up, down, so it ends exactly at rest

      // ---- hover: a node lights its own fibre (touch never does)
      root.addEventListener('pointerover', (e) => {
        if (e.pointerType === 'touch') return;
        const n = e.target.closest?.('.ss-node'), i = n ? nodes.indexOf(n) : -1, g = i < 0 ? null : gs[i];
        if (g === hot) return;
        hot?.classList.remove('is-hot'); hot = g; hot?.classList.add('is-hot');
      }, { passive: true, signal: ac.signal });
      root.addEventListener('pointerleave', () => { hot?.classList.remove('is-hot'); hot = null; }, { signal: ac.signal });
    }, root);

    // play only while it can be seen: revealed + on screen + tab visible; pause otherwise, resume where it stopped
    const sync = () => { if (!tl) return; if (shown && inView && !document.hidden) tl.play(); else tl.pause(); };
    whenRevealed(() => { shown = !dead; sync(); });
    io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.25 });
    io.observe(root);
    document.addEventListener('visibilitychange', sync, { signal: ac.signal });

    return () => {
      dead = true; ac.abort(); io.disconnect(); ro.disconnect(); ctx.revert();
      if (qEl) qEl.textContent = sc.query;
      root.classList.remove('is-typing');
    };
  }, [sc]);

  return (
    <div className="ss" ref={fig}>
      <div className="ss-stage" aria-hidden="true">
        <div className="ss-cursor"><div className="ss-base">
          <div className="ss-glow" />
          <div className="ss-plat">
            <div className="ss-disc" />
            {RINGS.map((r) => <span key={r} className="ss-ring" style={{ width: r, height: r * 0.27, left: (540 - r) / 2, top: (160 - r * 0.27) / 2 }} />)}
          </div>

          <div className="ss-bar" style={{ transform: 'translate3d(0,0,70px)' }}>
            <span className="ss-bar-plate ss-glass" />
            <span className="ss-bar-glass ss-glass">
              <svg className="ss-bar-ico" viewBox="0 0 24 24" width="26" height="26" focusable="false"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M15.2 15.2L21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
              <span className="ss-qw"><span className="ss-q">{sc.query}</span><i className="ss-caret" /></span>
              <span className="ss-clip"><span className="ss-sheen" /></span>
            </span>
            <span className="ss-bar-rim" />
          </div>

          {sc.results.map((r, i) => <Card key={r.title} title={r.title} url={r.url} slot={i + 1} letter={r.title[0]} />)}
          <Card title={sc.brand.title} url={sc.brand.url} slot={0} brand letter="" />

          {sc.nodes.map((label, i) => (
            <div key={label} className="ss-node" style={{ ...(NODES[i].side < 0 ? { left: NODES[i].x } : { right: 0 }), top: NODES[i].y, transform: `translate3d(0,0,${NODES[i].z}px)` }}>
              <span className={`ss-node-in ss-glass${i === 3 ? ' ss-node--gold' : ''}`}>
                <svg viewBox="0 0 24 24" width="20" height="20" focusable="false"><path d={ICONS[i]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <b>{label}</b>
              </span>
            </div>
          ))}

          <svg className="ss-fib" viewBox={`0 0 ${W} ${H}`} width={W} height={H} focusable="false" style={{ transform: 'translateZ(54px)' }}>
            {NODES.map((n, i) => { const f = fibre(n, endY(0)); return (
              <g key={i}>
                <path className="ss-fglow" d={f.d} /><path className="ss-fcore" d={f.d} /><path className="ss-pulse" pathLength="100" d={f.d} />
                <circle className="ss-fstart" r="3" cx={f.sx} cy={f.sy} /><circle className="ss-fend" r="4.5" cx={f.ex} cy={f.ey} />
              </g>); })}
          </svg>
        </div></div>
      </div>
    </div>
  );
}
