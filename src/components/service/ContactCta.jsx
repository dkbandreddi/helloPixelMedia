import { useEffect, useRef } from 'react';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';

// Section 8: a compact conversion panel. Four optical fibres converge on a small metallic search lens; they draw once as the panel enters, and one finite
// pulse runs along them when the button is hovered or focused (killed and restarted, never queued, never looping). The button is the shared .btn.pri, which
// carries the pooled Pixel Card effect, and goes to the homepage Contact section exactly like the hero CTA (<Link to="/#contact">, handled by HomePage).
const FIBRES = ['M0 18C190 18 270 60 372 60', 'M0 102C170 102 260 60 372 60', 'M800 18C610 18 530 60 428 60', 'M800 102C630 102 540 60 428 60'];
const GOLD = '#F4B740', LAV = '#C4B5FD';

export default function ContactCta({ data }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, {
    delay: REVEAL.lead,
    reduced,
    steps: [{ sel: '.cx-panel > *:not(.cx-fib)', at: 0.1 }],
    hide: (q) => gsap.set(q('.cx-core'), { strokeDashoffset: 1 }),
    play: (tl, q) => tl.to(q('.cx-core'), { strokeDashoffset: 0, duration: 0.9, stagger: 0.08, ease: 'power2.inOut' }, 0.2),
  });
  useEffect(() => {
    if (reduced) return undefined;
    const btn = root.current.querySelector('.cx-btn'), pulses = root.current.querySelectorAll('.cx-pulse');
    let tl = null;
    const fire = () => { tl?.kill(); tl = gsap.timeline().fromTo(pulses, { strokeDashoffset: 0.14, opacity: 1 }, { strokeDashoffset: -1, duration: 0.8, ease: 'power1.inOut', stagger: 0.04 }).set(pulses, { opacity: 0 }); };
    btn.addEventListener('pointerenter', fire); btn.addEventListener('focus', fire);
    return () => { btn.removeEventListener('pointerenter', fire); btn.removeEventListener('focus', fire); tl?.kill(); };
  }, [reduced]);
  return (
    <ServiceSection className="sp cx" bare ref={root} aria-labelledby="cx-h">
      <div className="cx-panel">
        <svg className="cx-fib" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {FIBRES.map((d) => <path key={d} className="cx-halo" d={d} />)}
          {FIBRES.map((d) => <path key={d} className="cx-core" d={d} pathLength="1" />)}
          {FIBRES.map((d) => <path key={d} className="cx-pulse" d={d} pathLength="1" strokeDasharray="0.14 3" />)}
        </svg>
        <svg className="cx-lens" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
          <defs><radialGradient id="cx-g" cx=".35" cy=".3"><stop offset="0" stopColor="#f3eeff" stopOpacity=".55" /><stop offset="1" stopColor="#8B5CF6" stopOpacity=".12" /></radialGradient></defs>
          <circle cx="28" cy="28" r="17" fill="url(#cx-g)" stroke={LAV} strokeWidth="2.4" /><circle cx="28" cy="28" r="11" fill="none" stroke={LAV} strokeOpacity=".4" />
          <path d="M41 41l14 14" stroke={GOLD} strokeWidth="4" strokeLinecap="round" /><path d="M20 24a9 9 0 0 1 8-7" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="cx-h"><Sentences text={data.title} /></h2>
        {data.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
        <p className="cx-tag">{data.tagline}</p>
        <p className="cx-btns">
          <Link className="btn pri cx-btn" to="/#contact">{data.ctas.primary}</Link>
          <a className="btn ghost" href="#ft-touch">{data.ctas.secondary}</a>
        </p>
      </div>
    </ServiceSection>
  );
}
