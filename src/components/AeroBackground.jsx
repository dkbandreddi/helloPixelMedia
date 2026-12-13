import { lazy, Suspense, useEffect, useState } from 'react';

// Official React Bits Aero Shards (WebGPU, via vgpu). Lazy-loaded so it never blocks the hero.
import { markReady } from '../lib/preloader.js';
import ShardsFallback from './ShardsFallback.jsx';
const AeroShards = lazy(() => import('./reactbits/AeroShards.jsx'));

const LOW = typeof matchMedia === 'function' && matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const HAS_WEBGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;

export default function AeroBackground() {
  const [failed, setFailed] = useState(!HAS_WEBGPU);
  // The Services gallery dims and covers the page: the shards stop advancing (and, after ~30 quiet frames, stop drawing) until it closes.
  const [rest, setRest] = useState(false);
  useEffect(() => { if (failed) markReady('shards'); }, [failed]); // the 2D fallback draws its first frame in its own mount
  useEffect(() => {
    const on = e => setRest(e.detail);
    window.addEventListener('hpm:gallery', on);
    return () => window.removeEventListener('hpm:gallery', on);
  }, []);
  return (
    <div className={`aero-bg${failed ? ' is-fallback' : ''}`} aria-hidden="true">
      {!failed && (
        <Suspense fallback={null}>
          <AeroShards
            shardColor="#592DA0" accentColor="#8B5CF6" backgroundColor="transparent"
            count={LOW ? 500 : 1000} speed={0.45} glow={0.3} grain={0.05} vignette={0.35}
            mouseInteraction pulseOnClick holdToGather paused={rest}
            dpr={1} onError={() => setFailed(true)} onReady={() => markReady('shards')}
          />
        </Suspense>
      )}
      {failed && <ShardsFallback rest={rest} />}
      <div className="aero-scrim" />
    </div>
  );
}
