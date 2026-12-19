import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import ServiceSection from './ServiceSection.jsx';
import { PLATES } from './aura-ui.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { whenRevealed } from '../../lib/preloader.js';
import { MOBILE_APP_CONTENT as C } from '../../data/mobile-app-content.js';
import './aura.css';
import './mobile-hero.css';

// Mobile App Development hero, "The App Genesis": an exploded view of AURA (a fictional demo app) in CSS 3D.
// Seven slabs in one three-quarter scene: the phone body, six layers (L1 interface and L2 navigation sit in front and ARE the screen; L3 logic, L4 API,
// L5 data and L6 security sit behind it). One number, --ex (0 assembled .. 1 exploded), drives every offset and opacity in CSS, so the entrance, the hover and
// the button are all the same tween. Entrance (~3.7 s, once, after the preloader reveal): A body materialises, B layers fan out, C components assemble,
// D layers converge, E the phone settles into its three-quarter pose. Afterwards: pointer parallax (fine pointer, wide screens, on screen and visible only),
// a restrained hover explode (to 0.55), and an "Explode layers" toggle button (to 1, reversible). No loops, no canvas, no WebGL.
export default function MobileHero({ hero }) {
  const reduced = useReducedMotion(), root = useRef(null), stage = useRef(null), scene = useRef(null), exp = useRef(false);
  const [open, setOpen] = useState(false);
  const L = C.hero.layers;

  const to = (v, d = 0.9) => { const s = scene.current; if (!s) return; if (reduced) s.style.setProperty('--ex', v); else gsap.to(s, { '--ex': v, duration: d, ease: 'power3.inOut', overwrite: 'auto' }); };
  const toggle = () => { const n = !open; setOpen(n); exp.current = n; to(n ? 1 : 0, 1); };

  useLayoutEffect(() => {
    if (reduced) return undefined;
    const el = stage.current, sc = scene.current, q = gsap.utils.selector(el);
    let tl = null, dead = false, on = false, lastIn = false;
    const ctx = gsap.context(() => {
      gsap.set(sc, { '--ex': 0, '--pv': 0, '--ry': -8, '--rx': 3 });
      gsap.set(q('.ap-body'), { autoAlpha: 0, scale: 0.9 });
      gsap.set(q('.ap-c'), { autoAlpha: 0, y: 6 });
      whenRevealed(() => {
        if (dead) return;
        tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
          .to(q('.ap-body'), { autoAlpha: 1, scale: 1, duration: 0.9 }, 0)                                                  // A
          .to(sc, { '--ry': -28, '--rx': 10, duration: 3.7, ease: 'power2.out' }, 0)                                        // E (runs through; settles last)
          .to(sc, { '--ex': 1, duration: 0.9, ease: 'power3.inOut' }, 0.8)                                                   // B fan out
          .to(sc, { '--pv': 1, duration: 0.6, ease: 'power2.out' }, 0.8)
          .to(q('.ap-c'), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.03 }, 1.7)                                         // C assemble
          .to(sc, { '--ex': 0, duration: 0.9, ease: 'power3.inOut' }, 2.7);                                                   // D converge
      });
    }, el);

    const wide = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    const px = gsap.quickTo(sc, '--px', { duration: 0.8, ease: 'power3.out' }), py = gsap.quickTo(sc, '--py', { duration: 0.8, ease: 'power3.out' });
    const move = (e) => { const b = el.getBoundingClientRect(); px(((e.clientX - b.left) / b.width - 0.5) * 8); py(-((e.clientY - b.top) / b.height - 0.5) * 6); };
    const hover = (v) => () => { if (!exp.current && wide.matches && !document.hidden) gsap.to(sc, { '--ex': v, duration: 0.7, ease: 'power3.out', overwrite: 'auto' }); };
    const hin = hover(0.55), hout = hover(0);
    const enable = () => { if (on || !wide.matches) return; on = true; root.current.addEventListener('pointermove', move); el.addEventListener('pointerenter', hin); el.addEventListener('pointerleave', hout); };
    const disable = () => { if (!on) return; on = false; root.current.removeEventListener('pointermove', move); el.removeEventListener('pointerenter', hin); el.removeEventListener('pointerleave', hout); px(0); py(0); };
    const vis = () => (document.hidden ? disable() : lastIn && enable());
    const io = new IntersectionObserver(([en]) => { lastIn = en.isIntersecting; if (lastIn && !document.hidden) enable(); else disable(); });
    io.observe(el); document.addEventListener('visibilitychange', vis);
    return () => { dead = true; io.disconnect(); document.removeEventListener('visibilitychange', vis); disable(); tl?.kill(); ctx.revert(); };
  }, [reduced]);

  return (
    <ServiceSection className="sv-hero sv-hero--long ap" ref={root} aria-labelledby="sv-h1">
      <div className="sv-hero-copy ap-copy">
        <p className="sv-eyebrow">{hero.eyebrow}</p>
        <h1 id="sv-h1">{hero.h1}</h1>
        {hero.paragraphs.map((t) => <p key={t} className="sv-hero-text">{t}</p>)}
        <p className="sv-hero-ctas">
          <Link className="btn pri sv-cta" to="/#contact">{hero.ctas.primary}</Link>
          <Link className="btn ghost sv-cta" to="/#contact">{hero.ctas.secondary}</Link>
        </p>
      </div>

      <figure className="ap-fig">
        <div className="ap-stage" ref={stage} role="img" aria-label={C.meta.alts.hero}>
          <div className="ap-scene" ref={scene}>
            <div className="ap-phone">
              <div className="ap-body"><i className="ap-edge e1" /><i className="ap-edge e2" /><i className="ap-edge e3" /><i className="ap-btn" /><i className="ap-isl" /></div>
              {PLATES.map(({ k, C: Plate }, i) => (
                <div key={k} className={`ap-plate ap-p-${k}`} style={{ '--i': i }}>
                  <Plate />
                  <span className="ap-tag"><b>{L[i].no}</b>{L[i].name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="ap-ctl">
          <button type="button" className="btn ghost ap-toggle" aria-pressed={open} onClick={toggle}>{open ? 'Assemble layers' : 'Explode layers'}</button>
          <p className="ap-note">{C.hero.demoNote}</p>
        </div>
        <ol className="ap-layers">{L.map((l) => <li key={l.no}><b>{l.no}</b><strong>{l.name}</strong><span>{l.text}</span></li>)}</ol>
      </figure>
    </ServiceSection>
  );
}
