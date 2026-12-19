// Original conceptual cinema camera for the Cinematic Video Production page, drawn in SVG (no canvas, no WebGL, no real camera model).
// One oblique projection (depth runs up and to the right) so the camera, the lens barrel and the optical elements share one coherent axis:
// P(x, y, z) -> [OX + x + KX*z, OY + y + KY*z]. z = 0 is the body's front face; negative z comes toward the viewer.
// The lens is six units (mount, rear group, iris, glass group, focus ring, front element) that slide along that axis; `dz` is each unit's exploded offset.
export const OX = 380, OY = 235, KX = 0.5, KY = -0.3;
export const P = (x, y, z = 0) => [OX + x + KX * z, OY + y + KY * z];
const pts = (a) => a.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

export const UNITS = [
  { id: 'mount', z0: -14, z1: -30, r: 64, dz: -130, kind: 'ring' },
  { id: 'rear', z0: -30, z1: -66, r: 58, dz: -180, kind: 'rear', el: { z: -50, r: 38 } },
  { id: 'iris', z0: -66, z1: -100, r: 62, dz: -230, kind: 'iris', el: { z: -84, r: 48 }, ticks: true },
  { id: 'mid', z0: -100, z1: -138, r: 58, dz: -280, kind: 'group', el: { z: -120, r: 48 } },
  { id: 'focus', z0: -138, z1: -184, r: 63, dz: -330, kind: 'group', el: { z: -164, r: 50 }, knurl: true, ticks: true },
  { id: 'front', z0: -184, z1: -216, r: 61, dz: -380, kind: 'front', el: { z: -206, r: 52 } },
];

// light travels front to back along the axis (decorative beam; opacity animated by the hero)
export const BEAM = [P(-60, -56, -640), P(-60, 56, -640), P(-14, 16, -8), P(-14, -16, -8)];

export function Defs() {
  const [ax, ay] = P(0, 0, 0), n = [0.514, 0.857], R = 68;
  return (
    <defs>
      <linearGradient id="cv-barrel" gradientUnits="userSpaceOnUse" x1={ax - n[0] * R} y1={ay - n[1] * R} x2={ax + n[0] * R} y2={ay + n[1] * R}>
        <stop offset="0" stopColor="#5b4c8c" /><stop offset=".09" stopColor="#8d7dc0" /><stop offset=".24" stopColor="#52437e" /><stop offset=".5" stopColor="#2a2146" /><stop offset=".78" stopColor="#151025" /><stop offset=".93" stopColor="#0d0818" /><stop offset="1" stopColor="#352a55" />
      </linearGradient>
      <linearGradient id="cv-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#30264d" /><stop offset=".45" stopColor="#1a1330" /><stop offset="1" stopColor="#0e0919" /></linearGradient>
      <linearGradient id="cv-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1c1530" /><stop offset="1" stopColor="#0b0713" /></linearGradient>
      <linearGradient id="cv-top" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#2b2146" /><stop offset="1" stopColor="#44366e" /></linearGradient>
      <linearGradient id="cv-rod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6e6188" /><stop offset=".5" stopColor="#2a2144" /><stop offset="1" stopColor="#120c1f" /></linearGradient>
      <linearGradient id="cv-screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1d1a3a" /><stop offset="1" stopColor="#0a0816" /></linearGradient>
      <linearGradient id="cv-sens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4b3b7a" /><stop offset=".5" stopColor="#241a40" /><stop offset="1" stopColor="#6b5a3a" /></linearGradient>
      <radialGradient id="cv-glass-f" cx=".38" cy=".34" r=".8"><stop offset="0" stopColor="#4a3a7e" /><stop offset=".5" stopColor="#1e1638" /><stop offset=".85" stopColor="#0d0818" /><stop offset="1" stopColor="#2a2048" /></radialGradient>
      <radialGradient id="cv-glass-g" cx=".4" cy=".36" r=".85"><stop offset="0" stopColor="#3e3168" /><stop offset=".6" stopColor="#1a1330" /><stop offset="1" stopColor="#0c0817" /></radialGradient>
      <radialGradient id="cv-glass-r" cx=".5" cy=".5" r=".6"><stop offset="0" stopColor="#8a7440" /><stop offset=".35" stopColor="#3a2d52" /><stop offset="1" stopColor="#0c0817" /></radialGradient>
      <radialGradient id="cv-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff1c9" /><stop offset=".4" stopColor="#d4b77a" /><stop offset="1" stopColor="#d4b77a" stopOpacity="0" /></radialGradient>
      <linearGradient id="cv-beam" gradientUnits="userSpaceOnUse" x1={P(0, 0, -640)[0]} y1={P(0, 0, -640)[1]} x2={P(0, 0, -8)[0]} y2={P(0, 0, -8)[1]}><stop offset="0" stopColor="#f4dfa6" stopOpacity="0" /><stop offset=".5" stopColor="#e6c98a" stopOpacity=".5" /><stop offset="1" stopColor="#fff1c9" stopOpacity=".95" /></linearGradient>
      <radialGradient id="cv-shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#000" stopOpacity=".4" /><stop offset=".6" stopColor="#000" stopOpacity=".14" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      <radialGradient id="cv-coatg" cx=".5" cy=".5" r=".5"><stop offset=".55" stopColor="#7a5cc8" stopOpacity="0" /><stop offset=".85" stopColor="#8f6bd8" stopOpacity=".22" /><stop offset="1" stopColor="#d4b77a" stopOpacity=".28" /></radialGradient>
      <linearGradient id="cv-blade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b2f5e" /><stop offset=".5" stopColor="#1c1530" /><stop offset="1" stopColor="#0d0919" /></linearGradient>
      <linearGradient id="cv-edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d4b77a" stopOpacity=".05" /><stop offset=".5" stopColor="#ecd9a8" stopOpacity=".55" /><stop offset="1" stopColor="#d4b77a" stopOpacity=".05" /></linearGradient>
      <pattern id="cv-knurl" width="6" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-31)"><rect width="6" height="1.4" fill="#05030a" opacity=".5" /></pattern>
      <pattern id="cv-grip" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="#05030a" strokeWidth="1.2" opacity=".6" /></pattern>
      <pattern id="cv-pix" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4M0 0V4" stroke="#d4b77a" strokeWidth=".4" opacity=".28" /></pattern>
    </defs>
  );
}

