import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REVEAL, failOpen } from '../../lib/reveal.js';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import './service-section.css';

// The Liquid Glass panel every major block of a service page sits in: the homepage's .lg surface (shared glass.css tokens, tint + reflective rim, no
// backdrop blur) plus the shared entrance, played once when the panel reaches REVEAL.start % of the viewport (the same trigger the homepage sections use):
//   soft lavender glow -> panel settles (fade + rise + slight scale, REVEAL timing) -> one bright sweep along the rounded perimeter.
// The section's own content reveal (useReveal in each section, started with `delay: REVEAL.lead`) follows it on the same trigger, so there is one entrance
// per section, not two competing ones. Content is real markup from the first paint: reduced motion skips everything, focus moving into a section that has
// not played yet plays it at once, and failOpen (lib/reveal.js) plays it if the trigger never fires and caps a started entrance.
// Props: tone 'quiet' = a calmer surface; bare = no inner padding (the child supplies its own); everything else passes through to <section>.
// A heading that breaks between sentences first: each sentence is an inline block, so "A Smarter Strategy. A Structured Approach." never wraps mid-sentence unless a sentence alone is too wide.
// The text content is unchanged (sentences stay separated by a space).
export function Sentences({ text }) {
  const parts = text.split(/(?<=[.?!])\s+/);
  return parts.map((p, i) => <span key={i} className="svs-sent">{p}{i < parts.length - 1 ? ' ' : ''}</span>);
}

export default function ServiceSection({ ref, className = '', tone, bare, children, ...rest }) {
  const reduced = useReducedMotion(), el = useRef(null);
  const set = (n) => { el.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n; };

  useLayoutEffect(() => {
    if (reduced) return undefined;
    const node = el.current, q = gsap.utils.selector(node);
    const o = matchMedia(REVEAL.mobile.query).matches ? { ...REVEAL, ...REVEAL.mobile } : REVEAL;
    let played = false, fo = null, stopCap = null;
    const ctx = gsap.context(() => {
      gsap.set(node, { opacity: 0, y: o.y, scale: REVEAL.scale });
      gsap.set(q('.svs-glow'), { opacity: 0 });
      gsap.set(q('.svs-ring i'), { xPercent: -110, opacity: 0 });
      const play = () => {
        if (played) return; played = true; fo?.stop();
        const tl = gsap.timeline({ defaults: { ease: REVEAL.ease } })
          .to(q('.svs-glow'), { keyframes: { opacity: [0, 0.9, 0] }, duration: 1.5, ease: 'sine.inOut' }, 0)
          .to(node, { opacity: 1, y: 0, scale: 1, duration: o.duration, clearProps: 'transform,opacity' }, 0.1)
          .to(q('.svs-ring i'), { xPercent: 260, keyframes: { opacity: [0, 1, 1, 0] }, duration: 1.4, ease: 'power2.inOut' }, 0.5);
        stopCap = fo.cap(tl);
      };
      fo = failOpen(node, play);
      ScrollTrigger.create({ trigger: node, start: `top ${REVEAL.start}%`, once: true, onEnter: play });
      node.addEventListener('focusin', play, { once: true });
    }, node);
    return () => { fo?.stop(); stopCap?.(); ctx.revert(); };
  }, [reduced]);

  return (
    <section ref={set} className={`svs lg lg--svs${bare ? ' svs--bare' : ''} ${className}`} data-tone={tone} {...rest}>
      <span className="svs-glow" aria-hidden="true" />
      <span className="svs-ring" aria-hidden="true"><i /></span>
      {children}
    </section>
  );
}
