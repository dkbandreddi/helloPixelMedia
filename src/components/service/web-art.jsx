// Static, decorative SVG illustrations for the Website Design & Development page: seven card illustrations (320 x 176), small line icons and the
// Infinite Pixel sculpture. No gradients with ids, no filters, no text, no motion: every colour is a class (web.css, .wx-* from tokens), so the static
// prerender keeps them and nothing here costs more than a few paths. Each illustration is a miniature interface, not a generic wireframe.
const R = (x, y, w, h, c, r = 3) => <rect x={x} y={y} width={w} height={h} rx={r} className={c} />;
const Lines = ({ x, y, w, n = 3, gap = 7, c = 'wx-t' }) => Array.from({ length: n }, (_, i) => R(x, y + i * gap, i === n - 1 ? w * 0.6 : w, 2.6, c, 1.3));
const Frame = ({ x, y, w, h, children }) => (
  <g>
    <rect x={x + 5} y={y + 7} width={w} height={h} rx="8" className="wx-sh" />
    <rect x={x} y={y} width={w} height={h} rx="8" className="wx-f" />
    {R(x, y, w, 12, 'wx-bar', 8)}
    <circle cx={x + 9} cy={y + 6} r="1.7" className="wx-gf" /><circle cx={x + 15} cy={y + 6} r="1.7" className="wx-lf" /><circle cx={x + 21} cy={y + 6} r="1.7" className="wx-lf" />
    {children}
  </g>
);
const Phone = ({ x, y, w, h, children }) => (
  <g>
    <rect x={x + 4} y={y + 6} width={w} height={h} rx="9" className="wx-sh" />
    <rect x={x} y={y} width={w} height={h} rx="9" className="wx-f wx-edge" />
    {R(x + w / 2 - 7, y + 4, 14, 2.4, 'wx-lf', 1.2)}
    {children}
  </g>
);
const Svg = ({ children }) => <svg className="wx-svg" viewBox="0 0 320 176" focusable="false" aria-hidden="true">{children}</svg>;

const Design = () => (
  <Svg>
    <Frame x="22" y="22" w="206" h="126">
      {R(34, 42, 60, 3, 'wx-g', 1.5)}{R(34, 52, 110, 7, 'wx-o', 2)}{R(34, 63, 90, 7, 'wx-o', 2)}
      <Lines x={34} y={78} w={96} n={3} />{R(34, 104, 44, 13, 'wx-gf', 6.5)}{R(84, 104, 44, 13, 'wx-lo', 6.5)}
      {R(150, 42, 66, 76, 'wx-v', 7)}<path d="M150 108 l22 -26 l16 16 l12 -10 l16 20 v6 q0 7 -7 7 h-52 q-7 0 -7 -7z" className="wx-l" />
      <circle cx="198" cy="58" r="7" className="wx-gf" />
      {R(34, 126, 182, 12, 'wx-m', 4)}
    </Frame>
    <Phone x="226" y="40" w="70" h="116">
      {R(236, 54, 28, 2.6, 'wx-g', 1.3)}{R(236, 62, 50, 6, 'wx-o', 2)}{R(236, 71, 40, 6, 'wx-o', 2)}
      {R(236, 84, 50, 34, 'wx-v', 5)}<path d="M236 112 l14 -16 l10 9 l9 -7 l7 9 v3 h-40z" className="wx-l" />
      {R(236, 124, 50, 11, 'wx-gf', 5.5)}{R(236, 140, 50, 3, 'wx-t', 1.5)}
    </Phone>
  </Svg>
);

