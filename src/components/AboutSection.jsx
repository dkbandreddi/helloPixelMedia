import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AboutParticleScene from './AboutParticleScene.jsx';
import MaskedHeading from './reactbits/MaskedHeading.jsx';
import { aboutParticleConfig as cfg, AUTO_QUERY, cycle, phases, STICKY_QUERY } from '../scene/aboutParticleConfig.js';

gsap.registerPlugin(ScrollTrigger);

const headline = 'Creative minds.\nStrategic thinking.\nMeaningful growth.';
const span = ([a, b]) => ({ duration: b - a });
const arrow = <path d="M7 17 17 7M8 7h9v9" />;

export default function AboutSection() {
  const root = useRef(null);
  const panel = useRef(null);
  const heading = useRef(null);
  // written by the scroll timeline / pointer handlers, read by the particle renderer every frame
  const state = useMemo(() => ({ arrive: 0, assemble: 0, exit: 0 }), []);
  const pointer = useMemo(() => ({ x: 0.5, y: 0.5, on: false }), []);
  const [auto, setAuto] = useState(() => window.matchMedia(AUTO_QUERY).matches);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useLayoutEffect(() => {
    const el = panel.current;
    el.style.setProperty('--spot-i', cfg.spotlight);
    el.style.setProperty('--panel-a', cfg.panelOpacity);
    const mm = gsap.matchMedia();
    mm.add(
      {
        reduce: '(prefers-reduced-motion: reduce)', motion: '(prefers-reduced-motion: no-preference)',
        sticky: STICKY_QUERY, hover: AUTO_QUERY,
      },
      (ctx) => {
        const { reduce, sticky, hover } = ctx.conditions;
        setReduced(!!reduce);
        const q = gsap.utils.selector(root.current);
        if (reduce) {
          // everything visible immediately; sculpture fully assembled and still; no hover effects
          Object.assign(state, { arrive: 1, assemble: 1, exit: 0 });
          gsap.set(el, { '--reveal': 1 });
          return;
        }
        Object.assign(state, { arrive: 0, assemble: 0, exit: 0 });
        setAuto(!!hover);
        const section = root.current;
        if (hover) section.dataset.motion = 'auto'; // CSS: no 290vh pinned stage, the particles no longer follow the scroll
        // Touch-first (scroll-driven) only. Arriving through the header: the logo is already assembled and stays so, then eases back to the
        // scroll-driven state over the next ~500px of manual scrolling. Manual scrolling into the section never sets it.
        const hold = { v: 0, y: 0 };
        const apply = () => {
          if (hold.v <= 0) return;
          hold.v = Math.max(0, 1 - Math.abs(window.scrollY - hold.y) / 500);
          state.arrive = Math.max(state.arrive, hold.v); state.assemble = Math.max(state.assemble, hold.v);
        };
        const onArrive = (e) => { if (e.detail === '#about') { hold.v = 1; hold.y = window.scrollY; apply(); } };
        // Desktop (autonomous): a header click puts the clock at the start of the hold, so the logo is assembled when the section arrives.
        // Skipped when the section is already mostly on screen, so clicking About while reading it never snaps the logo.
        const onStart = (e) => {
          if (e.detail !== '#about') return;
          const r = section.getBoundingClientRect();
          if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) return;
          state.seek = cycle.form;
        };
        if (hover) window.addEventListener('hpm:nav-start', onStart); else window.addEventListener('hpm:nav-arrive', onArrive);
        const cleanup = () => { window.removeEventListener('hpm:nav-arrive', onArrive); window.removeEventListener('hpm:nav-start', onStart); delete section.dataset.motion; };
        const i = () => cfg.entrance;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          // desktop: the text entrance plays once when the section comes into view (no scrub, no pinned scroll length)
          scrollTrigger: hover ? { trigger: root.current, start: 'top 80%', once: true } : {
            trigger: root.current,
            start: sticky ? 'top 90%' : 'top 85%',
            end: sticky ? 'bottom bottom' : 'bottom 55%',
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: apply,
          },
          onUpdate: apply,
        });
        // 1. the panel itself: expanding mask, 0.96 -> 1 scale, a little lift, border and surface fading in
        tl.fromTo(el,
          { clipPath: () => `inset(${12 * i()}% ${8 * i()}% ${12 * i()}% ${8 * i()}% round 28px)`, scale: () => 1 - 0.04 * i(), y: () => 56 * i(), '--reveal': 0 },
          { clipPath: 'inset(0% 0% 0% 0% round 28px)', scale: 1, y: 0, '--reveal': 1, ease: 'power2.out', ...span(phases.entrance) }, phases.entrance[0]);
        // 2. particles. Side-by-side: the sculpture fills the pinned stage, so it follows the section. Stacked (phones, tablets): it sits at the
        //    top of a tall panel that scrolls away long before the section ends, so it follows its own box instead and is assembled by the time
        //    it is fully in view. Scrubbed both ways, so scrolling back up disperses it again.
        if (hover) {
          tl.timeScale(0.45); // the phases are scroll fractions; played on a clock they take ~1.3s
        } else if (sticky) {
          tl.fromTo(state, { arrive: 0 }, { arrive: 1, ...span(phases.arrive) }, phases.arrive[0]);
          tl.fromTo(state, { assemble: 0 }, { assemble: 1, ...span(phases.assemble) }, phases.assemble[0]);
          tl.fromTo(state, { exit: 0 }, { exit: 1, ...span(phases.exit) }, phases.exit[0]);
        } else {
          gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: q('.about-sculpture')[0], start: 'top 98%', end: 'bottom 62%', scrub: 0.6, invalidateOnRefresh: true },
          })
            .fromTo(state, { arrive: 0 }, { arrive: 1, duration: 0.2 }, 0)
            .fromTo(state, { assemble: 0 }, { assemble: 1, duration: 0.8 }, 0.1);
        }
        // 3. text: the label rises through its mask; the headline is a Masked Heading that plays once (never replays on scroll back),
        //    started by this timeline instead of its own observer so there is a single entrance; then paragraph; then CTA
        tl.fromTo(q('.mask-line')[0], { yPercent: 115 }, { yPercent: 0, ease: 'power3.out', ...span(phases.label) }, phases.label[0]);
        tl.call(() => heading.current?.play(), null, phases.line1[0]);
        tl.fromTo(q('.about-lede'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, ease: 'power2.out', ...span(phases.lede) }, phases.lede[0]);
        // the CTA stays focusable while hidden (opacity only); .about-actions:focus-within forces it visible in CSS
        tl.fromTo(q('.about-actions'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, ease: 'power2.out', ...span(phases.cta) }, phases.cta[0]);
        tl.fromTo(q('.about-cta'), { '--ul': 0 }, { '--ul': 1, ease: 'power2.out', ...span(phases.cta) }, phases.cta[0] + 0.03);
        tl.fromTo(q('.about-cta-arrow'), { x: -8, y: 8, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, ease: 'power2.out', ...span(phases.cta) }, phases.cta[0] + 0.05);

        if (!hover) return cleanup;
        // 4. cursor: smooth spotlight + border light (CSS variables) and the particle pointer
        const mx = gsap.quickTo(el, '--mx', { duration: 0.6, ease: 'power3.out' });
        const my = gsap.quickTo(el, '--my', { duration: 0.6, ease: 'power3.out' });
        const spot = gsap.quickTo(el, '--spot', { duration: 0.5, ease: 'power2.out' });
        const sculpt = el.querySelector('.about-sculpture');
        const move = (e) => {
          if (e.pointerType !== 'mouse') return;
          const r = el.getBoundingClientRect(), s = sculpt.getBoundingClientRect();
          mx(e.clientX - r.left); my(e.clientY - r.top); spot(1);
          pointer.x = (e.clientX - s.left) / s.width; pointer.y = (e.clientY - s.top) / s.height; pointer.on = true;
        };
        const leave = () => { spot(0); pointer.on = false; };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        return () => { cleanup(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); pointer.on = false; };
      },
    );
    // direct link to #about: the page is client-rendered, so the browser's own jump can miss; do it once here
    if (window.location.hash === '#about' && window.scrollY === 0) {
      requestAnimationFrame(() => root.current?.scrollIntoView({ behavior: 'instant' }));
    }
    return () => mm.revert();
  }, [state, pointer]);

  return (
    <section className="about" id="about" aria-labelledby="about-title" ref={root}>
      <div className="about-stage">
        <div className="about-panel lg-rim lg--about" ref={panel}>
          <div className="about-surface lg-fill" aria-hidden="true" />
          <div className="about-spot" aria-hidden="true" />
          <AboutParticleScene state={state} pointer={pointer} reduced={reduced} auto={auto} />
          <div className="about-inner">
            <div className="about-copy">
              <p className="eyebrow about-label"><span className="mask"><span className="mask-line">About us</span></span></p>
              <MaskedHeading ref={heading} tag="h2" id="about-title" className="about-title" text={headline} accent="Meaningful growth." trigger="manual" />
              <p className="about-lede">
                We combine strategy, creativity and technology to transform ideas into digital experiences that help brands connect, stand out and grow.
              </p>
              <div className="about-actions">
                <a className="about-cta" href="/about">
                  <span className="about-cta-text">Know Us</span>
                  <span className="about-cta-arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="arr a1">{arrow}</svg>
                    <svg viewBox="0 0 24 24" className="arr a2">{arrow}</svg>
                  </span>
                </a>
                <p className="where">Mumbai <span aria-hidden="true">&middot;</span> Bengaluru</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
