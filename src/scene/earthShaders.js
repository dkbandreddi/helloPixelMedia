// Earth + atmosphere shaders. The Earth shades itself (day/night, specular water, bump, clouds, city lights, rim), so
// it needs no scene lights, no environment map and no extra passes.
export const earthVertex = /* glsl */`
varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vE; varying vec3 vNo;
void main(){
  vUv = uv;
  vN = normalize(normalMatrix * normal);
  vec3 e = normalize(cross(vec3(0.0,1.0,0.0), normal) + vec3(1e-5,0.0,0.0));
  vE = normalize(normalMatrix * e);              // east tangent (view space)
  vNo = normalize(normalMatrix * cross(normal, e)); // north tangent
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vV = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

export const earthFragment = /* glsl */`
uniform sampler2D uDay, uLights, uRelief, uClouds;
uniform vec3 uSun, uGlow;
uniform float uBright, uCity, uBump, uCloud, uCloudShift, uRim, uAlpha;
varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vE; varying vec3 vNo;
void main(){
  vec3 N0 = normalize(vN);
  vec3 V = normalize(-vV);
  vec3 L = normalize(uSun);

  // bump: height gradient from the relief map (R), taken along the east/north tangents (smooth, no derivative noise)
  float d = 1.0 / 1024.0;
  float gx = texture2D(uRelief, vUv + vec2(d, 0.0)).r - texture2D(uRelief, vUv - vec2(d, 0.0)).r;
  float gy = texture2D(uRelief, vUv + vec2(0.0, d)).r - texture2D(uRelief, vUv - vec2(0.0, d)).r;
  vec3 N = normalize(N0 - uBump * 0.6 * (gx * normalize(vE) + gy * normalize(vNo)));

  float water = texture2D(uRelief, vUv).g;
  vec3 day = texture2D(uDay, vUv).rgb;
  float lum = dot(day, vec3(.299,.587,.114));
  day = mix(vec3(lum), day, .86);                          // restrained saturation
  day *= mix(vec3(1.0), vec3(.78,.86,1.05), water * .6);   // deeper midnight-blue oceans

  float cl = texture2D(uClouds, vUv + vec2(uCloudShift, 0.0)).r * uCloud;
  float ndl = dot(N, L);
  float lit = smoothstep(-0.06, 0.34, ndl);
  float diff = max(ndl, 0.0);

  vec3 surf = mix(day, vec3(.9,.88,1.0), clamp(cl, 0.0, .85));
  vec3 col = surf * (0.05 + 1.05 * diff) * uBright * lit;
  // twilight band tinted violet, thin
  float tw = exp(-pow(dot(N0, L) / 0.16, 2.0));
  col += vec3(.34,.16,.62) * tw * .22 * mix(.4, 1.0, lit);
  // night side: faint moonlit deep blue + warm city lights
  float night = 1.0 - smoothstep(-0.16, 0.12, ndl);
  col += day * vec3(.05,.07,.16) * night * .55;
  float cityMask = texture2D(uLights, vUv).r;
  col += vec3(1.0,.72,.40) * cityMask * uCity * night * (1.0 - cl * .75) * 1.15;
  // water glint
  vec3 Hh = normalize(L + V);
  col += vec3(.78,.7,1.0) * pow(max(dot(N, Hh), 0.0), 70.0) * water * .55 * lit;
  // lavender atmosphere rim, stronger on the lit side
  float fr = pow(1.0 - max(dot(N0, V), 0.0), 3.0);
  col += uGlow * fr * uRim * (0.22 + 0.78 * smoothstep(-0.3, 0.55, dot(N0, L)));

  gl_FragColor = vec4(col, uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const atmoVertex = /* glsl */`
varying vec3 vN; varying vec3 vV;
void main(){
  vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vV = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

// BackSide shell: only the ring between the Earth's edge and the shell's edge is visible (depth-tested against the Earth)
export const atmoFragment = /* glsl */`
uniform vec3 uColor, uSun; uniform float uI, uF0, uAlpha;
varying vec3 vN; varying vec3 vV;
void main(){
  vec3 n = normalize(vN);
  float f = abs(dot(n, normalize(-vV)));
  float g = pow(clamp(f / uF0, 0.0, 1.0), 2.4);
  float lit = 0.3 + 0.7 * smoothstep(-0.35, 0.55, dot(n, normalize(uSun)));
  gl_FragColor = vec4(uColor, g * lit * uI * uAlpha * 0.9);
  #include <colorspace_fragment>
}`;
