import { memo, useEffect, useRef, useSyncExternalStore } from 'react';
import { getFailed, getPaused, setFailed, setPaused, subscribe } from '../lib/motionPref.js';

const SRC = '/brand/hpm-animated-logo.webm';
const POSTER = '/brand/hpm-animated-logo-poster.png';

// Transparent WebM (VP9 + alpha) works in Chromium and Firefox. Safari and every iOS browser (all WebKit) decode the video but
// drop the alpha channel, which would paint a black box, so they get the static logo. Not detectable by feature test without a canvas.
const ua = navigator.userAgent;
const WEBKIT = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
  (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Android|FxiOS/.test(ua));
const CAN = !WEBKIT && Boolean(document.createElement('video').canPlayType('video/webm; codecs="vp9"'));

const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
const subReduced = fn => { reducedMq.addEventListener('change', fn); return () => reducedMq.removeEventListener('change', fn); };
const useReduced = () => useSyncExternalStore(subReduced, () => reducedMq.matches);
const usePaused = () => useSyncExternalStore(subscribe, getPaused);
const useFailed = () => useSyncExternalStore(subscribe, getFailed);

// the existing static logo (mark + wordmark text): fallback for reduced motion, pause, unsupported browsers and load errors
const StaticLogo = () => <><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>hello pixel</>;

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
    if (document.readyState === 'complete') arm(); else addEventListener('load', arm, { once: true });
    const vis = () => { if (document.hidden) v.pause(); else if (v.src) v.play().catch(() => {}); };
    document.addEventListener('visibilitychange', vis);
    let dev = () => {};
    if (import.meta.env.DEV) { // tuning panel hooks (playback rate, freeze); stripped from production
      const on = e => { const d = e.detail; if ('rate' in d) v.playbackRate = d.rate; if ('play' in d) (d.play ? v.play() : v.pause()); };
      addEventListener('hpm:logo', on); dev = () => removeEventListener('hpm:logo', on);
    }
    return () => { gone = true; removeEventListener('load', arm); window.cancelIdleCallback ? cancelIdleCallback(idle) : clearTimeout(idle); document.removeEventListener('visibilitychange', vis); dev(); };
  }, [animated]);

  if (!animated) return <StaticLogo />;
  return (
    <video ref={ref} className="logo-vid" poster={POSTER} width="480" height="254" muted loop playsInline autoPlay preload="none"
      aria-hidden="true" tabIndex={-1} disablePictureInPicture disableRemotePlayback draggable={false} onError={setFailed} />
  );
});

// Pause mechanism for the looping animation (WCAG 2.2.2). Revealed on hover/focus of the logo so it does not add visual weight.
export const LogoMotionToggle = memo(function LogoMotionToggle() {
  const reduced = useReduced(), paused = usePaused(), failed = useFailed();
  if (!CAN || reduced || failed) return null; // nothing animated to pause
  return (
    <button type="button" className="logo-motion" aria-pressed={paused} onClick={() => setPaused(!paused)}
      aria-label={paused ? 'Play logo animation' : 'Pause logo animation'}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="m8 5 11 7-11 7z" /> : <path d="M9 5v14M15 5v14" />}</svg>
    </button>
  );
});
