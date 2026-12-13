import { useEffect } from 'react';
import { markReady } from '../lib/preloader.js';

// Owns the whole Three.js lifecycle: one scene per mount, fully disposed on unmount.
// The scene module (and three.js with it) loads as its own chunk so the HTML hero copy is not waiting on it.
export default function HeroScene({ heroRef, hostRef, copyRef, navRef }) {
  useEffect(() => {
    let scene = null, cancelled = false;
    import('../scene/createHeroScene.js').then(({ createHeroScene }) => {
      if (cancelled) return;
      scene = createHeroScene({
        hero: heroRef.current, canvasHost: hostRef.current, copyEl: copyRef.current,
        navEl: navRef.current,
      });
    }).catch(() => markReady('earth')); // the chunk itself failed to load: the CSS fallback stays and the page is not held back
    return () => { cancelled = true; scene && scene.dispose(); };
  }, []);
  return null;
}
