import { useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LogoLoop from './reactbits/LogoLoop.jsx';
import MaskedHeading from './reactbits/MaskedHeading.jsx';
import useGlassSpot from './useGlassSpot.js';
import { getPaused, setPaused, subscribe } from '../lib/motionPref.js';
import { clients } from '../data/clients.js';
import { mix, haze } from '../lib/haze.js';
import { clientsConfig } from '../scene/clientsConfig.js';

gsap.registerPlugin(ScrollTrigger);


const headline = 'Great brands.\nMeaningful partnerships.';
// alternate clients between the rows so each row mixes light and dark logos; the engine adds the copies it needs for a seamless loop
const logos = clients.map((c) => ({ src: c.src, alt: c.name, width: c.width, height: c.height }));
const rows = [logos.filter((_, i) => i % 2 === 0), logos.filter((_, i) => i % 2 === 1)];
const useMedia = (q) => useSyncExternalStore((fn) => { const m = matchMedia(q); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); }, () => matchMedia(q).matches);

const Tile = ({ c }) => <span className="logo-tile"><img src={c.src} width={c.width} height={c.height} alt={c.name} loading="lazy" decoding="async" /></span>;

export default function ClientsSection() {
  const root = useRef(null), panel = useRef(null), spot = useRef(null), heading = useRef(null);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const small = useMedia('(max-width: 700px)');
  const paused = useSyncExternalStore(subscribe, getPaused);
  const cfg = clientsConfig;
  useGlassSpot(panel, spot);

  // Entrance: panel, label, masked headline, lede, then the loops fade in. Once only; never pins or touches scrolling.
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const q = gsap.utils.selector(root.current);
    const ctx = gsap.context(() => {
      const hide = () => {
        gsap.set(q('.clients-panel'), { opacity: 0, y: 22 });
        gsap.set(q('.eyebrow, .clients-lede'), { opacity: 0, y: 14 });
        gsap.set(q('.clients-stage'), { opacity: 0, y: 18 });
      };
      const run = () => {
        const d = cfg.entrance;
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .to(q('.clients-panel'), { opacity: 1, y: 0, duration: d.duration, clearProps: 'transform,opacity' }, 0)
          .to(q('.eyebrow'), { opacity: 1, y: 0, duration: d.duration * 0.8 }, 0.15)
          .call(() => heading.current?.play(), null, 0.25)
          .to(q('.clients-lede'), { opacity: 1, y: 0, duration: d.duration * 0.8 }, 0.5)
          .to(q('.clients-stage'), { opacity: 1, y: 0, duration: d.duration * 1.2, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.7);
      };
      hide();
      ScrollTrigger.create({ trigger: root.current, start: `top ${cfg.entrance.start}%`, once: true, onEnter: run });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  const c = cfg, L = small ? { ...c.layout, ...c.small } : c.layout, k = c.look;
  const vars = useMemo(() => ({
    '--cl-pad': `${L.sectionPad}px`, '--cl-head': `${L.headSpacing}px`, '--cl-row-gap': `${L.rowGap}px`,
    '--tile-w': `${L.tileW}px`, '--tile-h': `${L.tileH}px`, '--tile-pad': `${L.pad}px`, '--tile-radius': `${k.radius}px`, '--tile-ms': `${c.animation.hoverMs}ms`, '--tile-scale': k.hoverScale,
    '--tile-bg': mix(k.bg, k.bgOpacity), '--tile-border': mix(k.border, k.borderOpacity), '--tile-border-w': `${k.borderWidth}px`, '--tile-border-hot': mix(k.border, 1),
    '--tile-shadow': haze(k, k.hazeIntensity, 1), '--tile-shadow-hot': haze(k, k.hazeIntensity * (1 + k.hoverGlow), 1.35),
  }), [c, L, k]);
  const loop = (i) => (
    <LogoLoop key={i} logos={rows[i]} speed={paused ? 0 : i === 0 ? c.animation.speedA : c.animation.speedB} direction={i === 0 ? c.animation.dirA : c.animation.dirB}
      logoHeight={L.tileH} gap={L.gap} pauseOnHover={c.animation.pauseOnHover} fadeOut fadeOutWidth={k.fadeWidth} draggable
      renderItem={(item, key) => <Tile key={key} c={{ ...item, name: item.alt }} />} ariaLabel={`Our clients, row ${i + 1}`}
      style={{ '--logoloop-pad': `${Math.round(k.hazeSpread * 1.3 + 8)}px` }} />
  );

  return (
    <section className="sec clients" id="clients" aria-labelledby="clients-title" ref={root}>
      <div className="wrap">
        <div className="clients-panel lg lg--clients" ref={panel} style={vars}>
          <span className="lg-spot" ref={spot} aria-hidden="true" />
          {!reduced && (
            <button type="button" className="clients-motion lg-control" aria-pressed={paused} onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Resume client logo movement' : 'Pause client logo movement'}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="m8 5 11 7-11 7z" /> : <path d="M9 5v14M15 5v14" />}</svg>
            </button>
          )}
          <header className="clients-head">
            <p className="eyebrow">Our clients</p>
            <MaskedHeading ref={heading} tag="h2" id="clients-title" text={headline} accent="Meaningful partnerships." trigger={reduced ? 'view' : 'manual'} />
            <p className="clients-lede">Building meaningful connections with brands across industries through creativity, strategy and trust.</p>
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
