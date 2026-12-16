// About Us sections 1, 3, 4 and 5 (section 2 is Visionaries.jsx). Each block plays one short entrance through useArrival and then stays still; with reduced motion
// the markup is the finished state. Glass panels are the shared ServiceSection (its own materialization); the Creative DNA cards are .lg surfaces on their own.
import { useRef } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import { ABOUT } from '../../data/about-content.js';
import { scrollToSection } from '../../lib/navScroll.js';
import ServiceSection from '../service/ServiceSection.jsx';
import { useArrival } from './useArrival.js';
import { PrismHero, PixelIdentity, VisionSphere, MissionPrism, ValuesLayers, InfinityGlass } from './about-art.jsx';

const rise = { opacity: 0, y: 18 };
const rest = { opacity: 1, y: 0, clearProps: 'transform,opacity' };

export function AboutHero() {
  const h = ABOUT.hero, art = useRef(null);
  useArrival(art, (q) => { // a golden pixel lights, glass planes assemble around it, five optical fibres emerge (about 2.5 s, once)
    gsap.set(q('.ab-px'), { scale: 0, transformOrigin: '50% 50%' });
    gsap.set(q('.ab-px-glow'), { opacity: 0 });
    gsap.set(q('.ab-pl-top'), { opacity: 0, y: -34 }); gsap.set(q('.ab-pl-left'), { opacity: 0, x: -34 }); gsap.set(q('.ab-pl-right'), { opacity: 0, x: 34 });
    gsap.set(q('.ab-fibre-line'), { strokeDashoffset: 1 });
    gsap.set(q('.ab-fibre-dot,.ab-fibre-label'), { opacity: 0 });
    return gsap.timeline({ delay: 0.35, defaults: { ease: 'power2.out' } })
      .to(q('.ab-px'), { scale: 1, duration: 0.5, ease: 'back.out(2)' }, 0)
      .to(q('.ab-px-glow'), { keyframes: { opacity: [0, 1, 0.55] }, duration: 0.9, ease: 'sine.inOut' }, 0.1)
      .to(q('.ab-pl'), { opacity: 1, x: 0, y: 0, duration: 0.8, stagger: 0.14, ease: 'power3.out' }, 0.5)
      .to(q('.ab-fibre-line'), { strokeDashoffset: 0, duration: 0.9, stagger: 0.1, ease: 'power2.inOut' }, 1.25)
      .to(q('.ab-fibre-dot,.ab-fibre-label'), { opacity: 1, duration: 0.5, stagger: 0.05 }, 1.9);
  }, { threshold: 0.2 });
  const jump = (e) => { // anchor to the leadership section: eased scroll, the URL keeps the hash, the heading gets focus
    const el = document.getElementById(h.cta.target);
    if (!el || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    scrollToSection(el, (arrived) => { if (arrived) history.replaceState(history.state, '', `#${h.cta.target}`); });
  };
  return (
    <ServiceSection className="ab-hero" aria-labelledby="ab-h1">
      <div className="ab-hero-copy">
        <p className="ab-eyebrow">{h.eyebrow}</p>
        <h1 id="ab-h1">{h.h1}</h1>
        <p className="ab-lead">{h.text}</p>
        <p className="ab-ctas"><a className="btn pri" href={`#${h.cta.target}`} onClick={jump}>{h.cta.label}</a></p>
      </div>
      <div className="ab-hero-art" ref={art}><PrismHero /></div>
    </ServiceSection>
  );
}

export function OurStory() {
  const s = ABOUT.story, box = useRef(null);
  useArrival(box, (q) => { // pixels converge into the diamond, then the three parts settle in
    const cells = q('.ab-cell');
    cells.forEach((c, i) => gsap.set(c, { x: ((i * 37) % 11 - 5) * 24, y: ((i * 53) % 9 - 4) * 26, opacity: 0, scale: 0.6, transformOrigin: '50% 50%' }));
    gsap.set(q('.ab-part'), rise); gsap.set(q('.ab-story-head > *'), rise);
    return gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to(q('.ab-story-head > *'), { ...rest, duration: 0.8, stagger: 0.09 }, 0)
      .to(cells, { x: 0, y: 0, opacity: 1, scale: 1, duration: 1.4, stagger: { amount: 0.6, from: 'random' }, clearProps: 'transform,opacity', ease: 'power3.inOut' }, 0.1)
      .to(q('.ab-part'), { ...rest, duration: 0.8, stagger: 0.12 }, 0.7);
  }, { threshold: 0.25 });
  return (
    <ServiceSection className="ab-story" aria-labelledby="ab-story-h2">
      <div className="ab-story-in" ref={box}>
        <div className="ab-story-text">
          <header className="ab-story-head">
            <p className="ab-eyebrow">{s.eyebrow}</p>
            <h2 id="ab-story-h2">{s.h2}</h2>
            <p className="ab-lead">{s.lead}</p>
          </header>
          <ol className="ab-parts">{s.parts.map((p) => <li key={p.id} className="ab-part"><h3>{p.title}</h3><p>{p.text}</p></li>)}</ol>
        </div>
        <div className="ab-story-art"><PixelIdentity /></div>
      </div>
    </ServiceSection>
  );
}

const ART = { vision: VisionSphere, mission: MissionPrism, values: ValuesLayers };
function DnaCard({ c }) {
  const el = useRef(null), Art = ART[c.id];
  useArrival(el, (q) => { // the card rises in, then its sculpture materializes (once)
    gsap.set(el.current, { opacity: 0, y: 26, scale: 0.98 });
    gsap.set(q('.ab-s-shape'), { opacity: 0, scale: 0.86, transformOrigin: '50% 50%' });
    gsap.set(q('.ab-s-gold,.ab-s-glow'), { opacity: 0 }); gsap.set(q('.ab-s-beam'), { strokeDashoffset: 1 });
    gsap.set(q('.ab-card-body > *'), { opacity: 0, y: 12 });
    return gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to(el.current, { opacity: 1, y: 0, scale: 1, duration: 0.8, clearProps: 'transform,opacity' }, 0)
      .to(q('.ab-s-shape'), { opacity: 1, scale: 1, duration: 0.9, clearProps: 'transform,opacity' }, 0.25)
      .to(q('.ab-s-beam'), { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, 0.9)
      .to(q('.ab-s-gold'), { opacity: 1, duration: 0.5, ease: 'sine.out' }, 1.0)
      .to(q('.ab-s-glow'), { keyframes: { opacity: [0, 1, 0.6] }, duration: 0.9, ease: 'sine.inOut' }, 1.0)
      .to(q('.ab-card-body > *'), { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, clearProps: 'transform,opacity' }, 0.55);
  }, { threshold: 0.3 });
  return (
    <article ref={el} className={`ab-card lg lg--svs ab-card--${c.id}`}>
      <div className="ab-card-art"><Art /></div>
      <div className="ab-card-body"><h3>{c.title}</h3><p>{c.text}</p></div>
    </article>
  );
}

export function CreativeDna() {
  const d = ABOUT.dna, head = useRef(null);
  useArrival(head, (q) => {
    gsap.set(q('.ab-dna-head > *'), rise);
    return gsap.timeline({ defaults: { ease: 'expo.out' } }).to(q('.ab-dna-head > *'), { ...rest, duration: 0.8, stagger: 0.09 });
  }, { threshold: 0.4 });
  return (
    <section className="ab-dna" aria-labelledby="ab-dna-h2">
      <header className="ab-dna-head" ref={head}><p className="ab-eyebrow">{d.eyebrow}</p><h2 id="ab-dna-h2">{d.h2}</h2></header>
      <div className="ab-cards">{d.cards.map((c) => <DnaCard key={c.id} c={c} />)}</div>
    </section>
  );
}

export function AboutClosing() {
  const c = ABOUT.closing, box = useRef(null);
  useArrival(box, (q) => { // the sculpture fades in, one gold light travels through it, the copy settles
    gsap.set(q('.ab-infinity'), { opacity: 0, scale: 0.94, transformOrigin: '50% 50%' });
    gsap.set(q('.ab-inf-light'), { opacity: 0, strokeDasharray: '70 1000', strokeDashoffset: 70 });
    gsap.set(q('.ab-close-copy > *'), rise);
    return gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to(q('.ab-close-copy > *'), { ...rest, duration: 0.8, stagger: 0.09 }, 0)
      .to(q('.ab-infinity'), { opacity: 1, scale: 1, duration: 1, clearProps: 'transform,opacity' }, 0.1)
      .to(q('.ab-inf-light'), { strokeDashoffset: -1000, keyframes: { opacity: [0, 1, 1, 0] }, duration: 2.2, ease: 'power1.inOut' }, 0.7);
  }, { threshold: 0.3 });
  return (
    <ServiceSection className="ab-closing" aria-labelledby="ab-close-h2">
      <div className="ab-close-in" ref={box}>
        <div className="ab-close-copy">
          <h2 id="ab-close-h2">{c.h2}</h2>
          <p className="ab-lead">{c.line}</p>
          <p className="ab-ctas"><Link className="btn pri" to={c.primary.to}>{c.primary.label}</Link><Link className="btn ghost" to={c.secondary.to}>{c.secondary.label}</Link></p>
        </div>
        <InfinityGlass />
      </div>
    </ServiceSection>
  );
}
