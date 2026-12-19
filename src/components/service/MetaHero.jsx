import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import ServiceSection from './ServiceSection.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { whenRevealed } from '../../lib/preloader.js';
import { META_ADS_CONTENT as C } from '../../data/meta-ads-content.js';
import './meta-hero.css';

// Meta Ads hero: "The Audience Engine". Split editorial layout; the right half is the Meta Precision Core, a conceptual (not literal) picture of how a campaign
// moves from discovery to conversion: three concentric smoked-glass rings (outer Discovery, middle Intelligence, inner Conversion), a central mark, floating
// illustrative ad panels, and champagne pathways into four conversion destinations.
// Tech: plain DOM + CSS 3D + SVG + the site's GSAP. No canvas, no WebGL, no loops. The rings live in one tilted plane; labels and panels are counter-rotated
// "billboards" in that plane, so they read upright. One 3.2 s timeline plays once after the preloader reveal; afterwards only pointer parallax (fine pointer,
// wide screens, only while the hero is on screen and the tab is visible). Reduced motion and phones: the final composition, no tilt, no parallax.
// Everything on the stage is decorative (aria-hidden); the figure carries the alt text and the legend below it is real text.

/* TEMPORARY MARK: a generic infinity ribbon drawn here, NOT the Meta logo. Swap META_MARK for the official / permitted Meta brand asset (keep its proportions,
   and no wording that implies partnership or certification). Single replacement point. */
const META_MARK = (
  <svg className="mh-mark" viewBox="0 0 120 64" focusable="false" aria-hidden="true">
    <defs>
      <linearGradient id="mh-g" x1="0" x2="1"><stop offset="0" stopColor="#8b5cf6" /><stop offset=".5" stopColor="#c4b5fd" /><stop offset="1" stopColor="#d4b77a" /></linearGradient>
    </defs>
    <path d="M60 32C48 12 30 8 20 16 8 26 8 44 20 52c10 8 28 4 40-20 12 24 30 28 40 20 12-8 12-26 0-36-10-8-28-4-40 16z" fill="none" stroke="url(#mh-g)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M60 32C48 12 30 8 20 16" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" transform="translate(0 -2)" />
  </svg>
);

const R = { outer: 34, mid: 23, inner: 12 };                       // ring radii in cqw (units of the stage width)
const at = (r, deg) => ({ '--x': +(r * Math.cos((deg * Math.PI) / 180)).toFixed(2), '--y': +(r * Math.sin((deg * Math.PI) / 180)).toFixed(2) });
const PLACEMENTS = [['Facebook', 76], ['Instagram', 106], ['Messenger', 136], ['Other placements', 166]];
const SIGNALS = [['Audience signals', 188], ['Creative testing', 216], ['Objectives', 324], ['Optimization', 352]];
const DEST = [['Enquiries', -18], ['Messages', -6], ['Website visits', 6], ['Purchases', 18]];   // y positions (cqw) of the conversion stack, right of the core

