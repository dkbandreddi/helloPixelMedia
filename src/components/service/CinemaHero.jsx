import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import ServiceSection from './ServiceSection.jsx';
import { Camera } from './cine-art.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { whenRevealed } from '../../lib/preloader.js';
import { CINEMA_CONTENT as C } from '../../data/cinema-content.js';
import { CINEMA_MEDIA as M } from '../../data/cinema-media.js';
import './cinema.css';

// Cinematic Video Production hero, "The Optical Genesis": an original conceptual cinema camera drawn in SVG (no WebGL), its lens separating into six units along one axis.
// Entrance (~4.3 s, once, after the preloader reveal): A the camera emerges, B the lens separates, C the aperture opens and champagne light crosses the optics,
// D three concept frames appear, E the units converge into the assembled camera. Afterwards: a small pointer parallax (fine pointer, wide screens, on screen,
// tab visible) and an optional "Explore the Lens" toggle that slides the same units apart and back. No loops, no rotation, no scroll hijack.
// Reduced motion: the finished, assembled camera with its frames, static; the toggle still works, instantly.
const FRAMES = [{ left: 70.7, top: 4.4 }, { left: 68.4, top: 35.2 }, { left: 71.1, top: 65.9 }];
const LINKS = ['M538 206C584 206 596 94 636 94', 'M538 206C566 206 590 260 616 260', 'M538 206C580 206 596 426 640 426'];

export default function CinemaHero({ hero }) {
  const reduced = useReducedMotion(), root = useRef(null), box = useRef(null), svg = useRef(null);
  const ctl = useRef({ ex: null, ready: false }), [open, setOpen] = useState(false), [ready, setReady] = useState(reduced);

  useLayoutEffect(() => {
    const el = box.current, q = gsap.utils.selector(el);
    const units = q('.cv-el');
    let tl = null, dead = false, on = false, lastIn = false;
    const c = ctl.current;
    c.ex = null; c.ready = reduced;
    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.set(q('.cv-body, .cv-rod, .cv-sensor, .cv-el'), { autoAlpha: 0 });
        gsap.set(q('.cv-beam, .cv-link'), { opacity: 0 });
        gsap.set(q('.cv-frame'), { autoAlpha: 0, y: 12, scale: 0.94 });
        gsap.set(q('.cv-blades'), { transformOrigin: '0 0', scale: 1.1 });
        gsap.set(q('.cv-ap-glow'), { opacity: 0.2 });
        whenRevealed(() => {
          if (dead) return;
          const away = { x: (i, t) => +t.dataset.dx, y: (i, t) => +t.dataset.dy };
          tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => { c.ready = true; setReady(true); } })
            .to(q('.cv-body, .cv-rod, .cv-sensor'), { autoAlpha: 1, duration: 0.9 }, 0)                                        // A first light
            .to(units, { autoAlpha: 1, duration: 0.7, stagger: 0.05 }, 0.2)
            .to(units, { ...away, duration: 0.9, ease: 'power3.inOut', stagger: 0.05 }, 1.1)                                    // B optical genesis
            .to(q('.cv-blades'), { scale: 1.6, rotation: -14, duration: 0.6 }, 1.8)                                              // C the aperture
            .to(q('.cv-ap-glow'), { opacity: 1, duration: 0.6 }, 1.8)
            .to(q('.cv-beam'), { opacity: 1, duration: 0.6, ease: 'power1.inOut' }, 1.9)
            .to(q('.cv-link'), { opacity: 1, duration: 0.5 }, 2.3)
            .to(q('.cv-frame'), { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.18 }, 2.4)                           // D the frames
            .to(units, { x: 0, y: 0, duration: 1.0, ease: 'power3.inOut', stagger: { each: 0.04, from: 'end' } }, 3.2)       // E assembly
            .to(q('.cv-beam'), { opacity: 0, duration: 0.5 }, 3.2)
            .to(q('.cv-blades'), { scale: 1.1, rotation: 0, duration: 0.6, ease: 'power2.inOut' }, 3.4)
            .to(q('.cv-ap-glow'), { opacity: 0.2, duration: 0.6 }, 3.4);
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
    return () => { dead = true; io.disconnect(); document.removeEventListener('visibilitychange', vis); disable(); tl?.kill(); c.ex?.kill(); ctx.revert(); };
  }, [reduced]);

  // the explore toggle: one reversible timeline built the first time it is used (after the entrance has settled), so it never fights the entrance
  useEffect(() => {
    const c = ctl.current; if (!c.ready) return;
    const el = box.current, q = gsap.utils.selector(el);
    if (!c.ex) {
      c.ex = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } })
        .to(q('.cv-el'), { x: (i, t) => +t.dataset.dx, y: (i, t) => +t.dataset.dy, duration: 0.9, stagger: 0.05 }, 0)
        .to(q('.cv-blades'), { scale: 1.6, rotation: -14, duration: 0.7 }, 0.3)
        .to(q('.cv-beam'), { opacity: 0.9, duration: 0.6 }, 0.4);
    }
    if (reduced) c.ex.progress(open ? 1 : 0); else if (open) c.ex.play(); else c.ex.reverse();
  }, [open, reduced, ready]);

  return (
    <ServiceSection className="sv-hero sv-hero--long cvh" ref={root} aria-labelledby="sv-h1">
      <div className="sv-hero-copy cvh-copy">
        <p className="sv-eyebrow">{hero.eyebrow}</p>
        <h1 id="sv-h1">{hero.h1}</h1>
        {hero.paragraphs.map((t) => <p key={t} className="sv-hero-text">{t}</p>)}
        <p className="sv-hero-ctas">
          <Link className="btn pri sv-cta" to="/#contact">{hero.ctas.primary}</Link>
          <Link className="btn ghost sv-cta" to="/#contact">{hero.ctas.secondary}</Link>
        </p>
      </div>

      <figure className="cv-fig">
        <div className="cv-stage" role="img" aria-label={C.meta.alts.hero}>
          <div className="cv-box" ref={box}>
            <div className="cv-scene" aria-hidden="true">
              <svg ref={svg} viewBox="0 0 900 540" focusable="false">
                <g className="cv-par"><Camera /></g>
                <g className="cv-links">{LINKS.map((d) => <path key={d} className="cv-link" d={d} />)}</g>
              </svg>
            </div>
            <ol className="cv-frames" aria-hidden="true">
              {M.hero.map((f, i) => (
                <li key={f.kind} className="cv-frame" style={{ '--l': `${FRAMES[i].left}%`, '--t': `${FRAMES[i].top}%` }}>
                  <img src={f.sm} srcSet={`${f.sm} 640w, ${f.src} 1280w`} sizes="(min-width: 1024px) 18vw, 30vw" width="640" height="360" alt="" decoding="async" />
                  <span>{f.kind}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <button type="button" className="cv-explore btn ghost" aria-pressed={open} disabled={!ready} onClick={() => setOpen((v) => !v)}>
          {open ? C.hero.explore.off : C.hero.explore.on}
        </button>
        <p className="cv-note">Optical path, front to back: {C.hero.labels.join(', ')}. {C.hero.demoNote}</p>
      </figure>
    </ServiceSection>
  );
}
