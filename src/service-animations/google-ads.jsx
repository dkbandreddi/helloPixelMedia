// "The Conversion Engine": the Google Ads hero scene. CSS 3D + SVG + GSAP, no canvas, no WebGL, no media. Loaded only on /services/google-ads.
// Authored on a 500x600 grid (viewBox units). CSS maps one unit to --u = 100cqw/500, so geometry scales with the figure while text keeps a readable minimum
// size (it does not shrink with the stage). The markup IS the final resting composition: with reduced motion, or if GSAP never runs, that is what shows.
// Lifecycle: one gsap.context + one IntersectionObserver + one visibilitychange and two pointer listeners (AbortController). The entrance is one paused
// timeline that plays once, only while the scene is revealed, on screen and the tab visible. After it ends nothing runs: the only later motion is a single
// ~0.8 s pulse on a fibre when a fine pointer enters a channel capsule. No requestAnimationFrame of our own.
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { whenRevealed } from '../lib/preloader.js';
import { REVEAL } from '../lib/reveal.js';
import './google-ads.css';

const W = 500, H = 600, CAP_W = 104, CAP_H = 64, OUT_W = 118, OUT_H = 56, OUT_Y = 522, NECK_Y = 462;
const CH = [{ x: 21, y: 28, z: 26 }, { x: 139, y: 8, z: 38 }, { x: 257, y: 8, z: 38 }, { x: 375, y: 28, z: 26 }]; // channel capsules (top-left, elevation)
const OUT = [{ x: 59 }, { x: 191 }, { x: 323 }];                                                                    // outcome capsules
const RINGS = [{ cy: 196, rx: 200, ry: 40 }, { cy: 292, rx: 150, ry: 30 }, { cy: 380, rx: 104, ry: 21 }, { cy: 456, rx: 60, ry: 14 }];
const ICONS = [
  <g key="s"><circle cx="10.5" cy="10.5" r="6" /><path d="M15.2 15.2L21 21" /></g>,
  <g key="d"><path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 16l5-4 4 3 3-2 6 4" /></g>,
  <g key="p"><path d="M6 8h12l1 12H5zM9 8a3 3 0 016 0" /></g>,
  <g key="y"><path d="M3 8a3 3 0 013-3h12a3 3 0 013 3v8a3 3 0 01-3 3H6a3 3 0 01-3-3z" /><path d="M10 9.5v5l4.5-2.5z" /></g>,
];
const TINT = ['#c4b5fd', '#93c5fd', '#f4b740', '#fda4af']; // one quiet accent per channel icon; the capsules themselves stay lavender glass

// fibres: 4 inbound (capsule bottom -> inside the top rim) then 3 outbound (neck -> outcome capsule top)
const fibres = [
  ...CH.map((c) => { const sx = c.x + CAP_W / 2, sy = c.y + CAP_H, ex = 250 + (sx - 250) * 0.5, ey = RINGS[0].cy; return { sx, sy, ex, ey, d: `M${sx} ${sy}C${sx} ${sy + 56} ${ex} ${ey - 64} ${ex} ${ey}`, out: false }; }),
  ...OUT.map((o) => { const ex = o.x + OUT_W / 2; return { sx: 250, sy: NECK_Y, ex, ey: OUT_Y, d: `M250 ${NECK_Y}C250 ${NECK_Y + 30} ${ex} ${OUT_Y - 32} ${ex} ${OUT_Y}`, out: true }; }),
];

// one band of the funnel: the front face between ring i and ring i+1
const band = (a, b) => `M${250 - a.rx} ${a.cy}L${250 - b.rx} ${b.cy}A${b.rx} ${b.ry} 0 0 0 ${250 + b.rx} ${b.cy}L${250 + a.rx} ${a.cy}A${a.rx} ${a.ry} 0 0 1 ${250 - a.rx} ${a.cy}Z`;
const ell = (r) => `M${250 - r.rx} ${r.cy}A${r.rx} ${r.ry} 0 1 0 ${250 + r.rx} ${r.cy}A${r.rx} ${r.ry} 0 1 0 ${250 - r.rx} ${r.cy}Z`;
const N = 12, SPREAD = 0.35; // particles (bounded) and how much of the run their start times are spread over
const jitter = (k) => ((k * 53) % 11) / 5 - 1; // deterministic -1..1

