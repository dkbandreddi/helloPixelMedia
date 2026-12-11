import { useEffect, useRef, useState } from 'react';

// Mounts the particle scene lazily (when the section is near the viewport) and owns its cleanup.
// `state` is the object the scroll timeline writes into; `reduced` renders one still frame instead of animating.
export default function AboutParticleScene({ state, pointer, reduced }) {
  const host = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let scene = null, off = () => {}, cancelled = false;
    const el = host.current;
    const start = async () => {
      const { createAboutParticleScene } = await import('../scene/createAboutParticleScene.js');
      if (cancelled) return;
      scene = createAboutParticleScene({ container: el, state, pointer, staticMode: reduced, onFail: () => setFailed(true) });
      if (import.meta.env.DEV) {
        const { mountAboutGui } = await import('../scene/aboutParticleGui.js');
        if (!cancelled) off = mountAboutGui(scene);
      }
    };
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { io.disconnect(); start(); }
    }, { rootMargin: '800px' });
    io.observe(el);
    return () => { cancelled = true; io.disconnect(); off(); scene && scene.dispose(); };
  }, [state, pointer, reduced]);

  return (
    <div className="about-sculpture" ref={host}>
      {failed && <img className="about-logo-fallback" src="/brand/hpm-logo.png" alt="Hello Pixel Media logo" width="1687" height="607" />}
    </div>
  );
}