export default function MetaHero({ hero }) {
  const reduced = useReducedMotion(), root = useRef(null), art = useRef(null);

  useLayoutEffect(() => {
    if (reduced) return undefined;
    const q = gsap.utils.selector(art.current), el = art.current;
    let tl = null, dead = false;
    const ctx = gsap.context(() => {
      gsap.set(q('.mh-core, .mh-ring, .mh-in'), { autoAlpha: 0 });
      gsap.set(q('.mh-core'), { scale: 0.6, y: 10 });
      gsap.set(q('.mh-ring'), { scale: 0.55, rotation: -40 });
      gsap.set(q('.mh-path'), { strokeDashoffset: 1 });
      const play = () => {
        if (dead) return;
        tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
          .to(q('.mh-core'), { autoAlpha: 1, scale: 1, y: 0, duration: 0.8 }, 0)                                                           // 0 - 0.8  core
          .to(q('.mh-ring'), { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.8, stagger: 0.18, ease: 'power3.out' }, 0.8)                // 0.8 - 1.6 rings
          .to(q('.mh-in'), { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.045 }, 1.6)                                       // 1.6 - 2.4 panels + indicators
          .to(q('.mh-path'), { strokeDashoffset: 0, duration: 0.8, stagger: 0.08, ease: 'power2.inOut' }, 2.4);                             // 2.4 - 3.2 champagne light into the destinations
      };
      gsap.set(q('.mh-in'), { y: 14 });
      whenRevealed(play);            // never finishes invisibly under the opening
    }, el);

    // pointer parallax: only on wide fine-pointer screens, only while on screen and visible; the listener exists only then
    const wide = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    let on = false;
    const sc = q('.mh-scene')[0];
    const rx = gsap.quickTo(sc, 'rotationX', { duration: 0.8, ease: 'power3.out' }), ry = gsap.quickTo(sc, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const move = (e) => { const b = el.getBoundingClientRect(); ry(((e.clientX - b.left) / b.width - 0.5) * 9); rx(-((e.clientY - b.top) / b.height - 0.5) * 7); };
    const enable = () => { if (on || !wide.matches) return; on = true; root.current.addEventListener('pointermove', move); };
    const disable = () => { if (!on) return; on = false; root.current.removeEventListener('pointermove', move); rx(0); ry(0); };
    let lastIn = false;
    const vis = () => (document.hidden ? disable() : lastIn && enable());
    const io = new IntersectionObserver(([en]) => { lastIn = en.isIntersecting; if (lastIn && !document.hidden) enable(); else disable(); });
    io.observe(el); document.addEventListener('visibilitychange', vis);
    return () => { dead = true; io.disconnect(); document.removeEventListener('visibilitychange', vis); disable(); tl?.kill(); ctx.revert(); };
  }, [reduced]);

  const alt = C.meta.alts.hero;
  return (
    <ServiceSection className="sv-hero sv-hero--long mh" ref={root} aria-labelledby="sv-h1">
      <div className="sv-hero-copy mh-copy">
        <p className="sv-eyebrow">{hero.eyebrow}</p>
        <h1 id="sv-h1">{hero.h1}</h1>
        {hero.paragraphs.map((t) => <p key={t} className="sv-hero-text">{t}</p>)}
        <p className="sv-hero-ctas">
          <Link className="btn pri sv-cta" to="/#contact">{hero.ctas.primary}</Link>
          <a className="btn ghost sv-cta" href="#conversion-gateway">{hero.ctas.secondary}</a>
        </p>
      </div>

      <figure className="mh-fig">
        <div className="mh-art" ref={art} role="img" aria-label={alt}>
          <div className="mh-scene">
            <div className="mh-plane">
              {/* rings: outer Discovery, middle Intelligence, inner Conversion */}
              <i className="mh-ring mh-r1" /><i className="mh-ring mh-r2" /><i className="mh-ring mh-r3" />
              <svg className="mh-paths" viewBox="-50 -50 100 100" focusable="false">
                {/* champagne pathways: placements -> intelligence -> inner ring -> the four destinations */}
                {PLACEMENTS.map(([, a], i) => { const p = at(R.outer, a), m = at(R.mid, a + (i % 2 ? 22 : -22)); return <path key={a} className="mh-path" pathLength="1" d={`M${p['--x']} ${p['--y']}Q${(p['--x'] + m['--x']) / 2} ${(p['--y'] + m['--y']) / 2 - 3} ${m['--x']} ${m['--y']}`} />; })}
                {SIGNALS.map(([, a]) => { const p = at(R.mid, a); return <path key={a} className="mh-path" pathLength="1" d={`M${p['--x']} ${p['--y']}L${(p['--x'] * 0.5).toFixed(2)} ${(p['--y'] * 0.5).toFixed(2)}`} />; })}
                {DEST.map(([, y]) => <path key={y} className="mh-path mh-path--out" pathLength="1" d={`M${R.inner - 1} ${y * 0.3}C22 ${y * 0.3} 26 ${y} 34 ${y}`} />)}
              </svg>
              <span className="mh-shadow" />
              {PLACEMENTS.map(([t, a]) => <span key={t} className="mh-bb mh-bb--lo" style={{ ...at(R.outer, a), '--z': 3 }}><span className="mh-in mh-pill">{t}</span></span>)}
              {SIGNALS.map(([t, a]) => <span key={t} className="mh-bb mh-bb--lo" style={{ ...at(R.mid, a), '--z': 3 }}><span className="mh-in mh-pill mh-pill--sig">{t}</span></span>)}
              {DEST.map(([t, y]) => <span key={t} className="mh-bb" style={{ '--x': 41, '--y': y, '--z': 5 }}><span className="mh-in mh-pill mh-pill--dest"><i />{t}</span></span>)}
              {/* illustrative creative panels (fictional, no metrics) */}
              <span className="mh-bb" style={{ '--x': -34, '--y': -27, '--z': 14 }}><span className="mh-in mh-panel mh-reel"><b /><i /><u /></span></span>
              <span className="mh-bb" style={{ '--x': -4, '--y': -39, '--z': 11 }}><span className="mh-in mh-panel mh-feed"><s /><b /><i /><u /></span></span>
              <span className="mh-bb" style={{ '--x': 25, '--y': -36, '--z': 15 }}><span className="mh-in mh-panel mh-car"><b /><b /><b /></span></span>
              <span className="mh-bb" style={{ '--x': 43, '--y': -38, '--z': 9 }}><span className="mh-in mh-panel mh-story"><i /></span></span>
              <span className="mh-bb" style={{ '--x': 0, '--y': 0, '--z': 9 }}><span className="mh-core"><span className="mh-halo" />{META_MARK}</span></span>
            </div>
          </div>
        </div>
        <figcaption className="mh-key">
          <ul>
            <li><strong>Discovery</strong><span>Facebook, Instagram, Messenger and other eligible placements</span></li>
            <li><strong>Intelligence</strong><span>Audience signals, creative testing, campaign objectives and optimization</span></li>
            <li><strong>Conversion</strong><span>Enquiries, messaging conversations, website visits and purchases</span></li>
          </ul>
          <p className="mh-note">A conceptual illustration with sample creatives, not client campaigns.</p>
        </figcaption>
      </figure>
    </ServiceSection>
  );
}
