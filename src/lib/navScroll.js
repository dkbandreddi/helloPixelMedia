// One smooth, continuous scroll to a section for the header links (a single GSAP tween; the CSS smooth-scroll is switched off while it runs, so
// the two never fight). `onArrive` runs when it finishes; the visitor can interrupt it with wheel / touch / keys.
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);
let tween = null, cancel = null;

// stop a running header scroll without calling its end callback (used when the route changes mid-scroll)
export const cancelScroll = () => cancel?.();

export function scrollToSection(el, onEnd) {
  cancel?.(); // a scroll this one supersedes is dropped silently: its caller has already moved on, so it must not run its end callback or leave listeners behind
  const root = document.documentElement;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const max = root.scrollHeight - innerHeight;
  const to = Math.max(0, Math.min(max, el.getBoundingClientRect().top + scrollY - margin));
  const dist = Math.abs(to - scrollY);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  const detach = () => { stop.forEach((e) => removeEventListener(e, interrupt)); root.style.scrollBehavior = ''; tween = null; cancel = null; };
  const finish = (arrived) => { detach(); onEnd?.(arrived); };
  const interrupt = () => { tween?.kill(); finish(false); };
  if (reduced || dist < 4) { root.style.scrollBehavior = 'auto'; scrollTo(0, to); return finish(true); }
  root.style.scrollBehavior = 'auto';
  stop.forEach((e) => addEventListener(e, interrupt, { passive: true }));
  cancel = () => { tween?.kill(); detach(); };
  tween = gsap.to(window, { scrollTo: { y: to, autoKill: false }, duration: Math.min(1.6, 0.6 + dist / 4000), ease: 'power2.inOut', onComplete: () => finish(true) });
}