function Glass({ kind, c, r }) {
  const [x, y] = c;
  if (kind === 'iris') {
    const blades = Array.from({ length: 9 }, (_, i) => <g key={i} transform={`rotate(${i * 40})`}><path className="cv-blade" d="M-6 -50L28 -40 16 -12-12-22Z" /><path className="cv-blade-hi" d="M-5 -48L26 -39" /><circle className="cv-pivot" cx="-1" cy="-44" r="1.8" /></g>);
    return (
      <g transform={`translate(${x} ${y}) scale(${r / 48})`}>
        <circle r="48" className="cv-ap-bg" /><circle r="26" fill="url(#cv-glow)" className="cv-ap-glow" />
        <g className="cv-blades">{blades}</g>
        <circle r="48" className="cv-ap-ring" />
      </g>
    );
  }
  const fill = kind === 'front' ? 'url(#cv-glass-f)' : kind === 'rear' ? 'url(#cv-glass-r)' : 'url(#cv-glass-g)';
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={fill} />
      <circle r={r * 0.96} fill="url(#cv-coatg)" /><circle r={r * 0.82} className="cv-coat" /><circle r={r * 0.56} className="cv-coat cv-coat2" />
      <circle cx={r * 0.14} cy={r * 0.12} r={r * 0.3} className="cv-inner" />
      <path className="cv-hi cv-hi2" d={`M${r * 0.2} ${r * 0.68}A${r * 0.7} ${r * 0.7} 0 0 0 ${r * 0.62} ${r * 0.28}`} />
      <path className="cv-hi" d={`M${-r * 0.72} ${-r * 0.1}A${r * 0.74} ${r * 0.74} 0 0 1 ${r * 0.1} ${-r * 0.72}`} />
      <ellipse className="cv-flare" cx={r * 0.34} cy={r * 0.4} rx={r * 0.26} ry={r * 0.1} transform={`rotate(-34 ${r * 0.34} ${r * 0.4})`} />
      {kind === 'front' && <circle className="cv-spec" cx={-r * 0.38} cy={-r * 0.44} r={r * 0.07} />}
    </g>
  );
}

