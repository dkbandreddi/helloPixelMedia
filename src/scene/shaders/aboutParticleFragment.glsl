varying vec3 vColor;
varying float vAlpha;
uniform float uSharp;

// Crisp disc: sharpness 1 = hard edge with a 1px-ish anti-aliased rim, 0 = soft glow. Premultiplied, no additive stacking.
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float soft = mix(0.9, 0.12, uSharp);
  float a = 1.0 - smoothstep(1.0 - soft, 1.0, d);
  float shade = 0.9 + 0.2 * (1.0 - d);
  float al = a * vAlpha;
  gl_FragColor = vec4(vColor * shade * al, al);
}
