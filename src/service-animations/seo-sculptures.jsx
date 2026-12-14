// The six SEO benefit sculptures (BenefitsSection.jsx loads this file lazily, only on the SEO page). Isometric SVG objects with gradient glass, titanium
// edges and a little CSS 3D tilt from the card; animated with GSAP. No canvas, no WebGL, no filters, no loop.
// Every <Art> is the FINAL RESTING composition (shown for reduced motion). build(root, gsap) returns two paused timelines:
//   enter: the ~1.8 s assembly, written with from-tweens so the markup state is the resting state; pulse: a short local replay (hover / tap).
// Colours are the project palette as literals inside SVG paint servers (tokens.css cannot reach gradient stops without a CSS-var detour).
const LAV = '#C4B5FD', VIO = '#8B5CF6', GOLD = '#F4B740', PLAT = '#EDE8F7', DARK = '#1b1230', TITAN = '#2d2640';
const px = (pts) => pts.map((p) => p.join(',')).join(' ');
const box = (cx, cy, s, h) => { // isometric box: base diamond centred (cx, cy), half side s, height h
  const dx = s * 1.732, T = [cx, cy - s], R = [cx + dx, cy], B = [cx, cy + s], L = [cx - dx, cy], up = (p) => [p[0], p[1] - h];
  return { top: px([up(T), up(R), up(B), up(L)]), left: px([L, B, up(B), up(L)]), right: px([B, R, up(R), up(B)]), edge: px([up(L), up(B), up(R)]) };
};
const lin = (id, a, b, x2 = 0, y2 = 1) => <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}><stop offset="0" stopColor={a[0]} stopOpacity={a[1]} /><stop offset="1" stopColor={b[0]} stopOpacity={b[1]} /></linearGradient>;
const rad = (id, stops) => <radialGradient id={id}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a} />)}</radialGradient>;
const SVG = ({ children }) => <svg viewBox="0 0 240 180" aria-hidden="true" focusable="false">{children}</svg>;

