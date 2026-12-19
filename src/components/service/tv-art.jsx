// Original artwork for the TV Commercials & Digital Ads page: the fictional AURA fragrance campaign, composed again for each screen shape, and eight scene
// illustrations for the service gallery. Pure inline SVG (no images, no canvas). <TvDefs/> must be mounted once (the hero does it); everything else references its ids.
// AURA, its bottle and every frame are made up for this page and are not client work.

export function TvDefs() {
  return (
    <svg className="tv-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="tv-bg" cx=".68" cy=".45" r=".9"><stop offset="0" stopColor="#3a2b63" /><stop offset=".45" stopColor="#1a1230" /><stop offset="1" stopColor="#07050e" /></radialGradient>
        <radialGradient id="tv-spot" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#d4b77a" stopOpacity=".5" /><stop offset=".5" stopColor="#8f6bd8" stopOpacity=".14" /><stop offset="1" stopColor="#8f6bd8" stopOpacity="0" /></radialGradient>
        <linearGradient id="tv-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d0818" stopOpacity=".25" /><stop offset="1" stopColor="#030208" stopOpacity=".96" /></linearGradient>
        <linearGradient id="tv-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a78c8" stopOpacity=".85" /><stop offset=".2" stopColor="#45367a" stopOpacity=".7" /><stop offset=".7" stopColor="#1f1640" stopOpacity=".8" /><stop offset="1" stopColor="#6b5aa8" stopOpacity=".8" /></linearGradient>
        <linearGradient id="tv-liquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1dcaa" stopOpacity=".92" /><stop offset=".55" stopColor="#d4b77a" stopOpacity=".78" /><stop offset="1" stopColor="#8a6b3a" stopOpacity=".9" /></linearGradient>
        <linearGradient id="tv-cap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a6b3a" /><stop offset=".28" stopColor="#f1dcaa" /><stop offset=".6" stopColor="#c9a864" /><stop offset="1" stopColor="#6a5230" /></linearGradient>
        <linearGradient id="tv-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a3d6e" /><stop offset=".5" stopColor="#1a1328" /><stop offset="1" stopColor="#0b0813" /></linearGradient>
        <g id="tv-bottle">
          <ellipse cx="0" cy="-2" rx="72" ry="9" fill="#000" opacity=".45" />
          <path d="M-52-8H52Q58-8 58-16V-205Q58-216 46-216H-46Q-58-216-58-205V-16Q-58-8-52-8Z" fill="url(#tv-glass)" stroke="#d4b77a" strokeOpacity=".5" strokeWidth="1" />
          <path d="M-46-24H46V-192H-46Z" fill="url(#tv-liquid)" />
          <rect x="-30" y="-130" width="60" height="58" rx="2" fill="#07050e" fillOpacity=".62" stroke="#d4b77a" strokeOpacity=".7" strokeWidth=".8" />
          <text x="0" y="-104" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="15" fontWeight="600" letterSpacing="3" fill="#f1dcaa">AURA</text>
          <path d="M-18-92H18" stroke="#d4b77a" strokeWidth=".7" /><path d="M-12-84H12" stroke="#d4b77a" strokeOpacity=".5" strokeWidth=".7" />
          <rect x="-50" y="-208" width="8" height="178" rx="4" fill="#fff" opacity=".28" /><rect x="42" y="-204" width="3" height="170" rx="1.5" fill="#fff" opacity=".14" />
          <rect x="-20" y="-234" width="40" height="20" fill="url(#tv-cap)" /><rect x="-27" y="-284" width="54" height="52" rx="5" fill="url(#tv-cap)" />
          <path d="M-22-270H-14V-246H-22Z" fill="#fff" opacity=".3" />
        </g>
      </defs>
    </svg>
  );
}

