import { useEffect } from 'react';

// Owns the whole Three.js lifecycle: one scene per mount, fully disposed on unmount.
// The scene module (and three.js with it) loads as its own chunk so the HTML hero copy is not waiting on it.
export default function HeroScene({ heroRef, hostRef, copyRef, navRef, panelRef, tuneRef }) {
  useEffect(() => {
    let scene = null, cancelled = false;
    import('../scene/createHeroScene.js').then(({ createHeroScene }) => {
      if (cancelled) return;
      scene = createHeroScene({
        hero: heroRef.current, canvasHost: hostRef.current, copyEl: copyRef.current,
        navEl: navRef.current, panel: panelRef?.current, tuneBtn: tuneRef?.current,
      });
    });
    return () => { cancelled = true; scene && scene.dispose(); };
  }, []);
  return null;
}
