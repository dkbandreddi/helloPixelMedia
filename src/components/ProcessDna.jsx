import { useEffect, useRef, useState } from 'react';
import { getPaused } from '../lib/motionPref.js';

// Static double helix for when WebGL is unavailable. Same row geometry as the 3D scene: levels sit at (i + .5) / 6 of the height.
const fallback = (() => {
  const A = 24, TW = 2.75, STEP = Math.PI / 24, PH = 0.9, front = [], back = [], rungs = [];
  const y = (a) => 24 + ((a - PH) / (TW * 2 * Math.PI)) * 552;
  for (const sgn of [1, -1]) {
    let run = [], isFront = null;
    const flush = () => { if (run.length > 1) (isFront ? front : back).push('M' + run.join('L')); };
    for (let a = PH; a <= PH + TW * 2 * Math.PI + 1e-6; a += STEP) {
      const f = Math.cos(a) * sgn > 0, p = `${(50 + sgn * A * Math.sin(a)).toFixed(1)} ${y(a).toFixed(1)}`;
      if (f !== isFront && run.length) { const last = run[run.length - 1]; flush(); run = [last]; }
      isFront = f; run.push(p);
    }
    flush();
  }
  for (let a = PH; a <= PH + TW * 2 * Math.PI; a += Math.PI / 4) rungs.push(`M${(50 + A * Math.sin(a)).toFixed(1)} ${y(a).toFixed(1)}H${(50 - A * Math.sin(a)).toFixed(1)}`);
  return { front: front.join(''), back: back.join(''), rungs: rungs.join('') };
})();

function DnaFallback() {
  return (
    <svg className="proc-fallback" viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round">
        <path d={fallback.back} stroke="var(--tx-2)" strokeOpacity=".55" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        <path d={fallback.rungs} stroke="var(--tx-4)" strokeOpacity=".5" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d={fallback.front} stroke="var(--lavender)" strokeWidth="5.5" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

// Mounts the DNA scene lazily (near the viewport) and owns its cleanup. The canvas is decorative.
export default function ProcessDna({ stage, state, sceneRef, reduced, paused }) {
  const host = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let scene = null, cancelled = false;
    const el = host.current;
    const start = async () => {
      const { createProcessDnaScene } = await import('../scene/createProcessDnaScene.js');
      if (cancelled) return;
      scene = createProcessDnaScene({ container: el, stage: stage.current, state, staticMode: reduced, paused: getPaused(), onFail: () => setFailed(true) });
      sceneRef.current = scene;
    };
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '700px' });
    io.observe(el);
    return () => {
      cancelled = true; io.disconnect(); scene?.dispose();
      if (sceneRef.current === scene) sceneRef.current = null;
    };
  }, [stage, state, sceneRef, reduced]);

  useEffect(() => { sceneRef.current?.setPaused(paused); }, [paused, sceneRef]);

  return <div className="proc-dna" ref={host} aria-hidden="true">{failed && <DnaFallback />}</div>;
}
