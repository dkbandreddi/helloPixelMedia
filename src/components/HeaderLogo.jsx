import { memo, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getFailed, getPaused, setFailed, subscribe } from '../lib/motionPref.js';
import { LOGO_SRC, POSTER } from '../lib/logoSrc.js';
import { whenRevealed } from '../lib/preloader.js';

const SRC = LOGO_SRC, CAN = Boolean(SRC);

const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
const subReduced = fn => { reducedMq.addEventListener('change', fn); return () => reducedMq.removeEventListener('change', fn); };
const useReduced = () => useSyncExternalStore(subReduced, () => reducedMq.matches);
const usePaused = () => useSyncExternalStore(subscribe, getPaused);
const useFailed = () => useSyncExternalStore(subscribe, getFailed);

// The still logo is always in the page (the link around it carries the name). The video sits on top of it, invisible, and is shown only while
// frames are really playing, so a refused, stalled or paused video can never show WebKit's play button, a black box or a broken frame.
// No autoplay attribute: playback is requested by script, and if the browser refuses (iOS Low Power Mode) the video is removed.
// Native looping playback, no canvas and no JS loop. memo + no props: Nav re-renders never touch it.
export const LogoMedia = memo(function LogoMedia() {
  const reduced = useReduced(), userPaused = usePaused();
  const failed = useFailed() || !CAN;
  const [blocked, setBlocked] = useState(false);
  const ref = useRef(null);
  const animated = !failed && !blocked && !reduced && !userPaused;

  useEffect(() => {
    if (!animated) return undefined;
    const v = ref.current; let idle = 0, gone = false;
    v.muted = v.defaultMuted = true; v.playsInline = true; v.disableRemotePlayback = true;
    v.setAttribute('muted', ''); v.setAttribute('webkit-playsinline', '');
    const play = () => v.play()?.catch((e) => { if (!gone && e?.name === 'NotAllowedError') setBlocked(true); });
    const start = () => { if (gone) return; v.src = SRC; play(); }; // after the page has loaded: never competes with the Hero
    const arm = () => { idle = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 400); };
    // never while the full-screen opening is still playing: one logo video at a time, and the opening gets the bandwidth
    const go = () => whenRevealed(arm);
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    // a class set directly, not React state: a paused video must be hidden at once, not on the next render
    const box = v.parentNode, on = () => box.classList.add('is-live'), off = () => box.classList.remove('is-live');
    v.addEventListener('playing', on); v.addEventListener('pause', off); v.addEventListener('emptied', off);
    // hidden tab, app switch, interruption, back-forward cache
    const vis = () => { if (document.hidden) v.pause(); else if (v.getAttribute('src')) play(); };
    document.addEventListener('visibilitychange', vis); addEventListener('pageshow', vis);
    return () => {
      gone = true; off();
      v.removeEventListener('playing', on); v.removeEventListener('pause', off); v.removeEventListener('emptied', off);
      removeEventListener('load', go); window.cancelIdleCallback ? cancelIdleCallback(idle) : clearTimeout(idle);
      document.removeEventListener('visibilitychange', vis); removeEventListener('pageshow', vis);
    };
  }, [animated]);

  return (
    <span className="logo-media">
      <img className="logo-vid" src={POSTER} width="480" height="254" alt="" draggable={false} />
      {animated && (
        <video ref={ref} className="logo-vid logo-anim" width="480" height="254" muted loop playsInline preload="none"
          aria-hidden="true" tabIndex={-1} disablePictureInPicture disableRemotePlayback draggable={false} onError={setFailed} />
      )}
    </span>
  );
});
