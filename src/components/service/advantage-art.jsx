import { Grad, Slab, Bar } from './ads-sculptures.jsx';

// Google Ads Section 03: six compact glass sculptures (viewBox 160 x 104) in the Stage 2B material (rear slab for thickness, graduated face, directional edge,
// specular, contact shadow; classes in solutions.css + advantage.css, tokens only). Decorative: no numbers, no data, nothing implies a result. One shared <Defs>
// is rendered once per section; every sculpture references its gradients by the "pa" prefix.
const P = 'pa', u = (k) => `url(#${P}${k})`;
export const Defs = () => <svg className="sc-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><Grad p={P} /></defs></svg>;
const Svg = ({ children }) => <svg className="pa-svg" viewBox="0 0 160 104" focusable="false" aria-hidden="true">{children}</svg>;
const Shadow = ({ rx = 46 }) => <ellipse cx="80" cy="98" rx={rx} ry="5" fill={u('k')} />;

const Precision = () => (
  <Svg>
    <Shadow rx={42} />
    <circle className="as-rear" cx="84" cy="55" r="39" />
    <circle cx="80" cy="50" r="39" fill={u('f')} stroke={u('e')} strokeWidth="1.1" />
    <circle className="pa-ring" cx="80" cy="50" r="27" /><circle className="pa-ring pa-ring-in" cx="80" cy="50" r="15" />
    <path className="pa-cross" d="M80 5v22M80 73v22M35 50h22M103 50h22" />
    <path className="as-hi" d="M53 28A33 33 0 0 1 75 15" />
    <g className="pa-foc"><circle className="as-halo-c" cx="80" cy="50" r="10" /><circle cx="80" cy="50" r="5.5" fill={u('n')} /></g>
  </Svg>
);

const Person = ({ x, y }) => (
  <g className="pa-node">
    <Slab p={P} x={x} y={y} w={28} h={28} r={8} rear={2} />
    <circle className="pa-pe" cx={x + 14} cy={y + 10.5} r="4.2" /><path className="pa-pe" d={`M${x + 6.5} ${y + 23}a7.5 7.5 0 0 1 15 0z`} />
  </g>
);
const Leads = () => (
  <Svg>
    <Shadow rx={40} />
    <path className="pa-ln" d="M42 32L60 42M118 32L100 42M80 70V62" />
    <Person x={14} y={18} /><Person x={118} y={18} /><Person x={66} y={68} />
    <g className="pa-crystal">
      <circle className="as-halo-c" cx="80" cy="44" r="26" />
      <path className="as-rear" d="M62 33h36l10 12-28 28-28-28z" transform="translate(3 4)" />
      <path d="M62 33h36l10 12H52z" fill={u('m')} /><path d="M52 45h56L80 73z" fill={u('p')} stroke={u('e')} strokeWidth="1" />
      <path className="pa-facet" d="M66 45l14 28 14-28M72 33l-4 12M88 33l4 12M62 33h36" />
      <path className="as-hi" d="M64 34h18" />
    </g>
  </Svg>
);

const Visibility = () => (
  <Svg>
    <Shadow rx={40} />
    <g className="pa-ghost" transform="rotate(30 80 50) translate(-12 8)"><path d="M80 8L108 42H92V84H68V42H52z" fill="none" stroke={u('e')} strokeWidth="1" /></g>
    <g className="pa-up">
      <g transform="rotate(30 80 50)">
        <path className="as-rear" d="M80 8L108 42H92V84H68V42H52z" transform="translate(4 5)" />
        <rect x="68" y="40" width="24" height="44" rx="3" fill={u('f')} stroke={u('e')} strokeWidth="1.1" />
        <path d="M80 8L108 42H52z" fill={u('m')} stroke="var(--offwhite)" strokeOpacity=".5" strokeWidth=".7" strokeLinejoin="round" />
        <path className="as-hi" d="M71 46v34" /><path className="pa-tip" d="M62 38L78 14" />
        <path className="as-halo pa-halo-arrow" d="M80 8L108 42H92V84H68V42H52z" />
      </g>
    </g>
  </Svg>
);

const Budget = () => (
  <Svg>
    <Shadow rx={40} />
    <circle className="as-rear" cx="83" cy="58" r="40" />
    <circle cx="80" cy="54" r="40" fill={u('f')} stroke={u('e')} strokeWidth="1.2" />
    <circle className="pa-bezel" cx="80" cy="54" r="32" />
    <path className="pa-tick" d="M57 77A32 32 0 1 1 103 77" />
    <path className="pa-arc-g" d="M57 77A32 32 0 0 1 49 54" />
    <path className="as-hi" d="M51 32A38 38 0 0 1 72 17" />
    <g className="pa-ptr"><path d="M80 54V27" className="pa-needle" /></g>
    <circle cx="80" cy="54" r="6" fill={u('n')} stroke="var(--offwhite)" strokeOpacity=".5" strokeWidth=".7" />
  </Svg>
);

const Bars = () => {
  const bars = [[22, 22], [50, 34], [78, 28], [106, 50]], base = 88;
  return (
    <Svg>
      <Shadow rx={52} />
      {bars.map(([x, h]) => (
        <g key={x}>
          <path className="pa-bs" d={`M${x + 18} ${base - h}l8 -6V${base - 6}l-8 6z`} />
          <rect x={x} y={base - h} width="18" height={h} rx="2" fill={u('f')} stroke={u('e')} strokeWidth="1" />
          <path className="pa-bt" d={`M${x} ${base - h}l8 -6h18l-8 6z`} />
        </g>
      ))}
      <g className="pa-trend">
        <path className="pa-tl-halo" d="M31 54L59 42L87 48L115 22" /><path className="pa-tl" d="M31 54L59 42L87 48L115 22" />
        {[[31, 54], [59, 42], [87, 48], [115, 22]].map(([x, y]) => <circle key={x} className="pa-dot" cx={x} cy={y} r="3" fill={u('n')} />)}
      </g>
    </Svg>
  );
};

const Sales = () => (
  <Svg>
    <Shadow rx={42} />
    <path className="pa-handle" d="M62 40C62 18 90 18 90 40" />
    <Slab p={P} x={42} y={36} w={64} h={54} r={10} rear={4} halo />
    <rect className="as-pill" x="56" y="70" width="22" height="5" rx="2.5" /><Bar x={56} y={80} w={36} />
    <g className="pa-conf">
      <circle className="as-rear" cx="116" cy="34" r="17" />
      <circle cx="113" cy="30" r="17" fill={u('m')} stroke="var(--offwhite)" strokeOpacity=".6" strokeWidth=".8" />
      <circle className="pa-conf-in" cx="113" cy="30" r="12" />
      <path className="pa-check" d="M106.5 30.5l5 5 9-10" />
      <circle className="as-halo-c" cx="113" cy="30" r="21" />
    </g>
  </Svg>
);

export const GROWTH_ART = [Precision, Leads, Visibility, Budget, Bars, Sales];
