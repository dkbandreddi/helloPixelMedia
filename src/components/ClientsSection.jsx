import { useMemo, useRef, useSyncExternalStore } from 'react';
import { useReveal } from '../lib/reveal.js';
import LogoLoop from './reactbits/LogoLoop.jsx';
import MaskedHeading from './reactbits/MaskedHeading.jsx';
import useGlassSpot from './useGlassSpot.js';
import { clients } from '../data/clients.js';
import { mix, haze } from '../lib/haze.js';
import { clientsConfig } from '../scene/clientsConfig.js';



const headline = 'Brands That\nTrust Us.';
// alternate clients between the rows so each row mixes light and dark logos; the engine adds the copies it needs for a seamless loop
const logos = clients.map((c) => ({ src: c.src, alt: c.name, width: c.width, height: c.height }));
const rows = [logos.filter((_, i) => i % 2 === 0), logos.filter((_, i) => i % 2 === 1)];
const useMedia = (q) => useSyncExternalStore((fn) => { const m = matchMedia(q); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); }, () => matchMedia(q).matches);

const Tile = ({ c }) => <span className="logo-tile"><img src={c.src} width={c.width} height={c.height} alt={c.name} loading="lazy" decoding="async" /></span>;

export default function ClientsSection() {
  const root = useRef(null), panel = useRef(null), spot = useRef(null), heading = useRef(null);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const small = useMedia('(max-width: 700px)');
  const cfg = clientsConfig;
  useGlassSpot(panel, spot);

  // Entrance (shared reveal): panel, label, masked headline, lede, then the first logo row from the left and the second from the right
  useReveal(root, {
    reduced,
    steps: [
      { sel: '.clients-panel', v: 'depth', at: 0, dur: 0.9 }, { sel: '.eyebrow', at: 0.15 }, { call: () => heading.current?.play(), at: 0.25 },
      { sel: '.clients-lede', at: 0.5 }, { sel: '.clients-stage > :nth-child(1)', v: 'left', at: 0.7, dur: 1 }, { sel: '.clients-stage > :nth-child(2)', v: 'right', at: 0.85, dur: 1 },
    ],
  });

  const c = cfg, L = small ? { ...c.layout, ...c.small } : c.layout, k = c.look;
  const vars = useMemo(() => ({
    '--cl-pad': `${L.sectionPad}px`, '--cl-head': `${L.headSpacing}px`, '--cl-row-gap': `${L.rowGap}px`,
    '--tile-w': `${L.tileW}px`, '--tile-h': `${L.tileH}px`, '--tile-pad': `${L.pad}px`, '--tile-radius': `${k.radius}px`, '--tile-ms': `${c.animation.hoverMs}ms`, '--tile-scale': k.hoverScale,
    '--tile-bg': mix(k.bg, k.bgOpacity), '--tile-border': mix(k.border, k.borderOpacity), '--tile-border-w': `${k.borderWidth}px`, '--tile-border-hot': mix(k.border, 1),
    '--tile-shadow': haze(k, k.hazeIntensity, 1), '--tile-shadow-hot': haze(k, k.hazeIntensity * (1 + k.hoverGlow), 1.35),
  }), [c, L, k]);
  const loop = (i) => (
    <LogoLoop key={i} logos={rows[i]} speed={i === 0 ? c.animation.speedA : c.animation.speedB} direction={i === 0 ? c.animation.dirA : c.animation.dirB}
      logoHeight={L.tileH} gap={L.gap} pauseOnHover={c.animation.pauseOnHover} fadeOut fadeOutWidth={k.fadeWidth} draggable
      renderItem={(item, key) => <Tile key={key} c={{ ...item, name: item.alt }} />} ariaLabel={`Our clients, row ${i + 1}`}
      style={{ '--logoloop-pad': `${Math.round(k.hazeSpread * 1.3 + 8)}px` }} />
  );

  return (
    <section className="sec clients" id="clients" aria-labelledby="clients-title" ref={root}>
      <div className="wrap">
        <div className="clients-panel lg lg--clients" ref={panel} style={vars}>
          <span className="lg-spot" ref={spot} aria-hidden="true" />
          <header className="clients-head">
            <p className="eyebrow">Our clients</p>
            <MaskedHeading ref={heading} tag="h2" id="clients-title" text={headline} accent="Trust Us." trigger={reduced ? 'view' : 'manual'} />
            <p className="clients-lede">Different industries, different ambitions, one creative universe. Here&rsquo;s a glimpse of the brands we&rsquo;ve helped bring to life through ideas, imagination and digital creativity.</p>
          </header>
          {reduced ? (
            <ul className="clients-grid" aria-label="Our clients">{clients.map((x) => <li key={x.src}><Tile c={x} /></li>)}</ul>
          ) : (
            <div className="clients-stage">{loop(0)}{loop(1)}</div>
          )}
        </div>
      </div>
    </section>
  );
}
