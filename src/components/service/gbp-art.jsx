// Original isometric artwork for the Google Business Profile page: "the Obsidian City", a scale model of a street of small businesses.
// Plain SVG (no WebGL, no images). One projection for the whole scene: grid units (x, y) and height z in px -> screen. 1 grid unit = U px.
// Colours live in gbp.css (.gb-*). Used by GbpHero (animated entrance) and GbpSections (the static closing sculpture).
const U = 36, CX = 260, CY = 150, A = 0.866 * U, B = 0.5 * U;
export const iso = (x, y, z = 0) => [CX + (x - y) * A, CY + (x + y) * B - z];
const pts = (list) => list.map((p) => iso(...p).map((n) => n.toFixed(1)).join(',')).join(' ');
const rnd = (seed) => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507)) >>> 0) / 4294967296; };

// One box. z0 = base height, h = its height, p = probability that a window is lit, lit = class for lit windows, tier = a smaller box set on top (a setback).
export function Prism({ id, x, y, w, d, h, z0 = 0, tone = 'a', p = 0.14, lit = 'gb-lit', tier, front, name }) {
  const r = rnd(id), top = z0 + h;
  const face = (width, flip) => {
    const n = Math.floor((width - 0.12) / 0.3), rows = Math.floor((h - 18) / 16);
    if (n < 1 || rows < 1) return null;
    const off = (width - n * 0.3) / 2, [ox, oy] = flip ? iso(x + w, y, z0) : iso(x, y + d, z0);
    const cells = [];
    for (let c = 0; c < n; c++) for (let k = 0; k < rows; k++) if (r() < p) cells.push(<rect key={`${c}-${k}`} className={lit} x={c * 0.3 + 0.07} y={16 + k * 16 + 5} width="0.16" height="8" />);
    return (
      <g transform={`matrix(${flip ? -A : A} ${B} 0 -1 ${ox.toFixed(1)} ${oy.toFixed(1)})`}>
        <g transform={`translate(${off} 0)`}><rect x="0" y="16" width={n * 0.3} height={rows * 16} fill="url(#gb-win)" />{cells}</g>
      </g>
    );
  };
  return (
    <g className={`gb-b gb-t-${tone}${name ? ` ${name}` : ''}`} data-depth={x + w + y + d}>
      <polygon className="gb-fl" points={pts([[x, y + d, z0], [x + w, y + d, z0], [x + w, y + d, top], [x, y + d, top]])} />
      <polygon className="gb-fr" points={pts([[x + w, y, z0], [x + w, y + d, z0], [x + w, y + d, top], [x + w, y, top]])} />
      <polygon className="gb-sheen" points={pts([[x + w, y, z0], [x + w, y + d, z0], [x + w, y + d, top], [x + w, y, top]])} />
      {face(w, false)}{face(d, true)}
      <polygon className="gb-ft" points={pts([[x, y, top], [x + w, y, top], [x + w, y + d, top], [x, y + d, top]])} />
      <polyline className="gb-edge" points={pts([[x, y + d, top], [x + w, y + d, top], [x + w, y, top]])} />
      <line className="gb-edge" x1={iso(x + w, y + d, z0)[0]} y1={iso(x + w, y + d, z0)[1]} x2={iso(x + w, y + d, top)[0]} y2={iso(x + w, y + d, top)[1]} />
      {front}
      {tier && <Prism id={`${id}t`} z0={top} tone={tone} p={p} lit={lit} {...tier} />}
    </g>
  );
}

export const Defs = () => (
  <defs>
    <pattern id="gb-win" patternUnits="userSpaceOnUse" width="0.3" height="16"><rect x="0.07" y="5" width="0.16" height="8" rx="0.02" className="gb-w" /></pattern>
    <linearGradient id="gb-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" className="gb-gold-a" /><stop offset="1" className="gb-gold-b" /></linearGradient>
    <linearGradient id="gb-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
  </defs>
);

// the platform: a slab, nine paved lots and the streets between them (lots 0.1-1.9, 2.7-4.3, 5.1-6.9; streets 1.9-2.7 and 4.3-5.1)
export function Platform() {
  const lots = [[0.1, 1.9], [2.7, 4.3], [5.1, 6.9]];
  return (
    <g className="gb-plat">
      <polygon className="gb-slab-l" points={pts([[0, 7, 0], [7, 7, 0], [7, 7, -14], [0, 7, -14]])} />
      <polygon className="gb-slab-r" points={pts([[7, 0, 0], [7, 7, 0], [7, 7, -14], [7, 0, -14]])} />
      <polygon className="gb-top" points={pts([[0, 0, 0], [7, 0, 0], [7, 7, 0], [0, 7, 0]])} />
      <polyline className="gb-edge" points={pts([[0, 7, 0], [7, 7, 0], [7, 0, 0]])} />
      <g className="gb-roads">
        {[1.9, 4.3].map((a) => <polygon key={`v${a}`} points={pts([[a, 0, 0], [a + 0.8, 0, 0], [a + 0.8, 7, 0], [a, 7, 0]])} />)}
        {[1.9, 4.3].map((a) => <polygon key={`h${a}`} points={pts([[0, a, 0], [7, a, 0], [7, a + 0.8, 0], [0, a + 0.8, 0]])} />)}
        {[2.3, 4.7].map((a) => <polyline key={`dv${a}`} className="gb-dash" points={pts([[a, 0.1, 0], [a, 6.9, 0]])} />)}
        {[2.3, 4.7].map((a) => <polyline key={`dh${a}`} className="gb-dash" points={pts([[0.1, a, 0], [6.9, a, 0]])} />)}
      </g>
      {lots.flatMap(([x0, x1], i) => lots.map(([y0, y1], j) => <polygon key={`${i}${j}`} className="gb-lot" points={pts([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]])} />))}
    </g>
  );
}

// a circle on the ground plane is an ellipse: rx = r * U * 1.2247, ry = r * U * 0.7071
export const Ring = ({ r, cx = 3.5, cy = 3.5, className = 'gb-ring' }) => {
  const [x, y] = iso(cx, cy, 0);
  return <ellipse className={className} cx={x} cy={y} rx={r * U * 1.2247} ry={r * U * 0.7071} />;
};

// the champagne location marker; its tip sits at (0,0), so place it with a translate
export const Pin = () => (
  <g className="gb-pin-in">
    <path className="gb-pin" d="M0 0C-12-16-17-25-17-34a17 17 0 1 1 34 0C17-25 12-16 0 0Z" />
    <circle className="gb-pin-dot" cx="0" cy="-34" r="6.5" />
  </g>
);
