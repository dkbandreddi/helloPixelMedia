// Section 4 of the SEO page, "The Search Journey": five metallic-glass processing units joined by one optical fibre. Loaded lazily by JourneySection.jsx
// (only on the SEO page). Layered SVG on a CSS 3D stack (prism / glass / symbol at three depths) + GSAP; no canvas, no WebGL, no filters, no loop.
// Every element is authored in its FINAL resting state (what reduced motion shows). build() writes the entrance with from-tweens and returns
// { enter, hover(i), stopHover(), tap(i), start(), suspend(), resume(), done() }. Pulses reuse two fixed SVG sets (entrance/return and local), never new nodes.
const LAV = '#C4B5FD', GOLD = '#F4B740', PLAT = '#EDE8F7';
const HEX = '112,46 86,72 34,72 8,46 34,20 86,20', INNER = '100,46 80,66 40,66 20,46 40,26 80,26';

/* ---- geometry: a serpentine for wide containers, a single vertical pathway for narrow ones (coordinates are the SVG viewBox) ---- */
const SERP = { // three milestones across, two back along the lower row; the return fibre climbs the left edge to the first
  vw: 800, vh: 470, w: 150,
  units: [[150, 110], [400, 110], [650, 110], [525, 330], [275, 330]],
  segs: ['M225 110C262 92 288 128 325 110', 'M475 110C512 92 538 128 575 110', 'M725 110C790 110 790 330 600 330', 'M450 330C412 350 388 310 350 330'],
  ends: [[225, 110, 0], [325, 110, 1], [475, 110, 1], [575, 110, 2], [725, 110, 2], [600, 330, 3], [450, 330, 3], [350, 330, 4]],
  ret: 'M200 330H70Q30 330 30 290V150Q30 110 70 110H75',
  traces: [['M40 262H300L325 274H520L545 262H770', 770, 262]],
};
const vx = (i) => 70 + (i % 2) * 14, vy = (i) => 64 + i * 128;
const VERT = {
  vw: 360, vh: 648, w: 104,
  units: [0, 1, 2, 3, 4].map((i) => [vx(i), vy(i)]),
  segs: [0, 1, 2, 3].map((i) => `M${vx(i)} ${vy(i) + 32}C${vx(i)} ${vy(i) + 72} ${vx(i + 1)} ${vy(i + 1) - 62} ${vx(i + 1)} ${vy(i + 1) - 22}`),
  ends: [0, 1, 2, 3].flatMap((i) => [[vx(i), vy(i) + 32, i], [vx(i + 1), vy(i + 1) - 22, i + 1]]),
  ret: null,
  traces: [['M16 120V230L36 250V340', 36, 340], ['M344 80V210L324 230V300', 324, 300]],
};
export const LAYOUTS = { serp: SERP, vert: VERT };

/* ---- stage symbols: `base` is drawn in the unit's lavender, `acc` is the restrained gold accent that appears when the unit activates ---- */
const SYMS = {
  audit: [<g key="b"><circle r="11" /><path d="M-17 -8V-17H-8M17 -8V-17H8M-17 8V17H-8M17 8V17H8" /></g>, <path d="M-14 0H14" />],
  research: [<g key="b"><circle cx="-3" cy="-3" r="10" /><path d="M5 5L16 16" /></g>, <path d="M-9 -3A6 6 0 0 1 -3 -9" />],
  strategy: [<g key="b"><circle r="15" /><circle r="8" /><path d="M0 -20V-13M0 13V20M-20 0H-13M13 0H20" /></g>, <circle r="2.6" fill={GOLD} stroke="none" />],
  optimize: [<g key="b"><circle r="12" strokeWidth="4" strokeDasharray="3.77 3.77" /><circle r="6.5" /></g>, <circle r="2" fill={GOLD} stroke="none" />],
  monitor: [<g key="b"><path d="M-18 13H18" /><path d="M-17 0H-9L-5 -11L1 12L6 -5L9 0H17" /></g>, <circle cx="-5" cy="-11" r="2.4" fill={GOLD} stroke="none" />],
};

const Defs = () => (
  <defs>
    {[['jy-top', '#3d3360', '#1d1534'], ['jy-sr', '#2b2244', '#17102a'], ['jy-sf', '#352c52', '#1b1330'], ['jy-sl', '#241c3b', '#130c24']].map(([id, a, b]) => (
      <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>))}
    <linearGradient id="jy-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={LAV} stopOpacity=".26" /><stop offset="1" stopColor="#8B5CF6" stopOpacity=".07" /></linearGradient>
    <radialGradient id="jy-core"><stop offset="0" stopColor="#f3eeff" stopOpacity=".85" /><stop offset=".45" stopColor={LAV} stopOpacity=".4" /><stop offset="1" stopColor={LAV} stopOpacity="0" /></radialGradient>
    <radialGradient id="jy-hotg"><stop offset="0" stopColor="#fff3d0" stopOpacity=".7" /><stop offset=".5" stopColor={GOLD} stopOpacity=".25" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient>
  </defs>
);