/* ---------- 1. Greater Organic Visibility: glass bars and a golden growth line ---------- */
const BARS = [-48, -16, 16, 48].map((p, i) => ({ cx: 120 + p * 0.866, cy: 126 - p * 0.5, h: [22, 38, 56, 76][i], s: 10 }));
const LINE = BARS.map((b) => [b.cx, b.cy - b.h - 4]);
const LINE_D = `M${LINE.map((p) => p.join(' ')).join('L')}`;
function Visibility() {
  return (
    <SVG>
      <defs>
        {lin('v-deck', ['#3a2d5e', 1], ['#150d29', 1])}{lin('v-rim', ['#2d2640', 1], ['#0f0a1c', 1])}
        {lin('v-top', [PLAT, 0.6], [LAV, 0.3])}{lin('v-l', [LAV, 0.34], [VIO, 0.1])}{lin('v-r', [LAV, 0.46], [VIO, 0.16])}
        {rad('v-halo', [[0, '#fff3d0', 1], [0.35, GOLD, 0.55], [1, GOLD, 0]])}
      </defs>
      <g className="v-plat">
        <ellipse cx="120" cy="140" rx="108" ry="45" fill="url(#v-rim)" />
        <rect x="12" y="131" width="216" height="9" fill="url(#v-rim)" />
        <ellipse cx="120" cy="131" rx="108" ry="45" fill="url(#v-deck)" stroke={LAV} strokeOpacity=".35" />
        <ellipse cx="120" cy="131" rx="96" ry="39.5" fill="none" stroke={LAV} strokeOpacity=".3" strokeWidth=".8" />
        <ellipse cx="120" cy="131" rx="60" ry="25" fill="none" stroke={GOLD} strokeOpacity=".25" strokeWidth=".6" />
      </g>
      {[...BARS].reverse().map((b, k) => { const i = 3 - k, base = box(b.cx, b.cy, b.s + 2, 4), g = box(b.cx, b.cy, b.s, b.h); return (
        <g key={i} className={`v-bar v-bar${i}`}>
          <g className="v-base"><polygon points={base.left} fill={TITAN} /><polygon points={base.right} fill="#3a3253" /><polygon points={base.top} fill={DARK} stroke={LAV} strokeOpacity=".4" strokeWidth=".6" /></g>
          <g className="v-side" transform="translate(0 -4)"><polygon points={g.left} fill="url(#v-l)" stroke={LAV} strokeOpacity=".5" strokeWidth=".7" /><polygon points={g.right} fill="url(#v-r)" stroke={LAV} strokeOpacity=".55" strokeWidth=".7" /></g>
          <g className="v-topg" transform="translate(0 -4)"><polygon points={g.top} fill="url(#v-top)" stroke={PLAT} strokeOpacity=".8" strokeWidth=".9" /><polyline points={g.edge} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.1" strokeLinejoin="round" /></g>
        </g>); })}
      <g className="v-line" transform="translate(0 -4)">
        <path d={LINE_D} fill="none" stroke={GOLD} strokeOpacity=".28" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset="0" className="v-glow" />
        <path d={LINE_D} fill="none" stroke="#FFD98A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset="0" className="v-core" />
        <g className="v-end"><circle cx={LINE[3][0]} cy={LINE[3][1]} r="13" fill="url(#v-halo)" /><circle cx={LINE[3][0]} cy={LINE[3][1]} r="3.6" fill="#fff6dc" /></g>
      </g>
    </SVG>
  );
}
function buildVisibility(root, gsap) {
  const q = gsap.utils.selector(root), O = (i) => `${BARS[i].cx} ${BARS[i].cy}`;
  const enter = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  enter.from(q('.v-plat'), { opacity: 0, scale: 0.86, svgOrigin: '120 131', duration: 0.45 });
  BARS.forEach((b, i) => {
    const at = 0.4 + i * 0.2;
    enter.from(q(`.v-bar${i} .v-base`), { opacity: 0, y: 6, duration: 0.25 }, at - 0.05)
      .from(q(`.v-bar${i} .v-side`), { scaleY: 0.001, opacity: 0, svgOrigin: O(i), duration: 0.5 }, at)
      .from(q(`.v-bar${i} .v-topg`), { y: `+=${b.h}`, opacity: 0, duration: 0.5 }, at);
  });
  enter.from(q('.v-glow,.v-core'), { strokeDashoffset: 1, duration: 0.65, ease: 'power1.inOut' }, 1.25)
    .from(q('.v-end'), { opacity: 0, scale: 0.2, svgOrigin: `${LINE[3][0]} ${LINE[3][1]}`, duration: 0.4, ease: 'back.out(2)' }, 1.75)
    .to(q('.v-end'), { scale: 1.12, svgOrigin: `${LINE[3][0]} ${LINE[3][1]}`, duration: 0.25, yoyo: true, repeat: 1 }, 2.05);
  const pulse = gsap.timeline({ paused: true })
    .fromTo(q('.v-glow,.v-core'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power1.inOut' })
    .fromTo(q('.v-end'), { scale: 0.7 }, { scale: 1.15, svgOrigin: `${LINE[3][0]} ${LINE[3][1]}`, duration: 0.25, yoyo: true, repeat: 1 }, 0.55);
  return { enter, pulse };
}

/* ---------- 2. More Relevant Traffic: concentric rings, converging optical beams ---------- */
const C2 = { x: 120, y: 96 }, RINGS2 = [{ r: 92, y: 118 }, { r: 70, y: 112 }, { r: 50, y: 106 }, { r: 32, y: 100 }];
const BEAMS = [`M10 22Q70 20 ${C2.x} ${C2.y}`, `M232 14Q176 24 ${C2.x} ${C2.y}`, `M8 160Q70 140 ${C2.x} ${C2.y}`, `M234 164Q172 140 ${C2.x} ${C2.y}`];
function Traffic() {
  return (
    <SVG>
      <defs>
        {rad('t-halo', [[0, '#fff6dc', 1], [0.3, GOLD, 0.5], [1, VIO, 0]])}{lin('t-core', ['#fff6dc', 1], [GOLD, 1])}{lin('t-fill', [LAV, 0.1], [VIO, 0.03])}
        {rad('t-floor', [[0, VIO, 0.35], [1, VIO, 0]])}
      </defs>
      <ellipse cx="120" cy="124" rx="108" ry="40" fill="url(#t-floor)" />
      {RINGS2.map((g, i) => (
        <g key={i} className={`t-ring t-ring${i}`}>
          <ellipse cx="120" cy={g.y + 5} rx={g.r} ry={g.r * 0.42} fill="none" stroke={DARK} strokeWidth="7" />
          <ellipse cx="120" cy={g.y} rx={g.r} ry={g.r * 0.42} fill="url(#t-fill)" stroke={TITAN} strokeWidth="6" />
          <ellipse cx="120" cy={g.y} rx={g.r} ry={g.r * 0.42} fill="none" stroke={i % 2 ? PLAT : LAV} strokeOpacity=".85" strokeWidth="1.4" />
        </g>))}
      {BEAMS.map((d, i) => (
        <g key={i} className={`t-beam t-beam${i}`}>
          <path d={d} fill="none" stroke={LAV} strokeOpacity=".2" strokeWidth="6" strokeLinecap="round" pathLength="1" strokeDasharray="1" className="t-bg" />
          <path d={d} fill="none" stroke={PLAT} strokeOpacity=".85" strokeWidth="1.3" strokeLinecap="round" pathLength="1" strokeDasharray="1" className="t-bc" />
          <path d={d} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" pathLength="1" strokeDasharray="0.1 1" strokeDashoffset="0.1" opacity="0" className="t-pl" />
        </g>))}
      <ellipse className="t-ripple" cx={C2.x} cy={C2.y} rx="10" ry="4.2" fill="none" stroke={GOLD} strokeWidth="1.4" opacity="0" />
      <g className="t-core">
        <circle cx={C2.x} cy={C2.y - 4} r="26" fill="url(#t-halo)" />
        <ellipse cx={C2.x} cy={C2.y + 2} rx="13" ry="5.6" fill="#7a5a1c" /><ellipse cx={C2.x} cy={C2.y - 1} rx="13" ry="5.6" fill="url(#t-core)" stroke="#fff" strokeOpacity=".7" strokeWidth=".7" />
        <ellipse cx={C2.x} cy={C2.y - 1.4} rx="5" ry="2.1" fill="#fff" />
      </g>
    </SVG>
  );
}
function buildTraffic(root, gsap) {
  const q = gsap.utils.selector(root);
  const enter = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  RINGS2.forEach((_, i) => enter.from(q(`.t-ring${i}`), { opacity: 0, scale: 1.45, y: -22 + i * 3, svgOrigin: `120 ${RINGS2[i].y}`, duration: 0.6 }, i * 0.14));
  BEAMS.forEach((_, i) => enter.from(q(`.t-beam${i} .t-bg,.t-beam${i} .t-bc`), { strokeDashoffset: 1, opacity: 0, duration: 0.7, ease: 'power1.inOut' }, 0.7 + i * 0.1)
    .fromTo(q(`.t-beam${i} .t-pl`), { strokeDashoffset: 0.1, opacity: 1 }, { strokeDashoffset: -1, duration: 0.7, ease: 'power1.in', onComplete() { gsap.set(this.targets(), { opacity: 0 }); } }, 0.9 + i * 0.1));
  enter.from(q('.t-core'), { opacity: 0, scale: 0.2, svgOrigin: `${C2.x} ${C2.y}`, duration: 0.45, ease: 'back.out(2)' }, 1.5)
    .fromTo(q('.t-ripple'), { scale: 1, opacity: 0.9 }, { scale: 9, opacity: 0, svgOrigin: `${C2.x} ${C2.y}`, duration: 0.7, ease: 'power1.out' }, 1.6);
  const pulse = gsap.timeline({ paused: true });
  BEAMS.forEach((_, i) => pulse.fromTo(q(`.t-beam${i} .t-pl`), { strokeDashoffset: 0.1, opacity: 1 }, { strokeDashoffset: -1, duration: 0.55, ease: 'power1.in', onComplete() { gsap.set(this.targets(), { opacity: 0 }); } }, i * 0.07));
  pulse.fromTo(q('.t-ripple'), { scale: 1, opacity: 0.9 }, { scale: 9, opacity: 0, svgOrigin: `${C2.x} ${C2.y}`, duration: 0.6, ease: 'power1.out' }, 0.5);
  return { enter, pulse };
}

/* ---------- 3. Stronger Brand Credibility: a faceted glass shield ---------- */
const SV = [[120, 12], [184, 34], [180, 98], [120, 164], [60, 98], [56, 34]], SC = [120, 88], OFF = [9, 8];
const FACETS = SV.map((v, i) => [SC, v, SV[(i + 1) % 6]]);
const cen = (f) => [(f[0][0] + f[1][0] + f[2][0]) / 3, (f[0][1] + f[1][1] + f[2][1]) / 3];
const FILLS = ['s-a', 's-b', 's-c', 's-b', 's-a', 's-c'];
function Credibility() {
  const sh = px(SV), back = px(SV.map((p) => [p[0] + OFF[0], p[1] + OFF[1]]));
  return (
    <SVG>
      <defs>
        {lin('s-a', [PLAT, 0.55], [LAV, 0.22])}{lin('s-b', [LAV, 0.4], [VIO, 0.16])}{lin('s-c', [LAV, 0.22], [VIO, 0.34])}
        {lin('s-sweep', ['#fff', 0], ['#fff', 0.5], 1, 0)}{rad('s-glow', [[0, LAV, 0.55], [1, VIO, 0]])}
        <clipPath id="s-clip"><polygon points={sh} /></clipPath>
      </defs>
      <ellipse cx="124" cy="170" rx="62" ry="8" fill="#000" opacity=".35" />
      <g className="s-back"><polygon points={back} fill={DARK} stroke={TITAN} strokeWidth="2" strokeLinejoin="round" />
        {[1, 2, 3].map((i) => <polygon key={i} points={px([SV[i], SV[i + 1], [SV[i + 1][0] + OFF[0], SV[i + 1][1] + OFF[1]], [SV[i][0] + OFF[0], SV[i][1] + OFF[1]]])} fill={TITAN} stroke="#4a4066" strokeWidth=".8" strokeLinejoin="round" />)}</g>
      <ellipse className="s-lit" cx={SC[0]} cy={SC[1]} rx="52" ry="62" fill="url(#s-glow)" />
      {FACETS.map((f, i) => <polygon key={i} className={`s-f s-f${i}`} points={px(f)} fill={`url(#${FILLS[i]})`} stroke={LAV} strokeOpacity=".55" strokeWidth=".9" strokeLinejoin="round" />)}
      <polygon className="s-frame" points={sh} fill="none" stroke={TITAN} strokeWidth="5" strokeLinejoin="round" />
      <polygon className="s-frame-l" points={sh} fill="none" stroke={LAV} strokeWidth="1.8" strokeLinejoin="round" />
      <g clipPath="url(#s-clip)"><polygon className="s-sweep" points="70,0 100,0 70,180 40,180" fill="url(#s-sweep)" transform="translate(190 0)" opacity="0" /></g>
      <g className="s-check">
        <path d="M89 92L111 114L153 64" fill="none" stroke="#6b4a0c" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" transform="translate(2.5 3.5)" pathLength="1" strokeDasharray="1" />
        <path d="M89 92L111 114L153 64" fill="none" stroke={GOLD} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" className="s-ck" />
        <path d="M89 90L111 112L153 62" fill="none" stroke="#fff1c8" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" />
      </g>
    </SVG>
  );
}
function buildCredibility(root, gsap) {
  const q = gsap.utils.selector(root);
  const enter = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  enter.from(q('.s-back'), { opacity: 0, x: -6, y: -5, duration: 0.5 }, 0.5);
  FACETS.forEach((f, i) => { const c = cen(f), dx = c[0] - SC[0], dy = c[1] - SC[1];
    enter.from(q(`.s-f${i}`), { opacity: 0, x: dx * 0.9, y: dy * 0.9, rotation: (i % 2 ? 1 : -1) * 28, svgOrigin: `${c[0]} ${c[1]}`, duration: 0.8, ease: 'power3.out' }, i * 0.07); });
  enter.from(q('.s-frame,.s-frame-l'), { opacity: 0, duration: 0.4 }, 0.85).from(q('.s-lit'), { opacity: 0, duration: 0.5 }, 0.9)
    .from(q('.s-check > path'), { strokeDashoffset: 1, opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 1.1)
    .fromTo(q('.s-sweep'), { x: 190, opacity: 0.9 }, { x: -230, duration: 0.8, ease: 'power1.inOut', onComplete() { gsap.set(this.targets(), { opacity: 0 }); } }, 1.45);
  const pulse = gsap.timeline({ paused: true })
    .fromTo(q('.s-sweep'), { x: 190, opacity: 0.9 }, { x: -230, duration: 0.75, ease: 'power1.inOut', onComplete() { gsap.set(this.targets(), { opacity: 0 }); } });
  return { enter, pulse };
}

/* ---------- 4. Long-Term Organic Growth: an energy core and expanding suspended rings ---------- */
const CORE = { x: 120, y: 104 }, RINGS4 = [{ rx: 30, y: 100 }, { rx: 48, y: 90 }, { rx: 66, y: 79 }, { rx: 84, y: 67 }];
const arc = (g, back) => `M${120 - g.rx} ${g.y}A${g.rx} ${g.rx * 0.42} 0 0 ${back ? 1 : 0} ${120 + g.rx} ${g.y}`;
function Growth() {
  return (
    <SVG>
      <defs>
        {rad('g-core', [[0, '#fff', 1], [0.35, '#FFD98A', 0.95], [0.7, GOLD, 0.4], [1, GOLD, 0]])}{rad('g-halo', [[0, LAV, 0.5], [1, VIO, 0]])}{lin('g-base', ['#3a2d5e', 1], ['#150d29', 1])}
      </defs>
      <ellipse cx="120" cy="158" rx="62" ry="15" fill={DARK} /><ellipse cx="120" cy="154" rx="62" ry="15" fill="url(#g-base)" stroke={LAV} strokeOpacity=".4" />
      <ellipse cx="120" cy="154" rx="46" ry="10.5" fill="none" stroke={GOLD} strokeOpacity=".3" strokeWidth=".7" />
      <line x1="120" y1="150" x2="120" y2="26" stroke={LAV} strokeOpacity=".25" strokeWidth="1" strokeDasharray="2 4" />
      {RINGS4.map((g, i) => <path key={`b${i}`} className={`g-r g-r${i} g-b`} d={arc(g, true)} fill="none" stroke={i % 2 ? GOLD : LAV} strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" />)}
      <g className="g-core"><circle cx={CORE.x} cy={CORE.y} r="34" fill="url(#g-halo)" /><circle cx={CORE.x} cy={CORE.y} r="15" fill="url(#g-core)" /></g>
      {RINGS4.map((g, i) => (
        <g key={`f${i}`} className={`g-r g-r${i}`}>
          <path d={arc(g, false)} fill="none" stroke={DARK} strokeWidth="7" strokeLinecap="round" transform="translate(0 3)" />
          <path d={arc(g, false)} fill="none" stroke={TITAN} strokeWidth="5.5" strokeLinecap="round" />
          <path className="g-hl" d={arc(g, false)} fill="none" stroke={i % 2 ? GOLD : LAV} strokeOpacity=".9" strokeWidth="1.6" strokeLinecap="round" />
        </g>))}
      <circle className="g-spark" cx="120" cy="150" r="3.4" fill="#fff" opacity="0" />
    </SVG>
  );
}
function buildGrowth(root, gsap) {
  const q = gsap.utils.selector(root);
  const enter = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  enter.from(q('.g-core'), { opacity: 0, scale: 0.2, svgOrigin: `${CORE.x} ${CORE.y}`, duration: 0.5, ease: 'back.out(2)' }, 0.2);
  RINGS4.forEach((g, i) => enter.from(q(`.g-r${i}`), { opacity: 0, scale: 0.25, y: CORE.y - g.y, svgOrigin: `120 ${g.y}`, duration: 0.65 }, 0.55 + i * 0.22));
  enter.fromTo(q('.g-spark'), { y: 0, opacity: 1 }, { y: -118, duration: 0.7, ease: 'power1.in', onComplete() { gsap.set(this.targets(), { opacity: 0 }); } }, 1.35)
    .fromTo(q('.g-hl'), { strokeOpacity: 1 }, { strokeOpacity: 0.9, duration: 0.01 }, 1.35)
    .from(q('.g-hl'), { strokeOpacity: 0.2, stagger: 0.12, duration: 0.3 }, 1.4);
  const pulse = gsap.timeline({ paused: true })
    .fromTo(q('.g-spark'), { y: 0, opacity: 1 }, { y: -118, duration: 0.6, ease: 'power1.in', onComplete() { gsap.set(this.targets(), { opacity: 0 }); } })
    .fromTo(q('.g-hl'), { strokeOpacity: 0.25 }, { strokeOpacity: 0.9, stagger: 0.1, duration: 0.25 }, 0.05)
    .fromTo(q('.g-core'), { scale: 1 }, { scale: 1.12, svgOrigin: `${CORE.x} ${CORE.y}`, duration: 0.25, yoyo: true, repeat: 1 }, 0);
  return { enter, pulse };
}

/* ---------- 5. Generate Quality Leads: a transparent metallic glass funnel, particles converging into one golden stream ---------- */
const FN = { cx: 120, rimY: 40, neckY: 112, tipY: 134 };
const FP = [[78, 14], [98, 6], [120, 12], [142, 5], [162, 14], [108, 22], [134, 22]]; // particle start positions (above the rim)
function Leads() {
  return (
    <SVG>
      <defs>
        {lin('l-glass', [PLAT, 0.5], [LAV, 0.14], 1, 0)}{lin('l-in', [VIO, 0.28], [DARK, 0.55])}{lin('l-stream', ['#fff6dc', 1], [GOLD, 0.35])}{rad('l-halo', [[0, '#fff3d0', 1], [0.4, GOLD, 0.5], [1, GOLD, 0]])}
        {lin('l-base', ['#3a2d5e', 1], ['#150d29', 1])}
      </defs>
      <ellipse cx="120" cy="164" rx="56" ry="11" fill={DARK} /><ellipse cx="120" cy="161" rx="56" ry="11" fill="url(#l-base)" stroke={LAV} strokeOpacity=".4" />
      <g className="l-fun">
        <path d="M52 44L108 112V134H132V112L188 44Z" fill="url(#l-in)" stroke={TITAN} strokeWidth="5" strokeLinejoin="round" transform="translate(0 3)" />
        <path d="M52 44L108 112V134H132V112L188 44Z" fill="url(#l-glass)" stroke={LAV} strokeOpacity=".7" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M70 52L112 106M170 52L128 106" stroke="#fff" strokeOpacity=".4" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <ellipse cx={FN.cx} cy={FN.rimY + 4} rx="68" ry="16" fill="none" stroke={DARK} strokeWidth="6" />
        <ellipse cx={FN.cx} cy={FN.rimY} rx="68" ry="16" fill="url(#l-in)" stroke={TITAN} strokeWidth="5" />
        <ellipse cx={FN.cx} cy={FN.rimY} rx="68" ry="16" fill="none" stroke={PLAT} strokeOpacity=".9" strokeWidth="1.3" />
        <rect x="108" y="112" width="24" height="22" rx="3" fill="none" stroke={LAV} strokeOpacity=".6" strokeWidth="1.1" />
      </g>
      <g className="l-out">
        <ellipse cx={FN.cx} cy="152" rx="16" ry="6" fill="url(#l-halo)" />
        <rect className="l-stream" x="116.5" y={FN.tipY} width="7" height="22" rx="3.5" fill="url(#l-stream)" />
        <ellipse cx={FN.cx} cy="154" rx="6" ry="2.4" fill="#fff6dc" />
      </g>
      {FP.map(([x, y], i) => <circle key={i} className="l-p" cx={x} cy={y} r="2.8" fill="#fff" opacity="0" />)}
    </SVG>
  );
}
function buildLeads(root, gsap) {
  const q = gsap.utils.selector(root), P = q('.l-p');
  const drop = (tl, at, d) => P.forEach((el, i) => { // from above the rim, converge through the funnel, vanish at the neck
    const [x, y] = FP[i];
    tl.fromTo(el, { x: 0, y: 0, opacity: 0, scale: 1 }, { opacity: 1, duration: 0.2 }, at + i * 0.07)
      .to(el, { x: FN.cx - x, y: FN.neckY - y, scale: 0.5, duration: d, ease: 'power2.in' }, at + i * 0.07 + 0.1)
      .to(el, { opacity: 0, duration: 0.12 }, at + i * 0.07 + 0.1 + d - 0.1);
  });
  const enter = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  enter.from(q('.l-fun'), { opacity: 0, y: -12, scale: 0.92, svgOrigin: '120 90', duration: 0.6 }, 0);
  drop(enter, 0.55, 0.55);
  enter.from(q('.l-stream'), { scaleY: 0.001, opacity: 0, svgOrigin: `${FN.cx} ${FN.tipY}`, duration: 0.45, ease: 'power2.out' }, 1.35)
    .from(q('.l-out ellipse'), { opacity: 0, scale: 0.3, svgOrigin: `${FN.cx} 152`, duration: 0.5, ease: 'back.out(2)' }, 1.5);
  const pulse = gsap.timeline({ paused: true });
  drop(pulse, 0, 0.45);
  pulse.fromTo(q('.l-stream'), { scaleY: 0.4, svgOrigin: `${FN.cx} ${FN.tipY}` }, { scaleY: 1, duration: 0.3, ease: 'power2.out' }, 0.75)
    .fromTo(q('.l-out ellipse'), { opacity: 0.5 }, { opacity: 1, duration: 0.3 }, 0.75);
  return { enter, pulse };
}

/* ---------- 6. Stay Ahead of Competitors: three metallic glass arrows, the golden one in front, a lavender trail behind it ---------- */
const ARW = '-40,-10 10,-10 10,-22 44,0 10,22 10,10 -40,10';
const LANES = [{ y: 52, x: 96, k: 'a-s' }, { y: 92, x: 134, k: 'a-c' }, { y: 132, x: 96, k: 'a-s' }];
function Ahead() {
  return (
    <SVG>
      <defs>
        {lin('a-glass', [PLAT, 0.55], [LAV, 0.18], 0, 1)}{lin('a-gold', ['#fff3d0', 1], [GOLD, 1], 0, 1)}{lin('a-trail', [LAV, 0], [LAV, 0.55], 1, 0)}
        {lin('a-base', ['#3a2d5e', 1], ['#150d29', 1])}{rad('a-halo', [[0, '#fff3d0', 0.8], [1, GOLD, 0]])}
      </defs>
      <ellipse cx="120" cy="168" rx="92" ry="9" fill="#000" opacity=".3" />
      <polygon className="a-trail" points="14,92 92,81 92,103" fill="url(#a-trail)" />
      {LANES.map((l, i) => (
        <g key={i} className={`a-e a-e${i}`}>
          <g transform={`translate(${l.x} ${l.y})`}>
            <g className={i === 1 ? 'a-adv' : undefined}>
              <polygon points={ARW} fill={DARK} stroke={TITAN} strokeWidth="4" strokeLinejoin="round" transform="translate(3 5)" />
              <polygon points={ARW} fill={i === 1 ? 'url(#a-gold)' : 'url(#a-glass)'} stroke={i === 1 ? '#fff1c8' : LAV} strokeOpacity={i === 1 ? 0.95 : 0.7} strokeWidth="1.4" strokeLinejoin="round" />
              <polyline points="-40,-10 10,-10 10,-22 44,0" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" strokeLinejoin="round" />
              {i === 1 && <circle cx="44" cy="0" r="12" fill="url(#a-halo)" />}
            </g>
          </g>
        </g>
      ))}
    </SVG>
  );
}
function buildAhead(root, gsap) {
  const q = gsap.utils.selector(root);
  const enter = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  enter.from(q('.a-e'), { opacity: 0, x: -60, duration: 0.7 }, 0)
    .from(q('.a-adv'), { x: -38, duration: 0.7, ease: 'power3.out' }, 0.75)
    .from(q('.a-trail'), { scaleX: 0.001, opacity: 0, svgOrigin: '92 92', duration: 0.7 }, 0.8);
  const pulse = gsap.timeline({ paused: true })
    .fromTo(q('.a-adv'), { x: -14 }, { x: 0, duration: 0.5, ease: 'power3.out' }, 0)
    .fromTo(q('.a-trail'), { opacity: 0.2 }, { opacity: 1, duration: 0.5 }, 0);
  return { enter, pulse };
}

export const sculptures = {
  visibility: { Art: Visibility, build: buildVisibility }, traffic: { Art: Traffic, build: buildTraffic },
  credibility: { Art: Credibility, build: buildCredibility }, leads: { Art: Leads, build: buildLeads }, growth: { Art: Growth, build: buildGrowth },
  ahead: { Art: Ahead, build: buildAhead },
};
