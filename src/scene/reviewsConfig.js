// Reviews: one mutable config read by ReviewsSection (props + CSS variables), ReviewsGallery. Speed is px per second.
// Laser Flow and Pixel Card colours/geometry come from servicesConfig.js (shared); only strengths are scaled here. `small` applies at 700px and below.
export const reviewsConfig = {
  anim: { speed: 32, direction: 'left', pauseOnHover: true, resumeDelay: 600, lift: 28, scale: 1.03, inMs: 180, outMs: 160 },
  card: { w: 340, h: 260, gap: 24, radius: 18, bgOpacity: 0.72, border: '#C4B5FD', borderOpacity: 0.45, rim: '#EDE5FF', glow: '#C4B5FD', haze: '#8B5CF6', hazeIntensity: 0.4, hazeSpread: 20 },
  gallery: { openMs: 520, closeMs: 380, centerW: 560, centerH: 440, sideW: 250, sideH: 330, laser: 1, pixel: 1 },
  section: { padding: 64, headSpacing: 40, rowSpacing: 28, edgeFade: 0.1 },
  entrance: { duration: 0.9, start: 72 },
  small: { w: 272, h: 240, gap: 16, padding: 20, headSpacing: 28 },
};
