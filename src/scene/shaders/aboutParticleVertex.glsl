// Particles travel from a scattered cloud (aStart) to the logo (aTarget). All motion is computed here.
uniform float uTime, uAssemble, uExit, uArrive, uSize, uPxPerUnit;
uniform float uTurb, uFreq, uSwirl, uStagger, uEdge, uBright, uDepth, uDispersion, uMinPx;
uniform float uHoverOn, uHoverR, uHoverS;
uniform vec2 uPointer;

attribute vec3 aStart;
attribute vec3 aTarget;
attribute vec4 aRand;  // x arrival delay, y size, z seed, w colour pick
attribute vec2 aMisc;  // x edge-ness (0 inside, 1 on the outline), y logo shade

varying vec3 vColor;
varying float vAlpha;

// Smooth vector potential; its curl is a divergence-free flow, so particles swirl instead of piling up.
vec3 pot(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.7 + t) + sin(p.z * 2.3 - t * 0.7),
    sin(p.z * 1.9 + t * 0.8) + sin(p.x * 2.1 + t * 0.6),
    sin(p.x * 1.3 - t * 0.9) + sin(p.y * 2.7 + t * 0.5)
  ) * 0.5;
}
vec3 curl(vec3 p, float t) {
  const float e = 0.12;
  vec3 dx = pot(p + vec3(e, 0., 0.), t) - pot(p - vec3(e, 0., 0.), t);
  vec3 dy = pot(p + vec3(0., e, 0.), t) - pot(p - vec3(0., e, 0.), t);
  vec3 dz = pot(p + vec3(0., 0., e), t) - pot(p - vec3(0., 0., e), t);
  return vec3(dy.z - dz.y, dz.x - dx.z, dx.y - dy.x) / (2.0 * e);
}
vec3 rotateAxis(vec3 v, vec3 k, float a) {
  float c = cos(a), s = sin(a);
  return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
}

void main() {
  vec3 target = aTarget;
  target.z *= uDepth;
  vec3 start = aStart;
  float seed = aRand.z * 40.0;

  // staggered, eased arrival
  float t = clamp((uAssemble - aRand.x * uStagger) / (1.0 - uStagger), 0.0, 1.0);
  // ease-out: most of the travel happens early so the wordmark reads by mid-scroll, then it settles slowly
  float tp = 1.0 - pow(1.0 - t, 2.6);
  float e = mix(tp, tp * tp * (3.0 - 2.0 * tp), 0.35);
  float flight = 4.0 * e * (1.0 - e);

  // the cloud drifts on its own before and during assembly
  start += curl(start * 0.7 + seed, uTime * 0.15) * 0.06 * uDispersion;

  // spiral inward around a mostly screen-facing axis, so paths curve instead of running straight
  vec3 off = start - target;
  float ang = uSwirl * (1.0 - e) * (1.0 - e) * (0.4 + aRand.z) * 3.2;
  vec3 pos = target + rotateAxis(off, normalize(vec3(0.15, 0.35, 1.0)), ang) * (1.0 - e);

  // turbulence peaks mid-flight and fades as the particle lands
  vec3 c1 = curl(pos * uFreq + seed, uTime * 0.35);
  pos += c1 * uTurb * (flight + (1.0 - e) * 0.4);

  // residual life: edge particles stay loose, the body only breathes
  vec3 c2 = curl(target * 3.0 + seed, uTime * 0.6);
  pos += c2 * e * (0.0012 + uEdge * aMisc.x * 0.012);

  // cursor repulsion (logo space): nearby particles lean away and ease back as the cursor leaves
  vec2 dp = pos.xy - uPointer;
  float f = smoothstep(uHoverR, 0.0, length(dp));
  pos.xy += normalize(dp + 1e-5) * f * f * uHoverS * uHoverOn * e;
  pos.z += f * f * uHoverS * 0.6 * uHoverOn * e * (aRand.w - 0.5);

  // exit: a restrained share of particles drift off along the flow, leftwards
  float leave = step(0.3, aRand.z);
  float ex = smoothstep(0.0, 1.0, uExit * 1.5 - aRand.x * 0.5) * leave;
  vec3 drift = normalize(vec3(-1.0, (aRand.w - 0.5) * 0.8, (aRand.x - 0.5) * 0.6)) * (0.35 + aRand.y * 0.3);
  pos += (drift + curl(pos * 1.2 + seed, uTime * 0.3) * 0.25) * ex * uDispersion;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float depthShade = clamp(0.75 + pos.z * 1.6, 0.35, 1.25);
  gl_PointSize = max(uMinPx, uSize * aRand.y * uPxPerUnit / -mv.z * (0.85 + 0.3 * depthShade));

  // palette: deep purple -> violet -> lavender, with a few near-white sparks
  vec3 deep = vec3(0.35, 0.18, 0.63);
  vec3 violet = vec3(0.545, 0.36, 0.965);
  vec3 lav = vec3(0.77, 0.71, 0.99);
  float k = clamp(aRand.w * 0.55 + aMisc.y * 0.5 + (pos.z * 1.2), 0.0, 1.0);
  vec3 col = k < 0.5 ? mix(deep, violet, k * 2.0) : mix(violet, lav, (k - 0.5) * 2.0);
  col = mix(col, vec3(0.96, 0.95, 1.0), step(0.965, aRand.y * 0.5 + aRand.w * 0.5) * 0.8);
  float twinkle = 0.78 + 0.22 * sin(uTime * (1.2 + aRand.z * 3.0) + seed);
  // scattered particles are dimmer than the assembled sculpture
  float lit = mix(0.55, 1.0, e) * twinkle * depthShade * uBright;
  vColor = col * lit;
  vAlpha = uArrive * (1.0 - ex * 0.85) * mix(0.55, 1.0, e);
}
