// The four campaign sculptures of Google Ads Section 02, "The Advertising Showcase": one hand-built SVG each (viewBox 320 x 164), decorative, no script, no
// filters, no animation at rest. Material system (shared by all four, see Slab and Defs): a rear glass slab offset a few units for perceived thickness, a face
// with a graduated tint, an edge stroke that is bright on the top-left and fades away on the bottom-right (never a uniform outline), a top-edge highlight, a
// diagonal specular band and a radial contact shadow. Colours come from the CSS classes in solutions.css (design tokens), never from literals here, so the
// static prerender keeps them (the prerender strips style attributes). Hover motion is CSS transform/opacity on the named groups; see solutions.css.
// Every word drawn in a sculpture is an illustrative label, not a claim about any business or result.
const ST = (c, o, at) => <stop className={`st-${c}`} stopOpacity={o} offset={at} />;

export function Grad({ p }) {
  return (
    <>
      <linearGradient id={`${p}f`} x1="0" y1="0" x2="1" y2="1">{ST('w', 0.24, 0)}{ST('l', 0.08, 0.45)}{ST('d', 0.6, 1)}</linearGradient>
      <linearGradient id={`${p}e`} x1="0" y1="0" x2="1" y2="1">{ST('w', 0.92, 0)}{ST('l', 0.38, 0.34)}{ST('l', 0.12, 0.7)}{ST('v', 0.3, 1)}</linearGradient>
      <linearGradient id={`${p}g`} x1="0" y1="0" x2="1" y2="1">{ST('gl', 0.95, 0)}{ST('g', 0.5, 0.4)}{ST('l', 0.14, 0.8)}</linearGradient>
      <linearGradient id={`${p}s`} x1="0" y1="0" x2="1" y2="1">{ST('w', 0.3, 0)}{ST('w', 0, 1)}</linearGradient>
      <radialGradient id={`${p}k`}>{ST('d', 0.6, 0)}{ST('d', 0, 1)}</radialGradient>
      <linearGradient id={`${p}m`} x1="0" y1="0" x2="1" y2="1">{ST('gl', 1, 0)}{ST('g', 1, 0.45)}{ST('gd', 1, 1)}</linearGradient>
      <linearGradient id={`${p}t`} x1="0" y1="0" x2="0" y2="1">{ST('l', 0.34, 0)}{ST('d', 0.6, 1)}</linearGradient>
      <linearGradient id={`${p}p`} x1="0" y1="0" x2="1" y2="1">{ST('l', 0.9, 0)}{ST('v', 0.7, 1)}</linearGradient>
      <linearGradient id={`${p}r`} x1="0" y1="0" x2="0" y2="1">{ST('v', 0.6, 0)}{ST('d', 0.96, 1)}</linearGradient>
      <radialGradient id={`${p}n`} cx="0.35" cy="0.35" r="0.8">{ST('gl', 1, 0)}{ST('g', 0.75, 0.55)}{ST('gd', 0.5, 1)}</radialGradient>
      <radialGradient id={`${p}b`}>{ST('v', 0.55, 0)}{ST('v', 0, 1)}</radialGradient>
    </>
  );
}
// Section 02's per-sculpture defs: the shared gradients plus the two clip paths its Display and Video scenes use.
function Defs({ p }) {
  return (
    <defs>
      <Grad p={p} />
      <clipPath id={`${p}c`}><rect x="32" y="42" width="198" height="66" rx="7" /></clipPath>
      <clipPath id={`${p}v`}><rect x="30" y="18" width="234" height="106" rx="8" /></clipPath>
    </defs>
  );
}

// A glass slab: rear slab (thickness), face, directional edge, top-edge highlight, specular band, optional halo (the hover outline).
export function Slab({ p, x, y, w, h, r = 10, gold, rear = 4, cls = '', halo }) {
  return (
    <g className={`as-slab ${cls}`}>
      <rect className="as-rear" x={x + rear} y={y + rear * 1.25} width={w} height={h} rx={r} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={`url(#${p}f)`} stroke={`url(#${p}${gold ? 'g' : 'e'})`} strokeWidth="1.1" />
      <path d={`M${x + 2} ${y + 3}H${x + w * 0.55}L${x + 2} ${y + h * 0.75}Z`} fill={`url(#${p}s)`} />
      <path className="as-hi" d={`M${x + r} ${y + 0.6}H${x + w - r}`} />
      {halo && <rect className="as-halo" x={x} y={y} width={w} height={h} rx={r} />}
    </g>
  );
}
export const Bar = ({ x, y, w, o = 0.3 }) => <rect className="as-line" x={x} y={y} width={w} height="3" rx="1.5" opacity={o} />;
const Sky = ({ className }) => <ellipse className={className} cx="160" cy="154" rx="116" ry="7" />;

