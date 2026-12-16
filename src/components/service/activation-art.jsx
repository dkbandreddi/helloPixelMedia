import { Grad } from './ads-sculptures.jsx';

// Google Ads Section 06: the Conversion Gateway sculpture (viewBox 220 x 150): three layered glass rings (stacked, so they read as a gate), a faceted champagne
// gold crystal at the centre, four fine lavender fibres converging on it and a soft radial light. Static and complete at rest; the entrance briefly lights the
// rings and the crystal (CampaignActivation.jsx). Decorative. Colours: classes in activation.css (tokens). Gradient ids use the "ca" prefix.
const P = 'ca', u = (k) => `url(#${P}${k})`;
const RINGS = [[96, 40, 112], [72, 30, 100], [48, 21, 90]]; // rx, ry, cy (top to bottom of the stack reads outside-in)
export default function ActivationArt() {
  return (
    <svg className="ca-svg" viewBox="0 0 220 150" focusable="false" aria-hidden="true">
      <defs><Grad p={P} /><radialGradient id="ca-light"><stop className="st-gl" stopOpacity=".5" offset="0" /><stop className="st-v" stopOpacity="0" offset="1" /></radialGradient></defs>
      <ellipse className="ca-glow" cx="110" cy="62" rx="100" ry="58" fill="url(#ca-light)" />
      <ellipse cx="110" cy="140" rx="84" ry="7" fill={u('k')} />
      <path className="ca-fibre" d="M6 40C52 40 74 58 98 62M214 40C168 40 146 58 122 62M14 112C54 108 84 82 100 70M206 112C166 108 136 82 120 70" />
      {RINGS.map(([rx, ry, cy], i) => (
        <g key={rx} className={`ca-ring ca-ring-${i}`}>
          <ellipse className="as-rear" cx="110" cy={cy + 4} rx={rx} ry={ry} />
          <ellipse cx="110" cy={cy} rx={rx} ry={ry} fill={u('f')} stroke={u('e')} strokeWidth="1.1" />
          <ellipse className="ca-ring-in" cx="110" cy={cy} rx={rx - 10} ry={ry - 5} />
        </g>
      ))}
      <g className="ca-crystal">
        <path className="as-rear" d="M92 30h36l12 16-30 36-30-36z" transform="translate(3 4)" />
        <path d="M92 30h36l12 16H80z" fill={u('m')} />
        <path d="M80 46h60L110 82z" fill={u('m')} fillOpacity=".78" stroke="var(--offwhite)" strokeOpacity=".5" strokeWidth=".8" strokeLinejoin="round" />
        <path className="ca-facet" d="M98 46l12 36 12-36M104 30l-6 16M116 30l6 16" />
        <path className="as-hi" d="M94 31h20" />
        <circle className="as-halo-c ca-halo" cx="110" cy="56" r="34" />
      </g>
    </svg>
  );
}