export default function ConversionEngine({ service }) {
  const root = useRef(null);
  const sc = service.hero.scene;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const ac = new AbortController();
    let dead = false, inView = false, shown = false, done = false, tl = null, io = null, hot = null;

    const ctx = gsap.context(() => {
      const caps = $$('.ga-ch'), outs = $$('.ga-out'), rings = $$('.ga-ring'), bands = [...$$('.ga-band'), $('.ga-edge'), $('.ga-inner')], labels = $$('.ga-stage'), fg = $$('.ga-fib g'), pulses = $$('.ga-pulse');
      const dots = $$('.ga-dot'), cores = $$('.ga-fcore'), fibSvg = $('.ga-fib'), glow = $('.ga-glow'), pr = $('.ga-parts');
      const lens = cores.map((c) => c.getTotalLength());

      gsap.set(caps, { opacity: 0, y: -16, scale: 0.92, transformOrigin: '50% 50%' });
      gsap.set(outs, { opacity: 0, y: 14, '--lit': 0 });
      gsap.set(rings, { opacity: 0, y: -22, transformOrigin: '50% 50%' });
      gsap.set(bands, { opacity: 0 }); gsap.set(labels, { opacity: 0 }); gsap.set(glow, { opacity: 0 });
      gsap.set(fg, { '--fo': 0 }); gsap.set(pulses, { opacity: 0 }); gsap.set(pr, { opacity: 0 });

      // a particle's position at progress p (0..1): first along its channel's fibre, then down the funnel while its spread collapses toward the neck
      const at = (k, p) => {
        const c = k % 4, f = fibres[c], j = jitter(k);
        if (p < 0.28) { const pt = cores[c].getPointAtLength(lens[c] * (p / 0.28)); return [pt.x, pt.y]; }
        const q = (p - 0.28) / 0.72, e = q * q * (3 - 2 * q);
        const x0 = f.ex + j * 22, x = x0 + (250 + j * 5 - x0) * e + Math.sin(q * 6 + k) * (1 - e) * 9;
        return [x, f.ey + (NECK_Y - f.ey) * q];
      };
      const parts = $$('.ga-part');
      const move = (t) => parts.forEach((n, k) => {
        const p = Math.min(1, Math.max(0, (t - (k / (N - 1)) * SPREAD) / (1 - SPREAD))), [x, y] = at(k, p);
        n.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); n.style.opacity = p <= 0 || p >= 1 ? 0 : Math.min(1, p * 8, (1 - p) * 6);
      });
      move(0);
      const run = { t: 0 };

      tl = gsap.timeline({ paused: true, delay: REVEAL.lead, defaults: { ease: 'power3.out' } });
      // 0.0-0.6 channel capsules
      tl.to(caps, { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.08 }, 0)
      // 0.6-1.5 funnel layers assemble top to bottom
        .to(glow, { opacity: 1, duration: 0.9 }, 0.6)
        .to(rings, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: 'expo.out' }, 0.6)
        .to(bands, { opacity: 1, duration: 0.55, stagger: 0.12 }, 0.7)
        .to(labels, { opacity: 1, duration: 0.4, stagger: 0.1 }, 0.95)
        .to(outs, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, 1.0)
      // 1.5-2.3 inbound fibres light, a pulse runs down each
        .to(fg.slice(0, 4), { '--fo': 1, duration: 0.4, stagger: 0.1, ease: 'power1.out' }, 1.5);
      pulses.slice(0, 4).forEach((p, i) => tl.set(p, { opacity: 1, strokeDashoffset: 6 }, 1.6 + i * 0.1).to(p, { strokeDashoffset: -100, duration: 0.7, ease: 'power1.inOut' }, 1.6 + i * 0.1).set(p, { opacity: 0 }, 2.3 + i * 0.1));
      // 2.3-3.5 a small group of particles travels through the funnel
      tl.set(pr, { opacity: 1 }, 2.3).to(run, { t: 1, duration: 1.2, ease: 'none', onUpdate: () => move(run.t) }, 2.3).set(pr, { opacity: 0 }, 3.55);
      // 3.5-4.5 Leads, Calls, Sales light in turn; the outbound fibres and a final pulse follow
      outs.forEach((o, i) => {
        const t0 = 3.5 + i * 0.3;
        tl.to(fg[4 + i], { '--fo': 1, duration: 0.3 }, t0).set(pulses[4 + i], { opacity: 1, strokeDashoffset: 6 }, t0).to(pulses[4 + i], { strokeDashoffset: -100, duration: 0.5, ease: 'power1.inOut' }, t0).set(pulses[4 + i], { opacity: 0 }, t0 + 0.5)
          .to(o, { '--lit': 1, duration: 0.45, ease: 'power2.out' }, t0 + 0.3).to(o, { '--lit': 0.55, duration: 0.8, ease: 'power1.inOut' }, t0 + 0.8);
      });
      // settle: fibres to a calm glow (the CSS resting values)
      tl.to(fg, { '--fo': 0.6, duration: 1, ease: 'power1.inOut' }, 4.6).call(() => { done = true; }, null, 5.0);

      // hover (fine pointers only; touch never depends on it): the channel's own fibre brightens and one pulse runs to the funnel
      const fire = (i) => { if (!done) return; gsap.fromTo(pulses[i], { strokeDashoffset: 6, opacity: 1 }, { strokeDashoffset: -100, duration: 0.8, ease: 'power1.inOut', overwrite: true, onComplete: () => gsap.set(pulses[i], { opacity: 0 }) }); };
      if (fine) {
        el.addEventListener('pointerover', (e) => {
          if (e.pointerType === 'touch') return;
          const n = e.target.closest?.('.ga-ch'), i = n ? caps.indexOf(n) : -1, g = i < 0 ? null : fg[i];
          if (g === hot) return;
          hot?.classList.remove('is-hot'); hot = g; if (g) { g.classList.add('is-hot'); fire(i); }
        }, { passive: true, signal: ac.signal });
        el.addEventListener('pointerleave', () => { hot?.classList.remove('is-hot'); hot = null; }, { signal: ac.signal });
      }
    }, el);

    // play only while it can be seen: revealed + on screen + tab visible; pause otherwise, resume where it stopped
    const sync = () => { if (!tl) return; if (shown && inView && !document.hidden) tl.play(); else tl.pause(); };
    whenRevealed(() => { shown = !dead; sync(); });
    io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.25 });
    io.observe(el);
    document.addEventListener('visibilitychange', sync, { signal: ac.signal });
    return () => { dead = true; tl?.kill(); ac.abort(); io.disconnect(); ctx.revert(); };
  }, []);

  const u = (n) => `calc(var(--u) * ${n})`;
  return (
    <div className="ga" ref={root}>
      <div className="ga-base" aria-hidden="true">
        <div className="ga-glow" />
        {/* three funnel layers at different depths: interior, glass surfaces, rims + stage labels */}
        <svg className="ga-L ga-back" viewBox={`0 0 ${W} ${H}`} focusable="false"><path d={ell(RINGS[0])} className="ga-inner" /></svg>
        <svg className="ga-L ga-faces" viewBox={`0 0 ${W} ${H}`} focusable="false">
          <defs><linearGradient id="ga-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c4b5fd" stopOpacity=".34" /><stop offset=".5" stopColor="#8b5cf6" stopOpacity=".16" /><stop offset="1" stopColor="#592da0" stopOpacity=".3" /></linearGradient></defs>
          {RINGS.slice(0, 3).map((r, i) => <path key={i} className="ga-band" d={band(r, RINGS[i + 1])} fill="url(#ga-g)" />)}
          <path className="ga-edge" d={`M50 196L190 456M450 196L310 456`} />
        </svg>
        <svg className="ga-L ga-rims" viewBox={`0 0 ${W} ${H}`} focusable="false">
          {RINGS.map((r, i) => <g key={i} className="ga-ring"><path d={ell(r)} className="ga-rim" /><ellipse cx="250" cy={r.cy + 5} rx={r.rx - 2} ry={r.ry} className="ga-rim2" /></g>)}
        </svg>
        {sc.stages.map((t, i) => <span key={t} className="ga-stage" style={{ left: '50%', top: u(RINGS[i].cy + (i === 0 ? 4 : 2)) }}>{t}</span>)}

        <svg className="ga-L ga-fib" viewBox={`0 0 ${W} ${H}`} focusable="false">
          {fibres.map((f, i) => (
            <g key={i} className={f.out ? 'is-out' : ''}>
              <path className="ga-fglow" d={f.d} /><path className="ga-fcore" d={f.d} /><path className="ga-pulse" pathLength="100" d={f.d} />
              <circle className="ga-dot" cx={f.ex} cy={f.ey} r="3.6" />
            </g>
          ))}
        </svg>
        <svg className="ga-L ga-parts" viewBox={`0 0 ${W} ${H}`} focusable="false">
          {Array.from({ length: N }, (_, k) => <circle key={k} className="ga-part" r="3" cx="0" cy="0" style={{ opacity: 0 }} />)}
        </svg>

        {sc.channels.map((t, i) => (
          <div key={t} className="ga-ch" data-i={i} style={{ left: u(CH[i].x), top: u(CH[i].y), width: u(CAP_W), height: u(CAP_H), translate: `0 0 ${u(CH[i].z)}`, '--tint': TINT[i] }}>
            <svg viewBox="0 0 24 24" focusable="false">{ICONS[i]}</svg><b>{t}</b>
          </div>
        ))}
        {sc.outcomes.map((t, i) => (
          <div key={t} className="ga-out" style={{ left: u(OUT[i].x), top: u(OUT_Y), width: u(OUT_W), height: u(OUT_H), translate: `0 0 ${u(22)}` }}><b>{t}</b></div>
        ))}
      </div>
    </div>
  );
}