function Unit({ u, i }) {
  const a = P(0, 0, u.z0), b = P(0, 0, u.z1), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]];
  const hull = pts([[a[0] + n[0] * u.r, a[1] + n[1] * u.r], [b[0] + n[0] * u.r, b[1] + n[1] * u.r], [b[0] - n[0] * u.r, b[1] - n[1] * u.r], [a[0] - n[0] * u.r, a[1] - n[1] * u.r]]);
  const ticks = u.ticks ? Array.from({ length: 13 }, (_, k) => { const s = Math.sin(((k - 6) * 11 * Math.PI) / 180) * u.r * 0.96, t0 = 0.28, t1 = k % 2 ? 0.5 : 0.7; const f = (t, e) => [a[0] + (b[0] - a[0]) * t + n[0] * e, a[1] + (b[1] - a[1]) * t + n[1] * e]; return <path key={k} className="cv-tick" d={`M${f(t0, s).map((q) => q.toFixed(1)).join(' ')}L${f(t1, s).map((q) => q.toFixed(1)).join(' ')}`} />; }) : null;
  const q = (o0, o1) => pts([[a[0] + n[0] * o0, a[1] + n[1] * o0], [b[0] + n[0] * o0, b[1] + n[1] * o0], [b[0] + n[0] * o1, b[1] + n[1] * o1], [a[0] + n[0] * o1, a[1] + n[1] * o1]]);
  const rim = `M${(a[0] + n[0] * u.r).toFixed(1)} ${(a[1] + n[1] * u.r).toFixed(1)}L${(b[0] + n[0] * u.r).toFixed(1)} ${(b[1] + n[1] * u.r).toFixed(1)}M${(a[0] - n[0] * u.r).toFixed(1)} ${(a[1] - n[1] * u.r).toFixed(1)}L${(b[0] - n[0] * u.r).toFixed(1)} ${(b[1] - n[1] * u.r).toFixed(1)}`;
  const hole = u.r - 9, e = u.el ? P(0, 0, u.el.z) : null;
  return (
    <g className="cv-el" data-id={u.id} data-dx={(KX * u.dz).toFixed(1)} data-dy={(KY * u.dz).toFixed(1)}>
      <circle cx={a[0]} cy={a[1]} r={u.r} className="cv-back" />
      <polygon points={hull} fill="url(#cv-barrel)" />
      {(u.knurl || u.kind === 'iris') && <polygon points={hull} fill="url(#cv-knurl)" opacity={u.knurl ? 1 : 0.55} />}
      <polygon points={q(u.r * 0.6, u.r * 0.7)} className="cv-strip" /><polygon points={q(-u.r * 0.78, -u.r * 0.7)} className="cv-strip cv-strip2" />
      <path d={rim} className="cv-rimline" />
      {ticks}
      {u.kind === 'front' && <circle cx={b[0]} cy={b[1]} r={u.r + 7} className="cv-hood" />}
      <circle cx={b[0]} cy={b[1]} r={u.r} className="cv-face" />
      <circle cx={b[0]} cy={b[1]} r={u.r - 1.5} className="cv-chamfer" />
      <circle cx={b[0]} cy={b[1]} r={u.r - 3} className="cv-lip" />
      <circle cx={b[0]} cy={b[1]} r={hole} className="cv-hole" />
      {u.el && <><clipPath id={`cv-h-${u.id}`}><circle cx={b[0]} cy={b[1]} r={hole} /></clipPath><g clipPath={`url(#cv-h-${u.id})`}><Glass kind={u.kind} c={e} r={u.el.r} /></g></>}
      {u.kind === 'ring' && <><circle cx={b[0]} cy={b[1]} r={hole - 4} className="cv-mouth" />{[30, 150, 270].map((g) => <rect key={g} className="cv-notch" x={b[0] - 4} y={b[1] - u.r + 1} width="8" height="7" rx="1.5" transform={`rotate(${g} ${b[0]} ${b[1]})`} />)}</>}
    </g>
  );
}

function Screw({ x, y }) { return <g transform={`translate(${x} ${y})`}><circle r="3.6" className="cv-screw" /><path d="M-2.2 .8L2.2-.8" className="cv-slot" /></g>; }