export const SearchSculpture = () => {
  const p = 'as1';
  return (
    <svg className="as-svg" viewBox="0 0 320 164" focusable="false" aria-hidden="true">
      <Defs p={p} />
      <ellipse cx="160" cy="152" rx="112" ry="8" fill={`url(#${p}k)`} />
      <g transform="translate(0 12) skewY(-5)">
        <g className="as-b3"><Slab p={p} x={50} y={106} w={226} h={32} r={9} rear={3} /><Bar x={64} y={116} w={118} /><Bar x={64} y={124} w={78} o={0.2} /></g>
        <g className="as-b2"><Slab p={p} x={38} y={90} w={232} h={34} r={9} rear={3} /><Bar x={52} y={101} w={132} /><Bar x={52} y={109} w={88} o={0.2} /></g>
        <g className="as-fg">
          <Slab p={p} x={26} y={44} w={240} h={58} r={11} gold rear={5} halo />
          <rect className="as-pill" x="38" y="52" width="66" height="14" rx="5" />
          <text className="as-tx as-tx-g" x="45" y="62" fontSize="8" fontWeight="600" letterSpacing=".6">SPONSORED</text>
          <text className="as-tx as-tx-w" x="38" y="86" fontSize="17" fontWeight="700">Your Business</text>
          <rect className="as-line" x="38" y="92" width="96" height="3" rx="1.5" opacity=".55" />
          <circle className="as-arrow" cx="244" cy="72" r="12" />
          <path className="as-arrow-p" d="M238 72h12M245 67l5 5-5 5" />
        </g>
        <g className="as-bar">
          <Slab p={p} x={16} y={2} w={262} h={32} r={16} rear={3} halo />
          <circle className="as-ic" cx="37" cy="18" r="6" /><path className="as-ic" d="M41.5 22.5L47 28" />
          <text className="as-tx as-tx-w" x="56" y="22" fontSize="12.5" opacity=".88">Find the right business</text>
        </g>
      </g>
    </svg>
  );
};

export const DisplaySculpture = () => {
  const p = 'as2';
  return (
    <svg className="as-svg" viewBox="0 0 320 164" focusable="false" aria-hidden="true">
      <Defs p={p} />
      <ellipse cx="150" cy="152" rx="118" ry="8" fill={`url(#${p}k)`} />
      <g transform="translate(0 12) skewY(-5)">
        <g className="as-back"><Slab p={p} x={172} y={2} w={124} h={92} r={10} rear={3} /></g>
        <Slab p={p} x={20} y={20} w={222} h={122} r={12} rear={5} />
        <circle className="as-dot as-dot-g" cx="34" cy="31" r="2.6" /><circle className="as-dot" cx="43" cy="31" r="2.6" /><circle className="as-dot" cx="52" cy="31" r="2.6" />
        <g className="as-ad">
          <rect x="32" y="42" width="198" height="66" rx="7" fill={`url(#${p}r)`} />
          <g clipPath={`url(#${p}c)`}>
            <ellipse cx="150" cy="70" rx="90" ry="40" fill={`url(#${p}b)`} />
            <circle cx="202" cy="62" r="12" fill={`url(#${p}n)`} />
            <path className="as-m1" d="M32 108L84 64l28 24 38-32 46 52z" /><path className="as-m2" d="M32 108l40-22 40 22z" />
          </g>
          <rect className="as-adedge" x="32" y="42" width="198" height="66" rx="7" /><rect className="as-halo" x="32" y="42" width="198" height="66" rx="7" />
          <text className="as-tx as-tx-w" x="44" y="66" fontSize="15" fontWeight="800">BE SEEN.</text>
          <rect className="as-cta" x="44" y="74" width="52" height="14" rx="4" />
          <text className="as-tx as-tx-d" x="51" y="84" fontSize="7.5" fontWeight="700" letterSpacing=".5">DISCOVER</text>
        </g>
        <Bar x={32} y={120} w={124} o={0.34} /><Bar x={32} y={128} w={84} o={0.22} />
        <g className="as-fl">
          <Slab p={p} x={176} y={82} w={106} h={64} r={9} gold rear={4} halo />
          <text className="as-tx as-tx-w" x="187" y="97" fontSize="7.5" fontWeight="600" letterSpacing=".5" opacity=".85">YOUR BRAND</text>
          <circle cx="262" cy="106" r="6" fill={`url(#${p}n)`} />
          <path className="as-m1" d="M187 138l28-28 18 16 14-10 24 22z" />
        </g>
      </g>
    </svg>
  );
};

