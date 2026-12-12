// Earth-atmosphere falloff as stacked static box-shadows (inner rim, glow, outer haze). Shared by the Clients tiles and the Reviews cards.
// l needs rim / glow / haze colours and hazeSpread; a = intensity, grow = spread multiplier (hover). No blur pass, no canvas.
export const mix = (c, a) => `color-mix(in srgb, ${c} ${Math.round(Math.min(1, Math.max(0, a)) * 100)}%, transparent)`;
export const haze = (l, a, grow = 1) => { const s = l.hazeSpread * grow; return [
  `inset 0 0 ${(s * 0.3).toFixed(1)}px ${mix(l.rim, a * 0.8)}`, `0 0 ${(s * 0.45).toFixed(1)}px ${mix(l.glow, a * 0.6)}`, `0 0 ${(s * 1.3).toFixed(1)}px ${(s * 0.1).toFixed(1)}px ${mix(l.haze, a * 0.45)}`].join(','); };