// each format: viewBox size, floor line, bottle position and scale, then the words (anchor, x, y of the name, size of the name, tagline size, whether to show the tagline)
const F = {
  wide: { w: 1600, h: 900, floor: 730, b: [1090, 730, 1.9], t: { a: 'start', x: 150, y: 430, s: 150, g: 34 } },
  pano: { w: 2100, h: 900, floor: 730, b: [1380, 730, 1.9], t: { a: 'start', x: 250, y: 430, s: 150, g: 34 } },
  tall: { w: 900, h: 1600, floor: 1150, b: [450, 1150, 2.6], t: { a: 'middle', x: 450, y: 1300, s: 120, g: 30 } },
  portrait: { w: 1000, h: 1250, floor: 900, b: [500, 900, 2.3], t: { a: 'middle', x: 500, y: 1040, s: 110, g: 28 } },
  square: { w: 1000, h: 1000, floor: 720, b: [500, 720, 1.9], t: { a: 'middle', x: 500, y: 830, s: 110, g: 28 } },
  board: { w: 2400, h: 800, floor: 660, b: [1980, 660, 1.9], t: { a: 'start', x: 140, y: 440, s: 300, g: 0 } },
};

export function Aura({ f = 'wide', className, ...pos }) {
  const d = F[f], [bx, by, bs] = d.b, t = d.t;
  return (
    <svg className={className} viewBox={`0 0 ${d.w} ${d.h}`} preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true" {...pos}>
      <rect width={d.w} height={d.h} fill="url(#tv-bg)" />
      <ellipse cx={bx} cy={by - 280 * bs * 0.5} rx={d.w * 0.28} ry={d.h * 0.5} fill="url(#tv-spot)" />
      <g transform={`translate(${bx} ${by}) scale(${bs} ${-bs * 0.9})`} opacity=".2"><use href="#tv-bottle" /></g>
      <rect y={d.floor} width={d.w} height={d.h - d.floor} fill="url(#tv-floor)" />
      <path d={`M0 ${d.floor}H${d.w}`} stroke="#d4b77a" strokeOpacity=".3" strokeWidth="1.5" />
      <g transform={`translate(${bx} ${by}) scale(${bs})`}><use href="#tv-bottle" /></g>
      <text x={t.x} y={t.y} textAnchor={t.a} fontFamily="Cinzel, serif" fontSize={t.s} fontWeight="600" letterSpacing={t.s * 0.14} fill="#f1dcaa">AURA</text>
      {t.g > 0 && <>
        <path d={t.a === 'start' ? `M${t.x} ${t.y + 36}h${t.s * 1.2}` : `M${t.x - t.s * 0.5} ${t.y + 30}h${t.s}`} stroke="#d4b77a" strokeWidth="2" />
        <text x={t.x} y={t.y + 36 + t.g * 1.5} textAnchor={t.a} fontFamily="Instrument Sans, sans-serif" fontSize={t.g} letterSpacing={t.g * 0.12} fill="#e9e1ff" opacity=".85">THE ESSENCE OF DISTINCTION</text>
      </>}
    </svg>
  );
}

/* ---------------- eight gallery scenes, 1280 x 720 ---------------- */
const BG = <rect width="1280" height="720" fill="#0a0713" />;
const Ink = ({ children }) => <g fill="none" stroke="#c4b5fd" strokeOpacity=".5" strokeWidth="1.5">{children}</g>;

