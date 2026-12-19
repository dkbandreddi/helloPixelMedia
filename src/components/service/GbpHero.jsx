import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import ServiceSection from './ServiceSection.jsx';
import { Defs, Platform, Prism, Ring, Pin, iso } from './gbp-art.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { whenRevealed } from '../../lib/preloader.js';
import { GBP_CONTENT as C } from '../../data/gbp-content.js';
import './gbp.css';

// Google Business Profile hero, "The Discovery Engine": the Obsidian City, an original isometric scale model drawn in SVG (no WebGL, no map data).
// Eleven buildings on nine lots; the centre one is the business. Entrance (~4 s, once, after the preloader reveal):
// A platform, B buildings rise street by street, C search bar and the central business lights up, D location marker and profile card, E champagne routes.
// Afterwards only a small pointer parallax (fine pointer, wide screens, on screen and visible). No loops. Reduced motion: the finished scene, static.
const CITY = [
  { id: 'a1', x: 0.2, y: 0.2, w: 1.5, d: 1.5, h: 46, tone: 'b' }, { id: 'a2', x: 1.2, y: 0.25, w: 0.45, d: 0.6, h: 30, tone: 'c' },
  { id: 'b', x: 2.9, y: 0.25, w: 1.2, d: 1.5, h: 62, tone: 'a', tier: { x: 3.2, y: 0.55, w: 0.6, d: 0.85, h: 14 } },
  { id: 'c', x: 5.25, y: 0.25, w: 1.5, d: 1.5, h: 34, tone: 'c' },
  { id: 'd', x: 0.25, y: 3.0, w: 1.45, d: 1.1, h: 46, tone: 'a' },
  { id: 'e', x: 5.25, y: 3.0, w: 1.5, d: 1.1, h: 40, tone: 'b' },
  { id: 'f1', x: 0.2, y: 5.3, w: 0.9, d: 1.5, h: 76, tone: 'b', tier: { x: 0.33, y: 5.45, w: 0.64, d: 0.9, h: 16 } }, { id: 'f2', x: 1.2, y: 5.4, w: 0.5, d: 0.6, h: 28, tone: 'c' },
  { id: 'g', x: 2.9, y: 5.3, w: 1.2, d: 1.5, h: 34, tone: 'c' },
  { id: 'h', x: 5.25, y: 5.3, w: 1.5, d: 1.5, h: 48, tone: 'a', tier: { x: 5.6, y: 5.65, w: 0.8, d: 0.8, h: 16 } },
].sort((a, b) => a.x + a.w + a.y + a.d - (b.x + b.w + b.y + b.d));
const BIZ = { id: 'biz', x: 2.95, y: 2.95, w: 1.1, d: 1.1, h: 104, tone: 'a', p: 0.9, lit: 'gb-lit gb-biz-lit', tier: { x: 3.2, y: 3.2, w: 0.6, d: 0.6, h: 34 } };
// customer routes: out of the central lot onto the streets, then to the platform's four edges; each ends at a labelled destination
const ROUTES = [
  { p: [[3.5, 4.05], [3.5, 4.7], [4.7, 4.7], [4.7, 7]], label: 'Directions' },
  { p: [[3.5, 4.05], [3.5, 4.7], [2.3, 4.7], [2.3, 7]], label: 'Call' },
  { p: [[3.5, 2.95], [3.5, 2.3], [2.3, 2.3], [2.3, 0]], label: 'Search', side: 'l' },
  { p: [[3.5, 2.95], [3.5, 2.3], [4.7, 2.3], [4.7, 0]], label: 'Website' },
];
const route = (r) => r.p.map((p, i) => `${i ? 'L' : 'M'}${iso(...p).map((n) => n.toFixed(1)).join(' ')}`).join('');
const [px0, py0] = iso(3.5, 3.5, 138);
const dest = (r) => { const [x, y] = iso(...r.p[r.p.length - 1]); return { left: `${(((x - 30) / 460) * 100).toFixed(1)}%`, top: `${(((y - 40) / 400) * 100).toFixed(1)}%` }; };

