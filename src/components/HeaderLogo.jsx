import { memo, useEffect, useRef, useSyncExternalStore } from 'react';
import { getFailed, getPaused, setFailed, subscribe } from '../lib/motionPref.js';
import { LOGO_SRC } from '../lib/logoSrc.js';
import { whenRevealed } from '../lib/preloader.js';

const POSTER = '/brand/hpm-animated-logo-poster.png';
const SRC = LOGO_SRC, CAN = Boolean(SRC);

const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
const subReduced = fn => { reducedMq.addEventListener('change', fn); return () => reducedMq.removeEventListener('change', fn); };
const useReduced = () => useSyncExternalStore(subReduced, () => reducedMq.matches);
const usePaused = () => useSyncExternalStore(subscribe, getPaused);
const useFailed = () => useSyncExternalStore(subscribe, getFailed);

// still frame of the real logo: reduced motion, pause, unsupported browsers and load errors (the link around it carries the name)
const StaticLogo = () => <img className="logo-vid" src={POSTER} width="480" height="254" alt="" draggable={false} />;

// One <video>, native looping playback, no canvas and no JS loop. memo + no props: Nav re-renders never touch it.
export const LogoMedia = memo(function LogoMedia() {
  const reduced = useReduced(), userPaused = usePaused();
  const failed = useFailed() || !CAN;
  const ref = useRef(null);
  const animated = !failed && !reduced && !userPaused;

  useEffect(() => {
    if (!animated) return undefined;
    const v = ref.current; let idle = 0, gone = false;
    const start = () => { if (gone || !v) return; v.muted = true; v.src = SRC; v.play().catch(() => {}); }; // after the page has loaded: never competes with the Hero
    const arm = () => { idle = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 400); };
    // never while the full-screen opening is still playing: one logo video at a time, and the opening gets the bandwidth
    const go = () => whenRevealed(arm);
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    const vis = () => { if (document.hidden) v.pause(); else if (v.src) v.play().catch(() => {}); };
    document.addEventListener('visibilitychange', vis);
    return () => { gone = true; removeEventListener('load', go); window.cancelIdleCallback ? cancelIdleCallback(idle) : clearTimeout(idle); document.removeEventListener('visibilitychange', vis); };
  }, [animated]);

  if (!animated) return <StaticLogo />;
  return (
    <video ref={ref} className="logo-vid" poster={POSTER} width="480" height="254" muted loop playsInline autoPlay preload="none"
      aria-hidden="true" tabIndex={-1} disablePictureInPicture disableRemotePlayback draggable={false} onError={setFailed} />
  );
});
