// One-shot arrival for an About Us block. build(q, el) sets the hidden start state and returns ONE paused GSAP timeline; the hook plays it once when the block
// is >= `threshold` visible (and the preloader has revealed the page), and settles it into its finished state if the visitor scrolls past while it is
// playing or before it started. No loops: after the timeline ends nothing runs. The block gets the class `is-done` once it is finished (hover rules key on it).
// Reduced motion: no timeline at all, the markup already is the finished state. Cleanup (route exit, StrictMode remount): observer off, timeline killed, inline
// styles reverted. gsap.context scopes everything this block created.
import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { whenRevealed } from '../../lib/preloader.js';
import { useReducedMotion } from '../../lib/useReducedMotion.js';

export function useArrival(ref, build, { threshold = 0.3 } = {}) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return undefined;
    let tl = null, started = false, finished = false, dead = false, shown = false, vis = false;
    const ctx = gsap.context(() => { tl = build(gsap.utils.selector(el), el).pause(); }, el);
    const done = () => { if (finished || dead) return; finished = true; el.classList.add('is-done'); };
    tl.eventCallback('onComplete', done);
    const start = () => { if (started || dead) return; started = true; tl.play(); };
    const settle = () => { if (finished || dead) return; started = true; tl.progress(1); done(); }; // complete instantly, never leave a half-played block
    whenRevealed(() => { shown = true; if (vis) start(); });
    const io = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1]; // several can be queued when the visitor scrolls in and out faster than they are delivered: the latest state wins
      if (e.intersectionRatio >= threshold) { vis = true; if (shown) start(); }
      else if (!e.isIntersecting) { vis = false; if (started ? !finished : e.boundingClientRect.bottom < 0) settle(); }
    }, { threshold: [0, threshold] });
    io.observe(el);
    return () => { dead = true; io.disconnect(); tl.kill(); ctx.revert(); el.classList.remove('is-done'); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
}