function Body() {
  const F = (x, y) => P(x, y, 0), D = 190;
  const mount = P(0, 0, 0), right = `M${F(110, -80)}L${P(110, -80, D)}L${P(110, 80, D)}L${F(110, 80)}Z`.replace(/,/g, ' ');
  return (
    <g className="cv-body">
      <ellipse cx={OX - 60} cy={OY + 122} rx="330" ry="46" fill="url(#cv-shadow)" />
      {/* top and right faces */}
      <polygon points={pts([F(-110, -80), F(110, -80), P(110, -80, D), P(-110, -80, D)])} fill="url(#cv-top)" />
      <path d={right} fill="url(#cv-side)" />
      {/* top handle: two posts and a bar */}
      <g>
        <polygon points={pts([P(-84, -80, 52), P(-70, -80, 52), P(-70, -106, 52), P(-84, -106, 52)])} className="cv-hbar" />
        <polygon points={pts([P(46, -80, 52), P(60, -80, 52), P(60, -106, 52), P(46, -106, 52)])} className="cv-hbar" />
        <polygon points={pts([P(-92, -106, 52), P(70, -106, 52), P(70, -120, 52), P(-92, -120, 52)])} className="cv-hbar cv-hbar2" />
        <polygon points={pts([P(-92, -120, 52), P(70, -120, 52), P(70, -120, 70), P(-92, -120, 70)])} className="cv-hbar-top" />
      </g>
      {/* top-face vents (u = x, v = z) */}
      <g transform={`matrix(1 0 ${KX} ${KY} ${OX} ${OY - 80})`} className="cv-vent">{[34, 46, 58, 70, 82].map((x) => <path key={x} d={`M${x} 34V156`} />)}</g>
      <g transform={`matrix(1 0 ${KX} ${KY} ${OX} ${OY - 80})`}>
        {[[-80, 22], [-40, 22], [0, 22], [40, 22]].map(([x, z]) => <circle key={x} cx={x + 4} cy={z + 8} r="2.6" className="cv-hole2" />)}
        <rect x="-98" y="150" width="46" height="9" rx="2" className="cv-rail" /><circle cx="84" cy="150" r="5" className="cv-rec" /><rect x="96" y="40" width="9" height="86" rx="3" className="cv-rail" />
      </g>
      <path className="cv-spec-edge" d={`M${F(-108, -80)}L${F(108, -80)}`.replace(/,/g, ' ')} />
      {/* right face (u = z, v = y): grip panel, monitor, controls */}
      <g transform={`matrix(${KX} ${KY} 0 1 ${OX + 110} ${OY})`}>
        <rect x="14" y="-62" width="70" height="124" rx="6" className="cv-gripbox" /><rect x="14" y="-62" width="70" height="124" rx="6" fill="url(#cv-grip)" />
        <rect x="102" y="-58" width="70" height="52" rx="5" className="cv-screenbox" /><rect x="102" y="-58" width="70" height="52" rx="5" fill="url(#cv-screen)" />
        <path className="cv-wave" d="M108-26l7-1 6-14 6 22 6-18 6 12 6-3 7 8 6-16 6 10 6-4 6 2" />
        <path className="cv-wave cv-wave2" d="M108-12H166" /><circle cx="110" cy="-50" r="2.4" className="cv-led" />
        <circle cx="116" cy="22" r="9" className="cv-dial" /><circle cx="116" cy="22" r="4.5" className="cv-dial2" /><circle cx="146" cy="22" r="6" className="cv-btn" />
        {[0, 1, 2, 3].map((k) => <circle key={k} cx={104 + k * 16} cy="62" r="4.2" className="cv-bnc" />)}
        <circle cx="116" cy="22" r="11.5" className="cv-knurlring" /><rect x="128" y="14" width="10" height="16" rx="2" className="cv-sw" /><rect x="158" y="-2" width="14" height="5" rx="2" className="cv-lcd" />
        <circle cx="146" cy="44" r="7.5" className="cv-rec" /><circle cx="116" cy="48" r="4.5" className="cv-btn" /><circle cx="168" cy="22" r="4.5" className="cv-btn" />
      </g>
      {/* front face */}
      <rect x={mount[0] - 110} y={mount[1] - 80} width="220" height="160" rx="10" fill="url(#cv-body)" className="cv-front" />
      <rect x={mount[0] - 108} y={mount[1] - 78} width="216" height="156" rx="9" className="cv-bevel" />
      <circle cx={mount[0]} cy={mount[1]} r="82" className="cv-bezel" /><circle cx={mount[0]} cy={mount[1]} r="74" className="cv-bezel2" />
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => <Screw key={`${sx}${sy}`} x={mount[0] + sx * 56} y={mount[1] + sy * 56} />)}
      <g className="cv-glyph" transform={`translate(${mount[0] - 98} ${mount[1] - 66})`}>
        {['0110', '1001', '1110', '1000', '1000'].flatMap((row, y) => [...row].map((c, x) => (c === '1' ? <rect key={`${x}${y}`} x={x * 4} y={y * 4} width="3.2" height="3.2" /> : null)))}
      </g>
      {[[-98, 52], [-98, 64]].map(([x, y]) => <rect key={y} x={mount[0] + x} y={mount[1] + y - 7} width="14" height="6" rx="2" className="cv-fbtn" />)}
      <g className="cv-grille">{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${mount[0] + 70} ${mount[1] + 52 + k * 5}h28`} />)}</g>
      <circle cx={mount[0] + 92} cy={mount[1] - 66} r="3" className="cv-led" /><circle cx={mount[0] + 92} cy={mount[1] + 64} r="6" className="cv-port" />
      {/* baseplate */}
      <polygon points={pts([F(-124, 80), F(124, 80), F(124, 96), F(-124, 96)])} className="cv-plate" />
      <polygon points={pts([F(124, 80), P(124, 80, 150), P(124, 96, 150), F(124, 96)])} className="cv-plate cv-plate2" />
    </g>
  );
}

function Rods() {
  const rod = (x) => { const a = P(x, 101, -4), b = P(x, 101, -330); return <path key={x} d={`M${a.map((n) => n.toFixed(1)).join(' ')}L${b.map((n) => n.toFixed(1)).join(' ')}`} className="cv-rod" />; };
  const blk = pts([P(-70, 96, -6), P(70, 96, -6), P(70, 112, -6), P(-70, 112, -6)]);
  return <g>{[-46, 46].map(rod)}<polygon points={blk} className="cv-clamp" /></g>;
}

function Sensor() {
  const c = P(0, 0, -8);
  return (
    <g className="cv-sensor" transform={`translate(${c[0]} ${c[1]})`}>
      <rect x="-50" y="-34" width="100" height="68" rx="6" className="cv-s-board" />
      <rect x="-42" y="-27" width="84" height="54" rx="3" fill="url(#cv-sens)" className="cv-s-die" />
      <rect x="-42" y="-27" width="84" height="54" rx="3" fill="url(#cv-pix)" />
      <g className="cv-glyph cv-glyph2" transform="translate(-8 -10)">
        {['0110', '1001', '1110', '1000', '1000'].flatMap((row, y) => [...row].map((q, x) => (q === '1' ? <rect key={`${x}${y}`} x={x * 4} y={y * 4} width="3.2" height="3.2" /> : null)))}
      </g>
    </g>
  );
}

// the whole assembled camera; the hero animates `.cv-el` (lens units), `.cv-beam` and the aperture, and tweens the frames
export function Camera() {
  return (
    <>
      <Defs />
      <Rods /><Body /><Sensor />
      <polygon className="cv-beam" points={pts(BEAM)} fill="url(#cv-beam)" />
      {UNITS.map((u, i) => <Unit key={u.id} u={u} i={i} />)}
    </>
  );
}

// closing-section sculpture: a dimensional lens aperture (nine blades, open) with a window for one concept frame (HTML <img> sits over `.cv-ap-win`)
export function ApertureArt({ src }) {
  const blades = Array.from({ length: 9 }, (_, i) => <g key={i} transform={`rotate(${i * 40})`}><path className="cv-blade cv-blade2" d="M-10 -150L80 -118 46 -44-38-62Z" /><path className="cv-blade-hi" d="M-8 -146L76 -116" /><circle className="cv-pivot" cx="-2" cy="-140" r="4.5" /></g>);
  return (
    <svg className="cv-ap" viewBox="-190 -190 380 380" focusable="false" aria-hidden="true">
      <Defs />
      <circle r="184" className="cv-ap-outer" /><circle r="172" className="cv-ap-outer2" />
      {Array.from({ length: 36 }, (_, k) => <path key={k} className="cv-tick" d={`M0 -${k % 3 ? 170 : 162}V-176`} transform={`rotate(${k * 10})`} />)}
      <circle r="156" className="cv-ap-bg" />
      <g className="cv-blades2">{blades}</g>
      <circle r="156" className="cv-ap-ring" />
      <clipPath id="cv-win"><circle r="84" /></clipPath>
      <image href={src} x="-84" y="-84" width="168" height="168" preserveAspectRatio="xMidYMid slice" clipPath="url(#cv-win)" />
      <circle r="84" className="cv-ap-win" />
    </svg>
  );
}