const Pset = ({ cls }) => <g className={`jy-pset ${cls}`}>{[0.035, 0.13, 0.3].map((l, i) => <path key={i} pathLength="1" strokeDasharray={`${l} 3`} className={`jy-p${i + 1}`} />)}</g>;

function Unit({ s, i, lay, active }) {
  const [x, y] = lay.units[i], W = lay.w, sym = SYMS[s.sym], on = i === active;
  return (
    <button type="button" className={`jy-unit${on ? ' is-sel' : ''}`} data-i={i} aria-pressed={on}
      style={{ '--W': `${(W / lay.vw) * 100}cqw`, '--L': `${((x - W / 2) / lay.vw) * 100}%`, left: `${((x - W / 2) / lay.vw) * 100}%`, top: `calc(${(y / lay.vh) * 100}% - var(--W) * .383)` }}>
      <span className="jy-art" aria-hidden="true">
        <span className="jy-shadow" />
        <span className="jy-3d">
          <svg viewBox="0 0 120 100" focusable="false">
            <polygon points="112,46 86,72 86,86 112,60" fill="url(#jy-sr)" /><polygon points="86,72 34,72 34,86 86,86" fill="url(#jy-sf)" /><polygon points="34,72 8,46 8,60 34,86" fill="url(#jy-sl)" />
            <polygon points={HEX} fill="url(#jy-top)" stroke={LAV} strokeOpacity=".38" strokeWidth="1" />
            <polyline points="8,46 34,72 86,72 112,46" fill="none" stroke={PLAT} strokeOpacity=".3" strokeWidth=".8" />
            <ellipse className="jy-rip" cx="60" cy="46" rx="52" ry="26" fill="none" stroke={LAV} strokeWidth="1.4" />
          </svg>
          <svg viewBox="0 0 120 100" focusable="false">
            <polygon points={INNER} fill="url(#jy-glass)" stroke={LAV} strokeOpacity=".25" strokeWidth=".7" />
            <g className="jy-hot"><ellipse cx="60" cy="46" rx="44" ry="22" fill="url(#jy-hotg)" /></g>
            <g className="jy-lit"><ellipse cx="60" cy="46" rx="38" ry="19" fill="url(#jy-core)" /><polygon points={HEX} fill="none" stroke={PLAT} strokeOpacity=".95" strokeWidth="1.5" strokeLinejoin="round" /><polyline points="8,46 34,72 86,72 112,46" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth=".9" /></g>
            <g className="jy-gold"><g className="jy-gsel"><path d="M34 20H86" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" fill="none" /></g></g>
            <polygon className="jy-flash" points={HEX} fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 120 100" focusable="false">
            <g transform="translate(60 46) scale(1 .8)" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <g stroke={LAV} strokeOpacity=".5">{sym[0]}</g>
              <g className="jy-lit"><g stroke={PLAT}>{sym[0]}</g><g className="jy-gold"><g className="jy-gsel" stroke={GOLD}>{sym[1]}</g></g></g>
            </g>
          </svg>
        </span>
      </span>
      <span className="jy-lab"><span className="jy-no">{String(i + 1).padStart(2, '0')}</span><strong>{s.title}</strong><em>{s.label}</em></span>
    </button>
  );
}

/** The stage: fibre layer (SVG, aria-hidden) with the units above it as real buttons. Rendered once per mode; selection only patches attributes. */
export function Journey({ stages, mode, active }) {
  const lay = LAYOUTS[mode];
  return (
    <div className="jy-stage" data-mode={mode} style={{ aspectRatio: `${lay.vw} / ${lay.vh}` }}>
      <svg className="jy-fib" viewBox={`0 0 ${lay.vw} ${lay.vh}`} aria-hidden="true" focusable="false">
        <Defs />
        <g className="jy-traces">{lay.traces.map(([d, tx, ty], k) => <g key={k}><path d={d} /><circle cx={tx} cy={ty} r="3.5" /></g>)}</g>
        {lay.ret && <g className="jy-ret"><path className="jy-rhalo" d={lay.ret} /><path className="jy-rcore" d={lay.ret} pathLength="1" /></g>}
        {lay.segs.map((d, i) => <g key={i} className="jy-seg"><path className="jy-halo" d={d} /><path className="jy-core" d={d} pathLength="1" /></g>)}
        <g className="jy-ends">{lay.ends.map(([ex, ey, u], k) => <circle key={k} className="jy-end" data-u={u} cx={ex} cy={ey} r="3.6" />)}</g>
        <Pset cls="jy-pe" /><Pset cls="jy-ph" />
      </svg>
      {stages.map((s, i) => <Unit key={s.sym} s={s} i={i} lay={lay} active={active} />)}
    </div>
  );
}

/* ---- animation ---- */
const DASH = [0.035, 0.13, 0.3], PEAK = [1, 0.6, 0.24];

