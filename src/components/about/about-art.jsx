// Decorative SVG sculptures for the About Us page (all aria-hidden, no canvas, no WebGL). Colours come from the page tokens through CSS (currentColor and
// the .ab-* classes in about-page.css); the only literals are gradient stops inside <defs>, in the Obsidian Violet palette.
import { ABOUT } from '../../data/about-content.js';

const Grad = ({ id, a = 0.34, b = 0.04 }) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C4B5FD" stopOpacity={a} /><stop offset="1" stopColor="#6B42C9" stopOpacity={b} /></linearGradient>
);

// Hero: a dimensional optical glass prism around one golden pixel; five optical fibres leave it (creativity, design, technology, strategy, growth).
export function PrismHero() {
  const ys = [50, 100, 150, 200, 250];
  return (
    <svg className="ab-prism" viewBox="0 0 520 300" aria-hidden="true" focusable="false">
      <defs><Grad id="pr-a" a=".42" b=".06" /><Grad id="pr-b" a=".22" b=".02" /><Grad id="pr-c" a=".3" b=".05" />
        <radialGradient id="pr-glow"><stop offset="0" stopColor="#D4B77A" stopOpacity=".75" /><stop offset="1" stopColor="#D4B77A" stopOpacity="0" /></radialGradient></defs>
      <g className="ab-fibres">{ys.map((y, i) => (
        <g key={y} className="ab-fibre"><path className="ab-fibre-line" pathLength="1" d={`M205 150 C 270 150, 300 ${y}, 380 ${y} L 440 ${y}`} /><circle className="ab-fibre-dot" cx="440" cy={y} r="3.5" />
          <text className="ab-fibre-label" x="452" y={y + 4}>{ABOUT.hero.fibres[i]}</text></g>))}</g>
      <g className="ab-prism-glass">
        <polygon className="ab-pl ab-pl-top" points="130,52 205,92 130,132 55,92" fill="url(#pr-a)" />
        <polygon className="ab-pl ab-pl-left" points="55,92 130,132 130,228 55,188" fill="url(#pr-b)" />
        <polygon className="ab-pl ab-pl-right" points="130,132 205,92 205,188 130,228" fill="url(#pr-c)" />
      </g>
      <circle className="ab-px-glow" cx="130" cy="140" r="34" fill="url(#pr-glow)" />
      <rect className="ab-px" x="123" y="133" width="14" height="14" />
    </svg>
  );
}

// Story: pixels converging into a diamond (a rhombus of 25 squares, gold at the centre).
const CELLS = [];
for (let y = -3; y <= 3; y += 1) for (let x = -3; x <= 3; x += 1) if (Math.abs(x) + Math.abs(y) <= 3) CELLS.push([x, y]);
export function PixelIdentity() {
  return (
    <svg className="ab-pixels" viewBox="-110 -110 220 220" aria-hidden="true" focusable="false">
      {CELLS.map(([x, y], i) => <rect key={i} className={`ab-cell${x === 0 && y === 0 ? ' ab-cell-gold' : ''}`} x={x * 28 - 11} y={y * 28 - 11} width="22" height="22" rx="3" />)}
    </svg>
  );
}

// Creative DNA sculptures.
export function VisionSphere() {
  return (
    <svg className="ab-sculpt" viewBox="0 0 200 160" aria-hidden="true" focusable="false">
      <defs><radialGradient id="vs-g" cx=".35" cy=".3"><stop offset="0" stopColor="#F2EEFA" stopOpacity=".5" /><stop offset=".55" stopColor="#C4B5FD" stopOpacity=".14" /><stop offset="1" stopColor="#6B42C9" stopOpacity=".06" /></radialGradient>
        <radialGradient id="vs-f"><stop offset="0" stopColor="#D4B77A" stopOpacity=".8" /><stop offset="1" stopColor="#D4B77A" stopOpacity="0" /></radialGradient></defs>
      <g className="ab-s-shape">
        <circle className="ab-line" cx="100" cy="80" r="58" fill="url(#vs-g)" />
        <ellipse className="ab-line ab-line-soft" cx="100" cy="80" rx="58" ry="20" fill="none" />
        <ellipse className="ab-line ab-line-soft" cx="100" cy="80" rx="20" ry="58" fill="none" />
        <path className="ab-line" d="M62 50 A 50 50 0 0 1 112 30" fill="none" />
      </g>
      <circle className="ab-s-glow" cx="100" cy="80" r="22" fill="url(#vs-f)" /><circle className="ab-s-gold" cx="100" cy="80" r="4.5" />
    </svg>
  );
}
export function MissionPrism() {
  return (
    <svg className="ab-sculpt" viewBox="0 0 200 160" aria-hidden="true" focusable="false">
      <defs><Grad id="mp-a" a=".4" b=".06" /><Grad id="mp-b" a=".2" b=".02" /></defs>
      <g className="ab-s-shape">
        <polygon className="ab-line" points="40,108 100,30 100,108" fill="url(#mp-a)" />
        <polygon className="ab-line" points="100,30 160,108 100,108" fill="url(#mp-b)" />
        <polygon className="ab-line ab-line-soft" points="40,108 100,108 160,108 100,128" fill="url(#mp-b)" />
      </g>
      <path className="ab-s-beam" pathLength="1" d="M100 30 L100 8" /><circle className="ab-s-gold" cx="100" cy="8" r="3.5" />
    </svg>
  );
}
export function ValuesLayers() {
  return (
    <svg className="ab-sculpt" viewBox="0 0 200 160" aria-hidden="true" focusable="false">
      <defs><Grad id="vl-a" a=".36" b=".05" /><Grad id="vl-b" a=".26" b=".04" /><Grad id="vl-c" a=".18" b=".03" /></defs>
      <g className="ab-s-shape">
        <polygon className="ab-line" points="100,104 160,124 100,144 40,124" fill="url(#vl-c)" />
        <polygon className="ab-line" points="100,74 160,94 100,114 40,94" fill="url(#vl-b)" />
        <polygon className="ab-line" points="100,44 160,64 100,84 40,64" fill="url(#vl-a)" />
        <path className="ab-line ab-line-soft" d="M100 64 V124 M62 74 V114 M138 74 V114" fill="none" />
      </g>
      <circle className="ab-s-gold" cx="100" cy="64" r="3.5" />
    </svg>
  );
}

// Closing: a transparent infinity-shaped optical sculpture; one champagne-gold light travels through it once.
export function InfinityGlass() {
  const d = 'M100 60 C 60 12, 8 12, 8 60 C 8 108, 60 108, 100 60 C 140 12, 192 12, 192 60 C 192 108, 140 108, 100 60 Z';
  return (
    <svg className="ab-infinity" viewBox="0 0 200 120" aria-hidden="true" focusable="false">
      <defs><linearGradient id="inf-g" x1="0" x2="1"><stop offset="0" stopColor="#C4B5FD" stopOpacity=".75" /><stop offset=".5" stopColor="#F2EEFA" stopOpacity=".9" /><stop offset="1" stopColor="#A18BCB" stopOpacity=".75" /></linearGradient></defs>
      <path className="ab-inf-tube" d={d} /><path className="ab-inf-line" d={d} stroke="url(#inf-g)" /><path className="ab-inf-light" pathLength="1000" d={d} />
    </svg>
  );
}
