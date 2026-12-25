import { useEffect, useRef, useState } from 'react';

// Mounts the particle scene lazily (when the section is near the viewport) and owns its cleanup.
// `state` is the object the scroll timeline writes into; `reduced` renders one still frame instead of animating.
export default function AboutParticleScene({ state, pointer, reduced, auto }) {
  const host = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let scene = null, cancelled = false;
    const el = host.current;
    const start = async () => {
      const { createAboutParticleScene } = await import('../scene/createAboutParticleScene.js');
      if (cancelled) return;
      scene = createAboutParticleScene({ container: el, state, pointer, staticMode: reduced, auto, onFail: () => setFailed(true) });
    };
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { io.disconnect(); start(); }
    }, { rootMargin: '800px' });
    io.observe(el);
    return () => { cancelled = true; io.disconnect(); scene && scene.dispose(); };
  }, [state, pointer, reduced, auto]);

  return (
    <div className="about-sculpture" ref={host}>
      {failed && <img className="about-logo-fallback" src="/brand/hpm-logo.webp" alt="Hello Pixel Media logo" width="1687" height="607" loading="lazy" />}
    </div>
  );
}