const SCENES = {
  tvc: () => (
    <>
      {BG}<Aura f="wide" x="60" y="40" width="1160" height="652" />
      <rect x="60" y="40" width="1160" height="652" fill="none" stroke="#d4b77a" strokeOpacity=".4" />
      <text x="1190" y="76" textAnchor="end" fontFamily="Instrument Sans, sans-serif" fontSize="20" letterSpacing="3" fill="#f1dcaa" opacity=".8">00:30</text>
      <path d="M90 690H1190" stroke="#d4b77a" strokeOpacity=".5" /><path d="M90 690H520" stroke="#d4b77a" strokeWidth="3" />
    </>
  ),
  digital: () => (
    <>
      {BG}<rect x="150" y="70" width="980" height="551" rx="10" fill="#0d0818" stroke="#c4b5fd" strokeOpacity=".4" />
      <Aura f="wide" x="160" y="80" width="960" height="540" />
      <rect x="160" y="636" width="960" height="5" rx="2.5" fill="#21182f" /><rect x="160" y="636" width="300" height="5" rx="2.5" fill="#d4b77a" />
      <rect x="930" y="520" width="170" height="44" rx="6" fill="#07050e" fillOpacity=".8" stroke="#e9e1ff" strokeOpacity=".5" /><text x="1015" y="549" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="19" fill="#e9e1ff">Skip  ▸</text>
      <rect x="180" y="96" width="120" height="30" rx="5" fill="#07050e" fillOpacity=".8" /><text x="240" y="117" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="17" fill="#f1dcaa">Ad · 0:06</text>
    </>
  ),
  strategy: () => (
    <>
      {BG}
      <rect x="70" y="80" width="330" height="560" rx="12" fill="#15101f" stroke="#c4b5fd" strokeOpacity=".35" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x="104" y={130 + i * 56} width={[210, 250, 180, 240, 150, 230, 120][i]} height="10" rx="5" fill="#c4b5fd" opacity={i === 0 ? 0.9 : 0.3} />)}
      <circle cx="120" cy="590" r="18" fill="none" stroke="#d4b77a" /><path d="M110 590l7 7 14-15" stroke="#d4b77a" fill="none" strokeWidth="2.5" />
      {[['wide', 440, 80, 380, 214], ['tall', 840, 80, 140, 250], ['square', 440, 330, 214, 214], ['portrait', 690, 330, 172, 215]].map(([f, x, y, w, h], i) => (
        <g key={i}><rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="6" fill="#15101f" stroke="#d4b77a" strokeOpacity=".4" /><Aura f={f} x={x} y={y} width={w} height={h} />
          <circle cx={x + 14} cy={y + 14} r="13" fill="#07050e" /><text x={x + 14} y={y + 20} textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="16" fill="#f1dcaa">{i + 1}</text></g>
      ))}
      <Ink><path d="M880 400h300M880 440h260M880 480h300M880 520h200" /></Ink><path d="M440 600h742" stroke="#d4b77a" strokeOpacity=".4" strokeDasharray="6 8" />
    </>
  ),
  cinema: () => (
    <>
      {BG}<rect x="0" y="0" width="1280" height="720" fill="url(#tv-spot)" opacity=".35" />
      <Aura f="pano" x="130" y="60" width="1020" height="437" />
      <path d="M130 497H1150" stroke="#d4b77a" strokeOpacity=".5" />
      {[0, 1, 2, 3].map((r) => (
        <g key={r} fill="#05030a" stroke="#c4b5fd" strokeOpacity=".16">
          {Array.from({ length: 13 - r }, (_, c) => { const x = 110 + r * 40 + c * (1060 - r * 80) / (12 - r); const y = 560 + r * 46; return <rect key={c} x={x - 20} y={y} width="40" height={42 + r * 4} rx="12" />; })}
        </g>
      ))}
      <rect y="690" width="1280" height="30" fill="#030208" />
    </>
  ),
  ctv: () => (
    <>
      {BG}<rect x="140" y="60" width="1000" height="560" rx="8" fill="url(#tv-edge)" stroke="#d4b77a" strokeOpacity=".5" />
      <Aura f="wide" x="152" y="72" width="976" height="520" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={180 + i * 218} y="506" width="200" height="70" rx="6" fill="#07050e" fillOpacity=".66" stroke="#e9e1ff" strokeOpacity=".35" />)}
      <rect x="180" y="506" width="200" height="70" rx="6" fill="none" stroke="#d4b77a" strokeWidth="2.5" />
      <path d="M560 620V650H720V620" fill="#15101f" stroke="#d4b77a" strokeOpacity=".4" /><rect x="420" y="650" width="440" height="14" rx="4" fill="#21182f" stroke="#d4b77a" strokeOpacity=".4" />
      <rect x="380" y="672" width="520" height="26" fill="#1a1328" stroke="#c4b5fd" strokeOpacity=".2" />
    </>
  ),
  social: () => (
    <>
      {BG}
      {[[130, 140, 'portrait', 260, 325], [900, 130, 'square', 260, 260]].map(([x, y, f, w, h]) => <g key={x}><rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx="14" fill="#15101f" stroke="#c4b5fd" strokeOpacity=".35" /><Aura f={f} x={x} y={y} width={w} height={h} /></g>)}
      <rect x="450" y="36" width="380" height="650" rx="46" fill="url(#tv-edge)" stroke="#d4b77a" strokeOpacity=".55" strokeWidth="2" />
      <rect x="466" y="54" width="348" height="614" rx="34" fill="#07050e" /><Aura f="tall" x="470" y="58" width="340" height="604" />
      <rect x="590" y="64" width="100" height="22" rx="11" fill="#030208" />
      <circle cx="770" cy="470" r="19" fill="#07050e" fillOpacity=".6" stroke="#f1dcaa" strokeOpacity=".7" /><circle cx="770" cy="530" r="19" fill="#07050e" fillOpacity=".6" stroke="#f1dcaa" strokeOpacity=".7" />
      <rect x="494" y="600" width="290" height="44" rx="22" fill="#d4b77a" /><text x="639" y="629" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="20" fontWeight="600" fill="#07050e">Discover AURA</text>
    </>
  ),
  outdoor: () => (
    <>
      <rect width="1280" height="720" fill="#0a0713" /><rect width="1280" height="460" fill="url(#tv-spot)" opacity=".3" />
      {[[0, 330, 120], [130, 270, 100], [240, 360, 90], [340, 300, 120], [920, 290, 110], [1040, 340, 100], [1150, 260, 140]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={720 - y} fill="#0f0a1a" stroke="#c4b5fd" strokeOpacity=".12" />{Array.from({ length: 6 }, (_, k) => <rect key={k} x={x + 14 + (k % 2) * (w / 2 - 6)} y={y + 24 + Math.floor(k / 2) * 40} width="10" height="14" fill="#d4b77a" opacity={(i + k) % 3 ? 0.35 : 0.08} />)}</g>)}
      <path d="M520 460V660M760 460V660" stroke="#3a2f55" strokeWidth="12" /><path d="M500 470H780" stroke="#d4b77a" strokeOpacity=".3" strokeWidth="4" />
      <rect x="290" y="150" width="700" height="240" fill="url(#tv-edge)" stroke="#d4b77a" strokeOpacity=".6" strokeWidth="3" /><Aura f="board" x="302" y="162" width="676" height="216" />
      <path d="M300 396H980" stroke="#f1dcaa" strokeOpacity=".5" strokeWidth="3" /><path d="M0 660H1280V720H0Z" fill="#05030a" /><path d="M0 664H1280" stroke="#c4b5fd" strokeOpacity=".25" strokeDasharray="28 22" />
      {[160, 1120].map((x) => <g key={x}><path d={`M${x} 500V664`} stroke="#3a2f55" strokeWidth="6" /><circle cx={x} cy="496" r="34" fill="url(#tv-spot)" /><circle cx={x} cy="496" r="7" fill="#f1dcaa" /></g>)}
    </>
  ),
  adapt: () => (
    <>
      {BG}<Aura f="wide" x="60" y="190" width="560" height="315" />
      <rect x="54" y="184" width="572" height="327" fill="none" stroke="#d4b77a" strokeOpacity=".5" />
      <text x="60" y="160" fontFamily="Instrument Sans, sans-serif" fontSize="20" letterSpacing="3" fill="#f1dcaa">MASTER · 16:9</text>
      {[['tall', 740, 80, 130, 231, '9:16'], ['portrait', 890, 80, 185, 231, '4:5'], ['square', 1095, 80, 150, 150, '1:1'], ['pano', 740, 400, 330, 141, '21:9'], ['board', 1090, 400, 160, 53, '3:1']].map(([f, x, y, w, h, r]) => (
        <g key={r}><Aura f={f} x={x} y={y} width={w} height={h} /><rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} fill="none" stroke="#c4b5fd" strokeOpacity=".45" /><text x={x} y={y + h + 28} fontFamily="Instrument Sans, sans-serif" fontSize="18" letterSpacing="2" fill="#e9e1ff" opacity=".8">{r}</text></g>
      ))}
      <path d="M626 350C660 350 680 190 736 190M626 350C670 350 690 480 736 470" fill="none" stroke="#d4b77a" strokeOpacity=".5" strokeDasharray="5 7" />
    </>
  ),
};

export function Scene({ k, label }) {
  const S = SCENES[k];
  return <svg className="tv-scene-art" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} focusable="false"><S /></svg>;
}
