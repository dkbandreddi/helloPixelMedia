// Clients Logo Loop: one mutable config read by ClientsSection (props + CSS variables). Speeds are px per second.
// `small` overrides apply at 700px and below.
export const clientsConfig = {
  animation: { speedA: 40, speedB: 35, dirA: 'left', dirB: 'right', pauseOnHover: true, hoverMs: 200 },
  layout: { tileW: 168, tileH: 100, gap: 24, rowGap: 20, pad: 12, sectionPad: 64, headSpacing: 40 },
  look: { bg: '#F5F2FA', bgOpacity: 0.96, border: '#C4B5FD', borderWidth: 1, borderOpacity: 0.55, radius: 14,
          rim: '#EDE5FF', glow: '#C4B5FD', haze: '#8B5CF6', hazeIntensity: 0.45, hazeSpread: 20, hoverScale: 1.08, hoverGlow: 1, fadeWidth: 0.1 },
  entrance: { duration: 0.9, start: 72 },
  small: { tileW: 124, tileH: 76, gap: 16, rowGap: 14, pad: 8, sectionPad: 20, headSpacing: 28 },
};
