// Single home for the About particle sculpture's tuning.

// Side-by-side (sticky) layout only when there is room for it; otherwise the section is a normal stacked flow.
export const STICKY_QUERY = '(min-width: 900px) and (min-height: 640px)';

// Autonomous mode (mouse-and-keyboard desktops/laptops): the sculpture forms, holds, releases and drifts on its own clock, in seconds.
export const cycle = { form: 3, hold: 6, release: 2, drift: 1 };
// Capability, not width: a landscape iPad is wide but touch-first, so it keeps the scroll-driven version.
export const AUTO_QUERY = '(hover: hover) and (pointer: fine)';

// Normalized scroll phases (0..1 over the About section). The GSAP timeline reads these.
export const phases = {
  entrance: [0, 0.12], // the panel itself (clip, scale, lift, border and surface)
  arrive: [0.05, 0.16],
  assemble: [0.12, 0.76],
  exit: [0.9, 1],
  label: [0.08, 0.17],
  line1: [0.12, 0.24],
  line2: [0.19, 0.31],
  line3: [0.26, 0.38],
  lede: [0.36, 0.48],
  cta: [0.44, 0.54],
};

// Where the stacked wordmark sits inside the panel-sized canvas (x, y as 0..1, widthFrac of canvas width).
export const layouts = {
  side: { x: 0.75, y: 0.5, widthFrac: 0.42 },
  stacked: { x: 0.5, y: 0.5, widthFrac: 0.88 },
};

export const aboutParticleConfig = {
  seed: 7,
  count: 0, // 0 = pick from the device budget below
  // composition (geometry: rebuilds on release). Scales are relative to PIXEL's cap height.
  helloScale: 0.45,
  mediaScale: 0.45,
  wordSpacing: 0.3, // vertical gap between words, in PIXEL cap heights
  // look
  size: 0.0036, // sprite size, as a fraction of the stacked logo width
  sharpness: 0.85, // 0 = soft glow, 1 = hard disc
  brightness: 1.3,
  logoScale: 1,
  logoDepth: 0.035, // thickness of the sculpture, in logo widths
  // motion
  dispersion: 1.15,
  turbulence: 0.22,
  noiseFreq: 1.6,
  swirl: 0.9,
  speed: 1,
  stagger: 0.35,
  edgeDispersion: 0.5,
  cameraAngle: -10, // degrees of yaw
  cameraDistance: 10,
  dprCap: 2,
  // cursor
  hoverRadius: 0.13, // in logo widths
  hoverStrength: 0.045,
  returnSpeed: 1, // how fast the pointer influence follows and fades
  parallax: 1, // 1 = up to 3 degrees
  // panel (CSS variables)
  spotlight: 0.6,
  panelOpacity: 0.62,
  entrance: 1,
};

export function pickCount() {
  const w = window.innerWidth;
  if (w >= 1100) return 24000;
  if (w >= 700) return 8000;
  return 3500;
}
