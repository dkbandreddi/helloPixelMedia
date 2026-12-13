// Shared scroll reveal for the page sections. One definition of timing, easing, distance and trigger; each section lists its own steps.
// A reveal plays once when the section's top reaches REVEAL.start % of the viewport, never pins or scrubs, and never touches scrolling.
// Variants: 'cinematic' rise + fade, 'depth' rise + fade + slight scale, 'left' / 'right' directional slide, 'mask' vertical clip + rise
// (for imagery), 'fade' opacity only. Several targets in one step are staggered. Masked headings are started with { call }.
import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const REVEAL = {
  duration: 0.8, y: 28, x: 56, scale: 0.98, stagger: 0.09, start: 85,
  ease: 'expo.out', // close to cubic-bezier(0.16, 1, 0.3, 1)
  maskFrom: 'inset(14% -30% -30% -30%)', maskTo: 'inset(0% -30% -30% -30%)', // negative side/bottom insets keep shadows and 3D tilt unclipped
  mobile: { query: '(max-width: 700px)', duration: 0.7, y: 18, x: 32 },
};

const fromVars = (v, o) => ({
  cinematic: { y: o.y }, depth: { y: o.y, scale: REVEAL.scale }, left: { x: -o.x }, right: { x: o.x },
  mask: { y: o.y * 0.6, clipPath: REVEAL.maskFrom }, fade: {},
}[v ?? 'cinematic']);

/**
 * steps: [{ sel, v?, at, dur? }] or [{ call, at }]. hide(q) / play(tl, q) / onEnter() add section-specific extras to the same timeline.
 * Skipped entirely when `reduced`: the caller then renders everything in its final state.
 */
export function useReveal(root, { reduced, steps, hide, play, onEnter }, deps = []) {
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const q = gsap.utils.selector(root.current);
    const o = matchMedia(REVEAL.mobile.query).matches ? { ...REVEAL, ...REVEAL.mobile } : REVEAL;
    const ctx = gsap.context(() => {
      steps.forEach((s) => { const t = s.sel && q(s.sel); if (t?.length) gsap.set(t, { opacity: 0, ...fromVars(s.v, o) }); });
      hide?.(q);
      ScrollTrigger.create({
        trigger: root.current, start: `top ${REVEAL.start}%`, once: true,
        onEnter: () => {
          onEnter?.();
          const tl = gsap.timeline({ defaults: { ease: REVEAL.ease } });
          steps.forEach((s) => {
            if (s.call) { tl.call(s.call, null, s.at); return; }
            const t = q(s.sel);
            if (!t.length) return;
            tl.to(t, {
              opacity: 1, x: 0, y: 0, scale: 1, ...(s.v === 'mask' ? { clipPath: REVEAL.maskTo } : {}),
              duration: s.dur ?? o.duration, stagger: t.length > 1 ? REVEAL.stagger : 0, clearProps: 'transform,opacity,clipPath',
            }, s.at);
          });
          play?.(tl, q);
        },
      });
    }, root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, ...deps]);
}
