import { useEffect } from 'react';
import { createHeroScene } from '../scene/createHeroScene.js';

// Owns the whole Three.js lifecycle: one scene per mount, fully disposed on unmount.
export default function HeroScene({ heroRef, hostRef, copyRef, navRef, panelRef, tuneRef }) {
  useEffect(() => {
    const scene = createHeroScene({
      hero: heroRef.current, canvasHost: hostRef.current, copyEl: copyRef.current,
      navEl: navRef.current, panel: panelRef.current, tuneBtn: tuneRef.current,
    });
    return () => scene.dispose();
  }, []);
  return null;
}