export default function GbpHero({ hero }) {
  const reduced = useReducedMotion(), root = useRef(null), stage = useRef(null), scene = useRef(null);

  useLayoutEffect(() => {
    if (reduced) return undefined;
    const el = stage.current, q = gsap.utils.selector(el);
    let tl = null, dead = false, on = false, lastIn = false;
    const ctx = gsap.context(() => {
      gsap.set(q('.gb-plat'), { autoAlpha: 0, y: 14 });
      gsap.set(q('.gb-b'), { scaleY: 0.001, autoAlpha: 0, transformOrigin: '50% 100%', transformBox: 'fill-box' });
      gsap.set(q('.gb-biz-lit'), { opacity: 0 });
      gsap.set(q('.gb-ring'), { autoAlpha: 0 });
      gsap.set(q('.gb-search, .gb-card'), { autoAlpha: 0, y: 12 });
      gsap.set(q('.gb-pin-wrap'), { autoAlpha: 0, y: -34 });
      gsap.set(q('.gb-route'), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(q('.gb-dest'), { autoAlpha: 0, y: 6 });
      gsap.set(q('.gb-node'), { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
      whenRevealed(() => {
        if (dead) return;
        tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
          .to(q('.gb-plat'), { autoAlpha: 1, y: 0, duration: 0.8 }, 0)                                                          // A
          .to(q('.gb-b'), { scaleY: 1, autoAlpha: 1, duration: 0.55, stagger: 0.06 }, 0.8)                                        // B
          .to(q('.gb-search'), { autoAlpha: 1, y: 0, duration: 0.6 }, 1.6)                                                        // C
          .to(q('.gb-ring'), { autoAlpha: 1, duration: 0.6, stagger: 0.12 }, 1.7)
          .to(q('.gb-biz-lit'), { opacity: 1, duration: 0.7, ease: 'power1.inOut' }, 1.8)
          .to(q('.gb-pin-wrap'), { autoAlpha: 1, y: 0, duration: 0.7, ease: 'back.out(1.4)' }, 2.4)                              // D
          .to(q('.gb-card'), { autoAlpha: 1, y: 0, duration: 0.7 }, 2.6)
          .to(q('.gb-route'), { strokeDashoffset: 0, duration: 0.8, stagger: 0.1, ease: 'power2.inOut' }, 3.2)                    // E
          .to(q('.gb-node'), { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.1 }, 3.7)
          .to(q('.gb-dest'), { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.1 }, 3.7);
      });
    }, el);

    const wide = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    const s = scene.current, qx = gsap.quickTo(s, '--px', { duration: 0.9, ease: 'power3.out' }), qy = gsap.quickTo(s, '--py', { duration: 0.9, ease: 'power3.out' });
    const move = (e) => { const b = el.getBoundingClientRect(); qx((e.clientX - b.left) / b.width - 0.5); qy((e.clientY - b.top) / b.height - 0.5); };
    const enable = () => { if (on || !wide.matches) return; on = true; root.current.addEventListener('pointermove', move); };
    const disable = () => { if (!on) return; on = false; root.current.removeEventListener('pointermove', move); qx(0); qy(0); };
    const vis = () => (document.hidden ? disable() : lastIn && enable());
    const io = new IntersectionObserver(([en]) => { lastIn = en.isIntersecting; if (lastIn && !document.hidden) enable(); else disable(); });
    io.observe(el); document.addEventListener('visibilitychange', vis);
    return () => { dead = true; io.disconnect(); document.removeEventListener('visibilitychange', vis); disable(); tl?.kill(); ctx.revert(); };
  }, [reduced]);

  return (
    <ServiceSection className="sv-hero sv-hero--long gbh" ref={root} aria-labelledby="sv-h1">
      <div className="sv-hero-copy gbh-copy">
        <p className="sv-eyebrow">{hero.eyebrow}</p>
        <h1 id="sv-h1">{hero.h1}</h1>
        {hero.paragraphs.map((t) => <p key={t} className="sv-hero-text">{t}</p>)}
        <p className="sv-hero-ctas">
          <Link className="btn pri sv-cta" to="/#contact">{hero.ctas.primary}</Link>
          <Link className="btn ghost sv-cta" to="/#contact">{hero.ctas.secondary}</Link>
        </p>
      </div>

      <figure className="gb-fig">
        <div className="gb-stage" ref={stage} role="img" aria-label={C.meta.alts.hero}>
          <div className="gb-scene" ref={scene} aria-hidden="true">
            <svg viewBox="30 40 460 400" focusable="false">
              <Defs />
              <g className="gb-par gb-par1"><Platform /><Ring r={1.3} /><Ring r={2.1} />
                {ROUTES.map((r, i) => <path key={`c${i}`} className="gb-route-case" d={route(r)} />)}
                {ROUTES.map((r, i) => <path key={i} className="gb-route" pathLength="1" d={route(r)} />)}
                {ROUTES.map((r, i) => { const [x, y] = iso(...r.p[r.p.length - 1]); return <circle key={i} className="gb-node" cx={x} cy={y} r="4.5" />; })}
              </g>
              <g className="gb-par gb-par2">
                {CITY.filter((b) => b.x + b.y < 5).map((b) => <Prism key={b.id} {...b} />)}
                <Prism {...BIZ} name="gb-cb" front={<BizFront />} />
                {CITY.filter((b) => b.x + b.y >= 5).map((b) => <Prism key={b.id} {...b} />)}
              </g>
              <g className="gb-par gb-par3"><path className="gb-route gb-link" pathLength="1" d={`M${px0 + 20} ${py0 - 48}L332 ${py0 - 44}`} /><circle className="gb-node gb-link" cx="332" cy={py0 - 44} r="3.5" /><g transform={`translate(${px0} ${py0 - 18})`}><g className="gb-pin-wrap"><Pin /></g></g></g>
            </svg>
            {ROUTES.map((r) => <span key={r.label} className={`gb-dest${r.side ? ` gb-dest--${r.side}` : ''}`} style={dest(r)}>{r.label}</span>)}
          </div>
          <div className="gb-search" aria-hidden="true"><i /><span>bakery near me</span></div>
          <div className="gb-card" aria-hidden="true">
            <div className="gb-card-img"><i /><i /><i /></div>
            <b>Business name</b>
            <span className="gb-cat">Business category</span>
            <ul className="gb-acts"><li>Website</li><li>Directions</li><li>Call</li></ul>
            <p className="gb-line"><s /><s className="short" />Open hours</p>
            <p className="gb-line"><s />Reviews from real customers</p>
          </div>
        </div>
        <p className="gb-note">{C.hero.demoNote}</p>
      </figure>
    </ServiceSection>
  );
}

// ground-floor storefront on the two faces the viewer sees: a champagne awning and a lit door
function BizFront() {
  const a = iso(2.95, 4.05, 0);
  return (
    <g>
      <g transform={`matrix(${0.866 * 36} 18 0 -1 ${a[0]} ${a[1]})`}>
        <rect className="gb-glass" x="0.1" y="6" width="0.9" height="22" />
        <rect className="gb-door gb-biz-lit" x="0.45" y="6" width="0.2" height="20" />
        <path className="gb-awning" d="M0.04 30h1.02l-0.06-8h-0.9z" />
      </g>
    </g>
  );
}
