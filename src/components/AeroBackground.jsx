import { lazy, Suspense, useState } from 'react';

// Official React Bits Aero Shards (WebGPU, via vgpu). Lazy-loaded so it never blocks the hero.
const AeroShards = lazy(() => import('./reactbits/AeroShards.jsx'));

const LOW = typeof matchMedia === 'function' && matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const HAS_WEBGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;

export default function AeroBackground() {
  const [failed, setFailed] = useState(!HAS_WEBGPU);
  return (
    <div className={`aero-bg${failed ? ' is-fallback' : ''}`} aria-hidden="true">
      {!failed && (
        <Suspense fallback={null}>
          <AeroShards
            shardColor="#592DA0" accentColor="#8B5CF6" backgroundColor="transparent"
            count={LOW ? 500 : 1000} speed={0.45} glow={0.3} grain={0.05} vignette={0.35}
            mouseInteraction pulseOnClick holdToGather
            dpr={LOW ? 1 : 1.5} onError={() => setFailed(true)}
          />
        </Suspense>
      )}
      <div className="aero-scrim" />
    </div>
  );
}