export const ShoppingSculpture = () => {
  const p = 'as3';
  return (
    <svg className="as-svg" viewBox="0 0 320 164" focusable="false" aria-hidden="true">
      <Defs p={p} />
      <ellipse cx="160" cy="152" rx="124" ry="8" fill={`url(#${p}k)`} />
      <g className="as-side as-side--l">
        <Slab p={p} x={34} y={28} w={78} h={114} r={10} rear={4} />
        <rect x="42" y="36" width="62" height="64" rx="7" fill={`url(#${p}t)`} />
        <path d="M63 56C63 38 85 38 85 56" className="as-handle" />
        <path className="as-bag" fill={`url(#${p}p)`} d="M52 56h42l5 36H47z" /><path className="as-hl" d="M56 60l-3 28" />
        <Bar x={44} y={110} w={46} o={0.34} /><Bar x={44} y={118} w={30} o={0.2} />
      </g>
      <g className="as-side as-side--r">
        <Slab p={p} x={208} y={28} w={78} h={114} r={10} rear={4} />
        <rect x="216" y="36" width="62" height="64" rx="7" fill={`url(#${p}t)`} />
        <path className="as-band" d="M228 76C226 46 268 46 266 76" />
        <rect className="as-cup" x="221" y="72" width="13" height="25" rx="6.5" /><rect className="as-cup" x="260" y="72" width="13" height="25" rx="6.5" />
        <path className="as-hl" d="M225 78v12M264 78v12" />
        <Bar x={218} y={110} w={46} o={0.34} /><Bar x={218} y={118} w={30} o={0.2} />
      </g>
      <g className="as-hero">
        <Slab p={p} x={110} y={8} w={100} h={142} r={12} gold rear={5} halo />
        <rect x="118" y="16" width="84" height="94" rx="9" className="as-inset" />
        <ellipse cx="160" cy="98" rx="26" ry="4.5" fill={`url(#${p}k)`} />
        <circle cx="160" cy="76" r="20" fill="none" stroke={`url(#${p}m)`} strokeWidth="6.5" />
        <path className="as-shine" d="M143 70A20 20 0 0 1 158 56" />
        <path className="as-gem-a" d="M150 31h20l7 8h-34z" /><path className="as-gem-b" d="M143 39h34l-17 16z" />
        <path className="as-gem-l" d="M150 31l-7 8 17 16M170 31l7 8-17 16M153 39l7-8 7 8" />
        <Bar x={122} y={118} w={50} o={0.4} /><Bar x={122} y={126} w={34} o={0.24} />
        <rect className="as-cta" x="174" y="123" width="26" height="9" rx="4.5" />
      </g>
    </svg>
  );
};

export const VideoSculpture = () => {
  const p = 'as4';
  return (
    <svg className="as-svg" viewBox="0 0 320 164" focusable="false" aria-hidden="true">
      <Defs p={p} />
      <ellipse cx="160" cy="154" rx="122" ry="7" fill={`url(#${p}k)`} />
      <g transform="translate(0 10) skewY(-4)">
        <g className="as-back"><Slab p={p} x={38} y={22} w={252} h={128} r={14} rear={3} /></g>
        <Slab p={p} x={22} y={8} w={252} h={134} r={14} rear={5} />
        <rect x="30" y="18" width="234" height="106" rx="8" fill={`url(#${p}r)`} />
        <g clipPath={`url(#${p}v)`}>
          <ellipse cx="150" cy="62" rx="110" ry="52" fill={`url(#${p}b)`} />
          <circle cx="214" cy="46" r="17" fill={`url(#${p}n)`} opacity=".9" />
          <path className="as-m1" d="M30 124L88 56l40 40 42-32 60 60z" /><path className="as-m2" d="M30 124l70-38 50 26 46-28 68 40z" />
          <path className="as-horizon" d="M30 122Q150 54 264 118" />
          <path className="as-spec2" d="M30 18h110L30 96z" />
        </g>
        <rect className="as-rear-line" x="30" y="18" width="234" height="106" rx="8" />
        <rect className="as-chip-ad" x="38" y="26" width="26" height="13" rx="4" /><text className="as-tx as-tx-d" x="44" y="35.5" fontSize="8" fontWeight="700">AD</text>
        <g className="as-playg">
          <circle cx="150" cy="75" r="25" fill={`url(#${p}k)`} />
          <circle className="as-disc" cx="147" cy="70" r="24" /><circle className="as-disc-ring" cx="147" cy="70" r="19" /><circle className="as-halo-c" cx="147" cy="70" r="26" />
          <path className="as-tri" d="M140 58v24l22-12z" />
        </g>
        <rect className="as-track" x="40" y="112" width="214" height="4" rx="2" />
        <rect className="as-prog" x="40" y="112" width="82" height="4" rx="2" />
        <circle className="as-knob" cx="122" cy="114" r="4.6" />
      </g>
    </svg>
  );
};

export const ICON = { // campaign icons (24px line set, same family as the hero capsules)
  search: <g><circle cx="10.5" cy="10.5" r="6" /><path d="M15.2 15.2L21 21" /></g>,
  display: <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 16l5-4 4 3 3-2 6 4" />,
  shopping: <path d="M6 8h12l1 12H5zM9 8a3 3 0 016 0" />,
  youtube: <g><path d="M3 8a3 3 0 013-3h12a3 3 0 013 3v8a3 3 0 01-3 3H6a3 3 0 01-3-3z" /><path d="M10 9.5v5l4.5-2.5z" /></g>,
};
export const SCULPTURE = [SearchSculpture, DisplaySculpture, ShoppingSculpture, VideoSculpture];
export const ICON_KEYS = ['search', 'display', 'shopping', 'youtube'];
