import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import ServiceSection from './ServiceSection.jsx';
import { Aura, TvDefs } from './tv-art.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { whenRevealed } from '../../lib/preloader.js';
import { TV_ADS_CONTENT as C } from '../../data/tv-ads-content.js';
import './tv.css';

// TV Commercials & Digital Ads hero, "The Screen Empire": six screens on one platform (CSS 3D, no canvas, no WebGL) all showing the same fictional AURA campaign,
// each composed again for its own shape. Entrance (~4.3 s, once, after the preloader reveal): A the flagship screen lights, B its commercial wipes in, C five more
// screens rise into place, D champagne lines link them and their art appears, E the installation settles into the three-quarter view. Afterwards: a small pointer
// parallax (fine pointer, wide screens, on screen, tab visible) and a row of buttons that dims all but one format. No loops, no rotation, no scroll hijack.
// Reduced motion: the finished installation, static. The artwork and screen order live in tv-art.jsx and tv-ads-content.js (hero.screens).
const FORMAT = { flagship: 'wide', cinema: 'pano', ctv: 'wide', video: 'wide', mobile: 'tall', billboard: 'board' };
const LINKS = ['M490 210C400 210 260 180 140 150', 'M490 210C400 220 260 250 140 275', 'M490 210C580 210 720 180 850 150', 'M490 210C580 220 720 260 850 290', 'M490 210V45'];

export default function TvHero({ hero }) {
  const reduced = useReducedMotion(), root = useRef(null), box = useRef(null), [hl, setHl] = useState(null);
  const S = C.hero.screens;

  useLayoutEffect(() => {
    const el = box.current, q = gsap.utils.selector(el);
    let tl = null, dead = false, on = false, lastIn = false;
    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.set(q('.tv-s'), { autoAlpha: 0 });
        gsap.set(q('.tv-deck'), { autoAlpha: 0 });
        gsap.set(q('.tv-link'), { strokeDashoffset: 1 });
        gsap.set(q('.tv-flagship .tv-glass svg'), { clipPath: 'inset(0 0 100% 0)' });
        gsap.set(q('.tv-slot:not(.tv-flagship) .tv-glass svg'), { autoAlpha: 0 });
        gsap.set(el, { '--sr': 10 });
        whenRevealed(() => {
          if (dead) return;
          tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
            .to(el, { '--sr': 0, duration: 4.2, ease: 'power2.out' }, 0)                                                                          // E the settle runs under everything
            .to(q('.tv-deck'), { autoAlpha: 1, duration: 0.9 }, 0)                                                                                  // A first transmission
            .fromTo(q('.tv-flagship .tv-s'), { y: 24, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9 }, 0.1)
            .to(q('.tv-flagship .tv-glass svg'), { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power2.inOut' }, 0.9)                         // B the commercial
            .fromTo(q('.tv-slot:not(.tv-flagship) .tv-s'), { y: 36, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.22 }, 1.5) // C the expansion
            .to(q('.tv-link'), { strokeDashoffset: 0, duration: 0.9, stagger: 0.12, ease: 'power1.inOut' }, 2.6)                                    // D one story
            .to(q('.tv-slot:not(.tv-flagship) .tv-glass svg'), { autoAlpha: 1, duration: 0.6, stagger: 0.14 }, 2.8);
        });
      }
    }, el);

    const wide = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    const qx = gsap.quickTo(el, '--px', { duration: 0.9, ease: 'power3.out' }), qy = gsap.quickTo(el, '--py', { duration: 0.9, ease: 'power3.out' });
    const move = (e) => { const b = el.getBoundingClientRect(); qx((e.clientX - b.left) / b.width - 0.5); qy((e.clientY - b.top) / b.height - 0.5); };
    const enable = () => { if (on || !wide.matches) return; on = true; root.current.addEventListener('pointermove', move); };
    const disable = () => { if (!on) return; on = false; root.current.removeEventListener('pointermove', move); qx(0); qy(0); };
    const vis = () => (document.hidden ? disable() : lastIn && enable());
    const io = new IntersectionObserver(([en]) => { lastIn = en.isIntersecting; if (lastIn && !document.hidden) enable(); else disable(); });
    io.observe(el); document.addEventListener('visibilitychange', vis);
    return () => { dead = true; io.disconnect(); document.removeEventListener('visibilitychange', vis); disable(); tl?.kill(); ctx.revert(); };
  }, [reduced]);

  return (
    <ServiceSection className="sv-hero sv-hero--long tvh" ref={root} aria-labelledby="sv-h1">
      <div className="sv-hero-copy tvh-copy">
        <p className="sv-eyebrow">{hero.eyebrow}</p>
        <h1 id="sv-h1">{hero.h1}</h1>
        {hero.paragraphs.map((t) => <p key={t} className="sv-hero-text">{t}</p>)}
        <p className="sv-hero-ctas">
          <Link className="btn pri sv-cta" to="/#contact">{hero.ctas.primary}</Link>
          <Link className="btn ghost sv-cta" to="/#contact">{hero.ctas.secondary}</Link>
        </p>
      </div>

      <figure className="tv-fig">
        <TvDefs />
        <div className="tv-stage" role="img" aria-label={C.meta.alts.hero}>
          <div className="tv-box" ref={box}>
            <div className="tv-scene" aria-hidden="true">
              <div className="tv-world">
                <div className="tv-deck"><svg className="tv-links" viewBox="0 0 980 372" focusable="false">{LINKS.map((d) => <path key={d} className="tv-link" d={d} pathLength="1" />)}</svg></div>
                {S.map((s) => (
                  <div key={s.k} className={`tv-slot tv-${s.k}${hl ? (hl === s.k ? ' is-hl' : ' is-dim') : ''}`}>
                    <div className="tv-pos"><div className="tv-s"><div className="tv-glass"><Aura f={FORMAT[s.k]} /></div></div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <p className="tv-keyl" id="tv-keyl">{hero.key}</p>
        <ul className="tv-key" aria-labelledby="tv-keyl">
          {S.map((s, i) => (
            <li key={s.k}><button type="button" aria-pressed={hl === s.k} onClick={() => setHl(hl === s.k ? null : s.k)}><b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b><span>{s.label}</span><i>{s.ratio}</i></button></li>
          ))}
        </ul>
        <p className="tv-note">{hero.demoNote}</p>
      </figure>
    </ServiceSection>
  );
}
