// Hero V2 "Digital World": the single source of truth for every tunable value (also what "Copy Configuration" exports).
export const EARTH_DEFAULTS = {
  earth: { size: 1, rotationPeriod: 75, direction: 1, tilt: 20, brightness: 1.45, city: 1.2, bump: 0.6, clouds: 0.3, floatAmp: 0.035, floatSpeed: 0.5, startLon: 78 },
  atmosphere: { color: '#a98bff', intensity: 1, thickness: 0.1, rim: 0.85 },
  logos: { size: 0.36, opacity: 1, tint: '#2a1850', transparency: 0.62, edge: 0.7, hoverScale: 0.14, hoverBrightness: 0.35 },
  orbits: {
    radius: 1, speed: 1, inclination: 1, eccentricity: 0.04, spacing: 1, lines: true, lineOpacity: 0.26,
    planes: [
      { radius: 1.52, tilt: 20, node: 14, period: 28, phase: 0.3 },
      { radius: 1.78, tilt: -30, node: -32, period: 34, phase: 0.62 },
      { radius: 1.64, tilt: 58, node: 70, period: 31, phase: 3.7 },
    ],
  },
  camera: { fov: 30, zoom: 1, elevation: 8, posX: 0, posY: 0, parallax: 4, smoothing: 3.2 },
  entrance: { earth: 0.85, scale: 0.94, logoStagger: 0.05, atmosphere: 0.7, orbitLines: 0.6 },
  performance: { dprCap: 1.75, quality: 1, segments: 64, adaptive: true },
};

// which platform sits on which orbital plane (interleaved so neighbours differ)
export const LOGO_PLANES = [
  ['instagram', 'youtube', 'linkedin'],
  ['facebook', 'google', 'x'],
  ['tiktok', 'pinterest'],
];

export const cloneConfig = () => JSON.parse(JSON.stringify(EARTH_DEFAULTS));