const Dev = () => (
  <Svg>
    <path d="M86 88 H118 M202 88 H234 M160 62 V44 M160 114 V132" className="wx-wire" />
    {[[86, 88], [234, 88], [160, 44], [160, 132]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.2" className="wx-gf" />)}
    <g><rect x="125" y="68" width="110" height="64" rx="9" className="wx-sh" /></g>
    <rect x="118" y="62" width="84" height="52" rx="9" className="wx-f wx-edge" />
    {R(118, 62, 84, 11, 'wx-bar', 9)}
    <path d="M132 86 l-7 7 l7 7 M188 86 l7 7 l-7 7 M162 82 l-8 22" className="wx-code" />
    <rect x="22" y="62" width="64" height="52" rx="9" className="wx-f" />
    {[0, 1, 2, 3].map((i) => R(31 + (i % 2) * 26, 72 + Math.floor(i / 2) * 20, 22, 14, i === 1 ? 'wx-v' : 'wx-l', 4))}
    <rect x="234" y="62" width="64" height="52" rx="9" className="wx-f" />
    <path d="M250 80 h22 M250 88 h30 M250 96 h16" className="wx-code" />{R(278, 76, 10, 10, 'wx-gf', 3)}
    <rect x="124" y="12" width="72" height="32" rx="8" className="wx-f" />{R(134, 22, 24, 3, 'wx-g', 1.5)}{R(134, 30, 52, 3, 'wx-t', 1.5)}
    <rect x="124" y="132" width="72" height="32" rx="8" className="wx-f" />{R(134, 142, 24, 3, 'wx-g', 1.5)}{R(134, 150, 52, 3, 'wx-t', 1.5)}
  </Svg>
);

const Motion = () => (
  <Svg>
    <g transform="translate(160 92)">
      <g transform="translate(34 18) skewX(-18)"><rect x="-84" y="-52" width="150" height="92" rx="9" className="wx-pane wx-p3" /></g>
      <g transform="translate(10 4) skewX(-18)">
        <rect x="-84" y="-52" width="150" height="92" rx="9" className="wx-pane wx-p2" />
        {R(-70, -38, 54, 4, 'wx-g', 2)}{R(-70, -28, 96, 8, 'wx-o', 2)}{R(-70, -16, 78, 8, 'wx-o', 2)}
      </g>
      <g transform="translate(-14 -10) skewX(-18)">
        <rect x="-84" y="-52" width="150" height="92" rx="9" className="wx-pane wx-p1" />
        {R(-72, -40, 40, 12, 'wx-gf', 6)}{R(-72, -22, 120, 5, 'wx-t', 2.5)}{R(-72, -12, 96, 5, 'wx-t', 2.5)}{R(-72, 0, 136, 28, 'wx-v', 5)}
      </g>
    </g>
    <path d="M44 138 C 84 150, 112 132, 148 120" className="wx-trail" /><circle cx="44" cy="138" r="3" className="wx-gf" />
    <path d="M232 44 C 252 40, 270 50, 276 70" className="wx-trail" />
    <path d="M214 98 l0 22 l6 -5 l5 11 l5 -2 l-5 -11 l8 -1z" className="wx-cursor" />
  </Svg>
);

const Shop = () => (
  <Svg>
    <Frame x="22" y="20" w="276" h="132">
      {R(34, 38, 40, 4, 'wx-g', 2)}{R(210, 36, 8, 8, 'wx-lo', 2)}{R(224, 36, 8, 8, 'wx-lo', 2)}
      <path d="M250 38 h4 l3 11 h14 l3 -9 h-19" className="wx-code" /><circle cx="259" cy="53" r="1.8" className="wx-gf" /><circle cx="270" cy="53" r="1.8" className="wx-gf" /><circle cx="276" cy="38" r="4.5" className="wx-gf" />
      {[0, 1, 2].map((i) => {
        const x = 34 + i * 88, up = i === 1 ? -6 : 0;
        return (
          <g key={i} transform={`translate(0 ${up})`}>
            {i === 1 && <rect x={x + 2} y={y0 + 6} width="76" height="86" rx="9" className="wx-sh" />}
            <rect x={x} y={y0} width="76" height="86" rx="9" className="wx-f wx-edge" />
            {R(x + 6, y0 + 6, 64, 44, i === 1 ? 'wx-v' : 'wx-l', 6)}
            <path d={`M${x + 18} ${y0 + 42} l12 -16 l9 10 l8 -6 l9 12z`} className="wx-o2" />
            {R(x + 8, y0 + 58, 40, 3.4, 'wx-o', 1.7)}{R(x + 8, y0 + 66, 22, 3, 'wx-g', 1.5)}{R(x + 44, y0 + 66, 24, 12, i === 1 ? 'wx-gf' : 'wx-lo', 6)}
          </g>
        );
      })}
    </Frame>
  </Svg>
);
const y0 = 64;

const UxUi = () => (
  <Svg>
    <rect x="16" y="34" width="84" height="110" rx="8" className="wx-f wx-dash" />
    {R(24, 42, 68, 14, 'wx-dashbox', 3)}{R(24, 62, 68, 40, 'wx-dashbox', 3)}{R(24, 108, 32, 8, 'wx-dashbox', 3)}{R(60, 108, 32, 8, 'wx-dashbox', 3)}{R(24, 122, 68, 14, 'wx-dashbox', 3)}
    <path d="M104 90 h12" className="wx-arrow" />
    <rect x="118" y="26" width="84" height="124" rx="8" className="wx-f wx-edge" />
    {R(126, 34, 40, 3, 'wx-g', 1.5)}{R(126, 42, 68, 9, 'wx-o', 2)}{R(126, 56, 68, 36, 'wx-v', 4)}<path d="M126 88 l18 -18 l12 11 l10 -8 l18 15 v3 h-58z" className="wx-l" />
    {R(126, 98, 32, 9, 'wx-lo', 4.5)}{R(162, 98, 32, 9, 'wx-lo', 4.5)}{R(126, 114, 68, 11, 'wx-gf', 5.5)}{R(126, 132, 68, 3, 'wx-t', 1.5)}
    <path d="M206 90 h12" className="wx-arrow" />
    <Phone x="222" y="38" w="82" h="100">
      {R(230, 52, 66, 8, 'wx-o', 2)}{R(230, 66, 66, 30, 'wx-v', 4)}{R(230, 102, 66, 12, 'wx-gf', 6)}
      <circle cx="250" cy="81" r="4" className="wx-hot" /><circle cx="274" cy="108" r="4" className="wx-hot" />
      <path d="M254 83 C 266 90, 270 98, 272 104" className="wx-trail" />
    </Phone>
  </Svg>
);

const Redesign = () => (
  <Svg>
    <g>
      <rect x="14" y="30" width="126" height="116" rx="8" className="wx-f wx-old" />
      {R(14, 30, 126, 12, 'wx-old-bar', 8)}
      {R(22, 48, 110, 6, 'wx-old-b', 1)}{R(22, 58, 50, 20, 'wx-old-b', 1)}{R(76, 58, 56, 20, 'wx-old-c', 1)}{R(22, 82, 110, 4, 'wx-old-b', 1)}{R(22, 90, 110, 4, 'wx-old-b', 1)}
      {R(22, 100, 34, 14, 'wx-old-c', 1)}{R(60, 100, 34, 14, 'wx-old-b', 1)}{R(98, 100, 34, 14, 'wx-old-c', 1)}{R(22, 120, 110, 18, 'wx-old-b', 1)}
    </g>
    <path d="M148 88 h24 m-7 -7 l7 7 l-7 7" className="wx-arrow wx-arrow-g" />
    <g>
      <rect x="185" y="35" width="130" height="116" rx="8" className="wx-sh" />
      <rect x="180" y="28" width="130" height="116" rx="8" className="wx-f wx-edge" />
      {R(180, 28, 130, 12, 'wx-bar', 8)}
      {R(192, 50, 36, 3, 'wx-g', 1.5)}{R(192, 58, 70, 7, 'wx-o', 2)}{R(192, 68, 56, 7, 'wx-o', 2)}{R(192, 82, 40, 10, 'wx-gf', 5)}
      {R(268, 48, 32, 52, 'wx-v', 6)}<path d="M268 92 l10 -16 l8 9 l6 -6 l8 13 v2 h-32z" className="wx-l" />
      {R(192, 106, 34, 28, 'wx-lo', 5)}{R(230, 106, 34, 28, 'wx-lo', 5)}{R(268, 106, 32, 28, 'wx-lo', 5)}
    </g>
  </Svg>
);

const Landing = () => (
  <Svg>
    <rect x="96" y="12" width="132" height="158" rx="9" className="wx-sh" />
    <rect x="88" y="6" width="132" height="158" rx="9" className="wx-f wx-edge" />
    {R(88, 6, 132, 11, 'wx-bar', 9)}
    {R(100, 26, 36, 3, 'wx-g', 1.5)}{R(100, 34, 84, 7, 'wx-o', 2)}{R(100, 44, 70, 7, 'wx-o', 2)}
    {R(100, 58, 100, 24, 'wx-form', 5)}{R(106, 64, 40, 4, 'wx-t', 2)}{R(106, 72, 60, 4, 'wx-t', 2)}
    {R(100, 88, 100, 11, 'wx-gf', 5.5)}
    {[0, 1, 2].map((i) => <g key={i}>{R(100 + i * 35, 108, 30, 28, 'wx-lo', 5)}<circle cx={115 + i * 35} cy="118" r="4" className={i === 1 ? 'wx-gf' : 'wx-lf'} />{R(105 + i * 35, 127, 20, 3, 'wx-t', 1.5)}</g>)}
    {R(100, 144, 100, 10, 'wx-m', 3)}
    <path d="M40 136 C 40 96, 60 78, 94 93" className="wx-trail" /><path d="M86 86 l9 7 l-10 5" className="wx-arrow wx-arrow-g" />
    <circle cx="40" cy="138" r="4" className="wx-gf" />
    <path d="M258 40 v90 M244 54 l14 -14 l14 14" className="wx-trail wx-up" />
    {R(244, 134, 28, 8, 'wx-lo', 4)}
  </Svg>
);

export const CARD_ART = { design: Design, dev: Dev, motion: Motion, shop: Shop, uxui: UxUi, redesign: Redesign, landing: Landing };

// 24 x 24 line icons (stroke from CSS): technology groups, performance items and industries
const P = (d) => <path d={d} />;
export const ICON = {
  code: <>{P('M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14')}</>,
  frame: <>{P('M4 5h16v14H4zM4 9h16M9 9v10')}</>,
  motion: <>{P('M4 18c4 0 4-12 8-12s4 12 8 12')}<circle cx="4" cy="18" r="1.4" /></>,
  cart: <>{P('M3 4h3l2 11h10l2-8H7')}<circle cx="10" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></>,
  plug: <>{P('M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4')}</>,
  gauge: <>{P('M4 17a8 8 0 1116 0M12 17l4-6')}<circle cx="12" cy="17" r="1.2" /></>,
  vitals: <>{P('M3 12h4l2-6 4 12 2-6h6')}</>,
  responsive: <>{P('M3 6h13v9H3zM1 18h17M18 9h4v10h-4z')}</>,
  rocket: <>{P('M5 19l3-1 8-8-3-3-8 8zM14 6l4-2 2 2-2 4M8 18l-3 3')}</>,
  image: <>{P('M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6')}<circle cx="16" cy="9" r="1.5" /></>,
  search: <><circle cx="11" cy="11" r="6" />{P('M16 16l5 5')}</>,
  access: <><circle cx="12" cy="5" r="1.8" />{P('M5 9h14M12 9v6M9 21l3-6 3 6')}</>,
  browsers: <>{P('M3 5h12v8H3zM9 9h12v8H9z')}</>,
  luxury: <>{P('M6 4h12l3 5-9 11L3 9z')}{P('M3 9h18M9 4l3 5 3-5')}</>,
  store: <>{P('M4 9l1-5h14l1 5M4 9v11h16V9M4 9a3 3 0 006 0 3 3 0 006 0 3 3 0 004 0M10 20v-6h4v6')}</>,
  building: <>{P('M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18')}</>,
  clinic: <>{P('M4 5h16v14H4zM12 9v6M9 12h6')}</>,
  studio: <>{P('M4 20l4-1 11-11-3-3L5 16zM14 7l3 3')}</>,
  briefcase: <>{P('M3 8h18v11H3zM9 8V5h6v3M3 13h18')}</>,
  spark: <>{P('M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z')}</>,
};
export const INDUSTRY_ICONS = ['luxury', 'store', 'building', 'clinic', 'studio', 'briefcase', 'spark'];
export const PERF_ICONS = ['vitals', 'responsive', 'motion', 'image', 'search', 'access', 'browsers'];

// Infinite Pixel: nested transparent crystalline cubes (isometric) around a restrained champagne-gold core. Static.
const cube = (r, c) => {
  const a = 0.866 * r, h = r / 2, v = [[0, -r], [a, -h], [a, h], [0, r], [-a, h], [-a, -h]].map(([x, y]) => `${x} ${y}`);
  return (
    <g className={c}>
      <path d={`M${v[0]} L${v[1]} L0 0 L${v[5]}Z`} className="wx-cf-t" />
      <path d={`M${v[5]} L0 0 L${v[3]} L${v[4]}Z`} className="wx-cf-l" />
      <path d={`M${v[1]} L${v[2]} L${v[3]} L0 0Z`} className="wx-cf-r" />
      <path d={`M${v[0]} L${v[1]} L${v[2]} L${v[3]} L${v[4]} L${v[5]}Z M${v[5]} L0 0 L${v[1]} M0 0 L${v[3]}`} className="wx-ce" />
    </g>
  );
};
export const InfinitePixel = () => (
  <svg className="wx-svg wx-ip" viewBox="-110 -110 220 220" focusable="false" aria-hidden="true">
    <ellipse cx="0" cy="96" rx="64" ry="8" className="wx-sh" />
    {cube(100, 'wx-c1')}{cube(66, 'wx-c2')}{cube(36, 'wx-c3')}
    <g className="wx-core"><path d="M0 -17 L15 -8.5 L15 8.5 L0 17 L-15 8.5 L-15 -8.5Z" className="wx-gcore" /><path d="M-15 -8.5 L0 0 L15 -8.5 M0 0 V17" className="wx-gedge" /></g>
  </svg>
);