export function build(root, gsap, mode) {
  const lay = LAYOUTS[mode], q = gsap.utils.selector(root);
  const units = q('.jy-unit'), segs = q('.jy-seg'), ret = q('.jy-ret')[0];
  const pe = q('.jy-pe path'), ph = q('.jy-ph path');
  const retD = lay.ret, segD = lay.segs;
  let hoverTl = null, tapTl = null, hold = false, started = false;

  // one pulse across a path: sets the shared set's geometry, slides three nested dashes (head + fading trail) from start to end, then clears
  const pulse = (set, d, dur, ease = 'power1.inOut') => {
    const tl = gsap.timeline();
    tl.set(set, { attr: { d }, opacity: (i) => PEAK[i] });
    set.forEach((p, i) => tl.fromTo(p, { strokeDashoffset: DASH[i] }, { strokeDashoffset: DASH[i] - 1, duration: dur, ease }, 0));
    tl.to(set, { opacity: 0, duration: 0.18 }, dur);
    return tl;
  };
  const light = (i) => { // a unit activates: internal light, gold accent, edge ripple, its fibre endpoints
    const u = gsap.utils.selector(units[i]), tl = gsap.timeline();
    tl.fromTo(u('.jy-lit'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0);
    tl.fromTo(u('.jy-gold'), { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.05);
    tl.fromTo(u('.jy-rip'), { opacity: 0.85, scale: 0.55, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.55, duration: 0.85, ease: 'power2.out', immediateRender: false }, 0);
    tl.fromTo(q(`.jy-end[data-u="${i}"]`), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0);
    return tl;
  };

  const enter = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  // B 0.8-1.5: units emerge in order, edges flash once
  enter.from(units, { opacity: 0, y: 22, scale: 0.9, duration: 0.6, stagger: 0.12 }, 0.8);
  enter.to(q('.jy-flash'), { opacity: 0.9, duration: 0.22, stagger: 0.12 }, 0.95).to(q('.jy-flash'), { opacity: 0, duration: 0.5, stagger: 0.12 }, 1.2);
  // C 1.5-2.2: the fibre draws itself, traces appear
  enter.from(q('.jy-core'), { strokeDashoffset: 1, duration: 0.7, stagger: 0.1, ease: 'power2.inOut' }, 1.5);
  enter.from(q('.jy-halo'), { opacity: 0, duration: 0.7, stagger: 0.1 }, 1.5);
  enter.from(q('.jy-traces'), { opacity: 0, duration: 0.8 }, 1.5);
  // D 2.2-6.5: one pulse walks the five stages in order; each unit lights as it arrives
  units.forEach((_, i) => {
    enter.add(light(i), 2.2 + i * 0.8);
    if (i < segD.length) enter.add(pulse(pe, segD[i], 0.75), 2.25 + i * 0.8);
  });
  // E 6.5-7.5: the return connection draws once and carries one pulse
  if (ret) {
    enter.from(q('.jy-rcore'), { strokeDashoffset: 1, duration: 1, ease: 'power2.inOut' }, 6.5);
    enter.from(q('.jy-rhalo'), { opacity: 0, duration: 1 }, 6.5);
    enter.add(pulse(pe, retD, 1, 'power1.inOut'), 6.5);
  }

  const hot = (i, on) => segs[i]?.classList.toggle('is-hot', on); // the unit's own outgoing connection
  const route = (i) => (i < segD.length ? segD[i] : retD);
  const stopHover = () => { hoverTl?.kill(); hoverTl = null; segs.forEach((s) => s.classList.remove('is-hot')); gsap.set(ph, { opacity: 0 }); };
  const stopTap = () => { tapTl?.kill(); tapTl = null; gsap.set(ph, { opacity: 0 }); };

  return {
    enter,
    start() { if (started) return; started = true; enter.restart(); if (hold) enter.pause(); },
    done: () => enter.progress() >= 1,
    // pointer over a unit: its connection glows and a pulse repeats toward the next stage while the pointer stays
    hover(i) {
      stopHover(); stopTap();
      if (hold) return;
      hot(i, true);
      const d = route(i); if (!d) return;
      hoverTl = gsap.timeline({ repeat: -1, repeatDelay: 0.5 }).add(pulse(ph, d, 0.85));
    },
    stopHover,
    // touch / keyboard / controls: one finite pulse sequence (arrive at the stage, then leave it), never repeating, never queued
    tap(i) {
      stopHover(); stopTap();
      if (hold) return;
      hot(i, true);
      tapTl = gsap.timeline({ onComplete: () => { hot(i, false); tapTl = null; } });
      if (i > 0) tapTl.add(pulse(ph, segD[i - 1], 0.55));
      if (route(i)) tapTl.add(pulse(ph, route(i), 0.65));
      tapTl.add(gsap.fromTo(units[i].querySelector('.jy-rip'), { opacity: 0.8, scale: 0.55, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.5, duration: 0.7, ease: 'power2.out', immediateRender: false }), i > 0 ? 0.5 : 0);
    },
    suspend() { hold = true; [enter, hoverTl, tapTl].forEach((t) => t?.pause()); },
    resume() { hold = false; if (started && enter.progress() < 1) enter.resume(); if (tapTl && tapTl.progress() < 1) tapTl.resume(); },
  };
}
