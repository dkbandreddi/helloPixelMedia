// Services Card Swap defaults. Times in ms / s; sizes in px (the stack scales down to fit its column).
export const servicesConfig = {
  // delay = time between automatic swaps (ms); duration = swap transition (s; the spring settles in about duration + 40ms). Keep delay well above duration.
  autoplay: true, delay: 2000, duration: 0.4, bounce: 0.35,
  width: 315, height: 405, cardDistance: 46, verticalDistance: 44, exitY: 64, exitX: 0, stackY: 0, depth: 36, skew: 6, visibleCards: 6, radius: 22,
  zoom: 1.05,
  // Lavender card rim (CSS only): opacity at rest / on the front card / hovered, hover glow strength, width in px.
  border: 0.3, borderFront: 0.5, borderHover: 0.85, borderGlow: 0.35, borderWidth: 1, borderColor: '#C4B5FD',
  // phone layout: smaller cards and a tighter fan, so text stays readable after the fit-to-width scale
  small: { width: 260, height: 347, cardDistance: 26, verticalDistance: 34, exitY: 40, depth: 40 },
  // Visible stack depth caps by viewport (the visibleCards setting is the upper bound): >=1200px, >=900px, >=700px, phones.
  visibleCaps: { xl: 6, lg: 5, md: 4, sm: 3 },
  // Effect cost: render scale of the laser canvas, frames to wait before the laser starts.
  perf: { laserDpr: 0.75, effectFrames: 1 },
  // Expanded gallery: previous/next services as React Bits Pixel Cards beside the centre card (sizes are % of the centre card).
  gallery: { widthPct: 33, heightPct: 78, gap: 24, colors: ['#8B5CF6', '#A78BFA', '#C4B5FD', '#F5F2FA'], pixelGap: 8, pixelSize: 2.4, speed: 35, hoverScale: 1.03 },
  // Four-sided laser frame that continues the beam around the centre card (SVG, no extra WebGL context).
  perimeter: { enabled: true, thickness: 1.8, glow: 1, pulse: 0.6 },
  // Pixel Card laid over the expanded centre card (hover only, pointer-transparent). Lower density and a 1x canvas keep it cheap.
  centerPixel: { enabled: true, colors: ['#8B5CF6', '#A78BFA', '#C4B5FD', '#F5F2FA'], pixelGap: 12, pixelSize: 2, opacity: 0.55, speed: 30, glow: 0.18, spotlight: 0.3, maxDpr: 1 },
  // Hover lift (lightweight GSAP transform on the card's child wrapper, never WebGL). Times in s, lift in px.
  hover: { enabled: true, lift: 32, scale: 1.02, inDuration: 0.18, outDuration: 0.16 },
  // Click-to-expand modal preview. transition = internal slide/fade between services; resumeDelay = autoplay restart after close (ms).
  expand: { enabled: true, widthVw: 48, maxWidth: 780, duration: 0.32, returnDuration: 0.28, clickDuration: 0.06, clickScale: 0.98, sideDuration: 0.25, sideDistance: 28, sideDelay: 0.15, backdropDuration: 0.25, transition: 0.25, straighten: 1, depthMove: 0, shadow: 0.6, dim: 0.55, resumeDelay: 600 },
  // Laser Flow (official React Bits props: color, intensity, beamWidth, flare, spread, speed, beamPosition). beamHeight/offsetX/offsetY position the canvas.
  laser: { enabled: true, color: '#8B5CF6', intensity: 1.1, beamWidth: 1.2, beamHeight: 260, speed: 1.75, descentMs: 450, topMs: 200, verticalMs: 350, bottomMs: 250, seqSpeed: 1, afterSpeed: 1, spread: 1.2, flare: 1.2, spill: 0.8, beamPosition: 0.5, offsetY: 0, activationDelay: 0, fade: 0.2 },
  // Per-image framing inside the 1.4:1 media area: x/y = object-position %, zoom = base scale (1 = cover fit).
  images: {
    'seo': { x: 50, y: 38, zoom: 1 },
    'google-ads': { x: 50, y: 50, zoom: 1 },
    'web-development': { x: 50, y: 45, zoom: 1 },
    'app-development': { x: 50, y: 50, zoom: 1 },
    'meta-ads': { x: 50, y: 50, zoom: 1 },
    'social-media-marketing': { x: 52, y: 50, zoom: 1 },
    'google-business-profile': { x: 48, y: 50, zoom: 1 },
    'videography': { x: 50, y: 75, zoom: 1 },
    'tv-commercials': { x: 40, y: 50, zoom: 1 },
  },
};
