// Process DNA: one mutable config. Every field is read by the scene, the entrance timeline or a CSS variable.
export const WORLD_H = 8;           // helix height in world units; the camera is derived from it so projected levels stay on the CSS rows
const FRAME0 = 0.94;         // default share of the canvas height the helix fills
export const MOBILE_QUERY = '(max-width: 820px)';
// The six process levels sit at the centres of six equal rows ((i + .5) / 6 of the stage height). This inset places them there at the default frame.
export const LEVEL_INSET = (1 / 12 - (1 - FRAME0) / 2) / FRAME0;

export const processConfig = {
  // photonic fibers: two bundles of fine filaments plus a web of threads between them
  geometry: { frame: FRAME0, radius: 1.35, twists: 2.75, filaments: 10, spread: 0.18, thickness: 1.5, threadRows: 3, threadDensity: 2.2, quality: 1 },
  light: { lavender: '#C4B5FD', violet: '#9678E0', white: '#EDE5FF', gold: '#F4C99A', brightness: 1.7, transparency: 0.1, glow: 1, highlight: 1, threadOpacity: 0.7 },
  particles: { count: 380, size: 1, brightness: 1.5, gold: 0.12, speed: 1, shimmerSpeed: 1, shimmerAmount: 0.5, movement: true },
  anim: { period: 14, direction: 1, paused: false, floatAmp: 4, floatSpeed: 0.5 },
  camera: { parallax: 3, fov: 12, zoom: 1, tilt: 0, x: 0, y: 0 },
  layout: { rowHeight: 112, textGap: 16, connLen: 56, connOpacity: 0.55, node: 8 },
  hover: { lift: 12, scale: 1.04, glass: 0.5, border: 0.4, illum: 1, segWidth: 1 },
  entrance: { duration: 0.9, stagger: 0.16, distance: 28, start: 72 },
  perf: { dprCap: 1.75, dprCapMobile: 1.25, adaptive: true },
};
