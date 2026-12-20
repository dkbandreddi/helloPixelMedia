// Social Media Marketing hero, Stage 1D.2 PROTOTYPE, "THE OBSIDIAN GALLERY": an enclosed media corridor behind a physical gateway, in Three.js.
// The default hero of /services/social-media-marketing (Stage 1G). The earlier CSS3D hero was retired in Stage 3A.2 (archived outside the repository).
//
// One scene, one perspective camera, one WebGLRenderer (DPR 1 unless ?dpr=), no post-processing, no lights, no shadows, no real-time reflection pass.
// Render on demand: request() draws one frame per state change (entrance tween, scroll tween, resize); there is no standing loop.
//
//   Screens   : ONE merged mesh (walls + ceiling) sharing one atlas. A column/row mosaic of unequal tiles; every tile takes a photo whose aspect matches it
//               (object-fit:cover crop, no stretching, hero photos on the big tiles). Seam, bezel and per-tile gain are computed in the fragment shader.
//   Floor     : polished-stone approximation. The same screen mesh is mirrored under a transparent floor and sampled from a blurred, darker atlas; the floor
//               shader mixes it with a restrained Fresnel term, stone mottling (a roughness stand-in) and distance falloff. Exact for a flat mirror; no ray tracing.
//   Light     : baked. Champagne recessed lines (gateway, wall skirting, ceiling lamps, far antechamber) are tiny merged meshes; spill and haze are shader terms.
//   Camera    : ONE authority. pose() = entrance depth (tween A) + scroll travel (tween B). Neither tween touches the camera; only draw() does.
//   Entrance  : held at its exterior start state until `whenRevealed` fires (the branded opening has left), then plays ~4 s. See start().
//   Stage 1E  : the far-end gateway is a real opening into THE CREATIVE UNIVERSE: a wide, tall hall (obsidian floor, champagne cove lines) with six dimensional
//               media displays on an arc around a central viewing point. Scroll progress p drives ONE pure function set (choreo(), camera distance profile):
//               everything is reversible. Reserved for Stage 1F: scene.groups.focal at the centre of the hall (coordinates in scene.layout).
import * as THREE from 'three';
import { createInstagramPhone } from './createInstagramPhone.js';
import { createDecor } from './createPavilionDecor.js';
import { createLivingGallery } from './createLivingGallery.js';
import { WORDS } from '../data/living-gallery.js';
import MANIFEST from '../data/video-atlas.manifest.json';
import { gsap } from 'gsap';

export const DIMS = { W: 6.2, H: 4.6, EYE: 1.7 };
const FOG = 0x0a0618, ANTE = 18;
export const HALL = { HW: 30, HH: 16, VIEW: 12, FOCAL: 34, BACK: 64 }; // hall half-width/height, viewing point inside the gateway, arc radius, focal ring distance, depth
const CHAMP = new THREE.Color(0xe2c58a);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Scroll choreography, all pure functions of p (0..1): reverse scrolling is exact by construction.
export const choreo = (p) => ({ hall: 0.3 + 0.7 * sm(0.24, 0.55, p), u: sm(0.46, 0.8, p), edge: sm(0.52, 0.72, p), lab: sm(0.575, 0.595, p) * (1 - sm(0.755, 0.775, p)), sweepT: sm(0.585, 0.755, p),
  cap1: sm(0.13, 0.2, p) * (1 - sm(0.43, 0.5, p)), cap2: sm(0.48, 0.52, p) * (1 - sm(0.545, 0.575, p)), copy: 1 - sm(0.02, 0.16, p),
  ring: sm(0.6, 0.78, p), rise: sm(0.79, 0.87, p), conv: sm(0.84, 0.95, p), sweep: sm(0.94, 0.99, p), fin: sm(0.93, 0.975, p), mot: 1 - sm(0.66, 0.8, p) });
const LOAD_P = 0.12;   // scroll progress at which the Instagram phone stills start loading (the nine cards need them from p of about 0.33)
// camera speed profile along p: constant corridor, easing to a slower gateway crossing, a long deceleration into the viewing position, then a short gentle approach to the phone
const speed = (p) => (p < 0.26 ? 1 : p < 0.42 ? 1 - 0.58 * sm(0.26, 0.42, p) : p < 0.48 ? 0.42 : 0.42 * (1 - sm(0.48, 0.66, p))) + 0.045 * sm(0.6, 0.72, p) * (1 - sm(0.88, 0.97, p));
const CUM = (() => { const n = 800, a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + speed((i - 0.5) / n)); return a.map((v) => v / a[n]); })();
export const travel01 = (p) => { const x = Math.min(1, Math.max(0, p)) * 800, i = Math.min(799, x | 0); return CUM[i] + (CUM[i + 1] - CUM[i]) * (x - i); };

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pickW = (rows, r) => { let t = r() * rows.reduce((s, a) => s + a[0], 0); for (const a of rows) { if ((t -= a[0]) <= 0) return a; } return rows[0]; };

// Mosaic: columns along the corridor, each split into stacked tiles. Column widths are multiples of the row unit so tile aspects land near real photo aspects
// (landscape 1.5, portrait 0.75, square, reel 0.56). The 2-row and 4-row splits are the hero tiles; the 1-row ones are the supporting clusters.
const WALL = [[0.34, 1.15, [[1, 1, 1, 1], [2, 2], [2, 1, 1], [1, 1, 2]]], [0.34, 1.7, [[1, 1, 1, 1], [2, 2], [1, 2, 1], [2, 1, 1]]], [0.22, 2.3, [[2, 2], [1, 1, 1, 1], [4]]], [0.10, 3.45, [[2, 2], [4]]]];
const CEIL = [[0.4, 1.4, [[1, 1, 1], [2, 1], [1, 2]]], [0.4, 1.9, [[1, 1, 1], [2, 1], [1, 2]]], [0.2, 2.85, [[3], [2, 1]]]];
function layout(len, units, table, r) { // -> [{z0, z1, u0, u1}]: z in 0..len along the corridor, u in 0..1 across
  const out = []; let z = 0;
  while (z < len) {
    const row = pickW(table, r), w = Math.min(len - z, row[1]), sp = row[2][(r() * row[2].length) | 0]; let u = 0;
    for (const n of sp) { out.push({ z0: z, z1: z + w, u0: u / units, u1: (u + n) / units }); u += n; }
    z += w;
  }
  return out;
}

const NOISE = `float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
const CH = 'vec3(.76,.56,.25)'; // champagne, linear

export function createSocialTunnelScene(canvasHost, { atlasUrl, blurUrl, metaUrl, length = 100, profile, living: livingOn = true, mips = true, atlasCount = MANIFEST.atlases.length, dpr = 1, whenRevealed, onLabels, onReady, onFail }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) { onFail?.(e); return null; }
  const { W, H, EYE } = DIMS, canvas = renderer.domElement;
  renderer.setPixelRatio(dpr); renderer.setClearColor(FOG, 1);
  canvas.className = 'smh3-canvas'; canvas.setAttribute('aria-hidden', 'true'); canvasHost.prepend(canvas);

  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(FOG, 20, 90);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300); let baseFov = 40;
  const disposables = []; const own = (o) => { disposables.push(o); return o; };
  const living = livingOn ? createLivingGallery({ atlases: MANIFEST.atlases.slice(0, atlasCount), words: WORDS, own, mipmaps: mips }) : null;
  const LU = { uV0: living ? living.uV[0] : { value: null }, uV1: living ? living.uV[1] : { value: null }, uWords: { value: living ? living.wordTex : null }, uVA: { value: new THREE.Vector4() }, uTime: { value: 0 }, uMot: { value: 0 } };
  const fogCol = new THREE.Color(FOG), LEN = length - ANTE; // LEN: the screened part; the last ANTE units are the dark antechamber
  let disposed = false, loaded = 0, meta = null;

  // ---------- textures + atlas metadata (three loads; the scene is built when all have arrived)
  const loader = new THREE.TextureLoader(), aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = (url, an) => { const t = own(loader.load(url, () => { if (++loaded === 3 && !disposed) build(); }, undefined, (e) => !disposed && onFail?.(e))); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  const atlas = tex(atlasUrl, aniso), blur = tex(blurUrl, 2);
  fetch(metaUrl).then((r) => r.json()).then((j) => { meta = j; if (++loaded === 3 && !disposed) build(); }).catch((e) => !disposed && onFail?.(e));

  const fogU = { uFog: { value: fogCol }, uFogR: { value: new THREE.Vector2(14, 95) } }, fogH = { uFog: { value: fogCol }, uFogR: { value: new THREE.Vector2(34, 170) } }; // the hall keeps a longer haze so it is glimpsed from the corridor
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const box = (x0, x1, y0, y1, z0, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
  const merge = (list) => { const ps = []; list.forEach((g) => { const n = g.toNonIndexed(), p = n.getAttribute('position'); for (let i = 0; i < p.count; i++) ps.push(p.getX(i), p.getY(i), p.getZ(i)); g.dispose(); n.dispose(); }); const out = own(new THREE.BufferGeometry()); out.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); return out; };
  const gCorr = new THREE.Group(), gHall = new THREE.Group(), gFocal = new THREE.Group(); gFocal.position.set(0, 0, -(length + HALL.VIEW) - HALL.FOCAL); scene.add(gCorr, gHall, gFocal); let phone = null;   // corridor / exhibition / reserved for Stage 1F
  const withMirror = (geo, mat, parent = gCorr) => { const a = new THREE.Mesh(geo, mat), b = new THREE.Mesh(geo, mat); b.scale.y = -1; parent.add(a, b); return a; };
  const WPOS = 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
  const DIST = 'float d=distance(vW,cameraPosition);';

  const ent = { z: 14, lit: 0, glow: 0 }, sc = { p: 0 }, REST = -3, D = length + HALL.VIEW - 3 + 2.0, ZV = -(length + HALL.VIEW); // D: camera distance REST -> central viewing point ZV
  const stats = { ticks: 0, vidMax: 0, vidPlaying: 0, vidLoaded: 0, updMs: 0, renderMs: 0, pGate: 0, frames: 0, draws: 0, tris: 0, geometries: 0, textures: 0, atlasItems: 0, tiles: 0 };
  const U = { screens: [], floor: null, facade: null, champ: [], panelMats: [], hall: null, edge: null, hallChamp: [], panels: [], ring: null }; // things whose uniforms change per frame
  let lastScroll = 0, mAct = false, tm = 0, paused = false, tmr = 0, lastT = 0, lastD = performance.now();
  let W_ = 1, H_ = 1, visible = true, raf = 0, dirty = true, ready = false, released = !whenRevealed, started = false, playAt = 0;

  function build() {
    if (disposed) return;
    // ===== screens (walls + ceiling): one geometry
    const r = rng(11), mk = () => ({ P: [], UV: [], T: [], S: [], G: [], K: [], VI: [], VU: [], MO: [], WD: [], idx: [] }), rt = rng(77), tc = { video: 0, word: 0, still: 0 }, ta = { video: 0, word: 0, still: 0 }, useC = {}, recentC = [], VC = living ? MANIFEST.clips.filter((c) => c.atlas < atlasCount) : [], main = mk(), items = meta.items.map((m, i) => ({ ...m, i, asp: m.w / m.h })), use = items.map(() => 0); let recent = [];
    stats.atlasItems = items.length;
    function addTile(a, b, c, d, wU, hU, sk = main, pool = null, gainFn = null, tr = null) { // corners a,b,c,d in order; wU along a->b, hU along a->d (world units)
      const asp = wU / hU, area = wU * hU, big = area > 2.6, small = area < 1.0;
      let best = null, bs = 1e9;
      for (const it of items) {
        if (recent.includes(it.i)) continue;
        const s = (pool && !pool.includes(it.cat) ? 4 : 0) + Math.abs(Math.log(it.asp / asp)) * 3.2 + use[it.i] * 0.8 + (big ? (it.cls === 'H' ? 0 : 1.5) : small ? (it.cls === 'H' ? 1.3 : it.cls === 'S' ? -0.2 : 0) : (it.cls === 'H' ? 0.5 : 0)) + r() * 0.3;
        if (s < bs) { bs = s; best = it; }
      }
      use[best.i]++; recent.push(best.i); if (recent.length > 18) recent.shift();
      const cw = best.asp > asp ? asp / best.asp : 1, ch = best.asp > asp ? 1 : best.asp / asp, iw = best.w - 3, ih = best.h - 3; // object-fit: cover
      const ox = iw * (1 - cw) * (0.5 + (r() - 0.5) * 0.5), oy = ih * (1 - ch) * (0.5 + (r() - 0.5) * 0.5);                    // object-position: centred, nudged
      const u0 = (best.x + 1.5 + ox) / meta.w, u1 = (best.x + 1.5 + ox + iw * cw) / meta.w, v1 = 1 - (best.y + 1.5 + oy) / meta.h, v0 = 1 - (best.y + 1.5 + oy + ih * ch) / meta.h;
      // treatment: video (an atlas region), kinetic word, or still. Walls and ceiling target ~80% video / 10% words / 10% stills by area; panels use the explicit table PT.
      let treat = tr; const grp = typeof tr === 'string' ? tr : tr && tr.vid ? tr.vid : null;
      if (typeof tr === 'string') { const q = rt(), wordOK = tr !== 'ceiling' && area > 1.4 && asp > 1.0 && asp < 2.4; treat = q < 0.10 && wordOK ? { word: (rt() * WORDS.length) | 0 } : q < 0.20 ? null : { vid: tr }; }
      if (!VC.length) treat = treat && treat.word != null ? treat : null;
      let vid = -1, wd = -1, mo = [0, 0, 0], vuv = [[0, 0], [0, 0], [0, 0], [0, 0]], kind = 'still';
      if (treat && treat.vid) {
        const cands = VC.filter((c) => c.screens.includes(grp)); let bc = null, bsc = 1e9;
        for (const c of cands) { const sc2 = Math.abs(Math.log(c.aspect / asp)) * 2.4 + (useC[c.id] || 0) * 0.04 + (recentC.includes(c.id.replace(/-p$/, '')) ? 9 : 0) + rt() * 0.5; if (sc2 < bsc) { bsc = sc2; bc = c; } }
        if (bc) {
          useC[bc.id] = (useC[bc.id] || 0) + 1; recentC.push(bc.id.replace(/-p$/, '')); if (recentC.length > 7) recentC.shift();
          const at = MANIFEST.atlases[bc.atlas], [rx, ry, rw, rh] = bc.rect, ins = 4, ra = (rw - 2 * ins) / (rh - 2 * ins); let pw, ph; if (ra > asp) { ph = rh - 2 * ins; pw = ph * asp; } else { pw = rw - 2 * ins; ph = pw / asp; }
          const z = bc.keep ? (rt(), 1) : 0.8 + 0.2 * rt(); pw *= z; ph *= z; const fx = Math.min(0.85, Math.max(0.15, bc.crop[0] + (rt() - 0.5) * 0.4)), fy = Math.min(0.85, Math.max(0.15, bc.crop[1] + (rt() - 0.5) * 0.4));
          const px = rx + ins + (rw - 2 * ins - pw) * fx, py = ry + ins + (rh - 2 * ins - ph) * fy; let ua = px / at.width, ub = (px + pw) / at.width; const vt = 1 - py / at.height, vb = 1 - (py + ph) / at.height;
          if (rt() < 0.3 && !bc.keep) [ua, ub] = [ub, ua];   // mirrored copy (never for `keep` clips: readable text/branding)
          vid = bc.atlas; vuv = [[ua, vb], [ub, vb], [ub, vt], [ua, vt]]; kind = 'video';
        }
      }
      if (kind === 'still' && treat && treat.word != null) { wd = treat.word; kind = 'word'; }
      tc[kind]++; ta[kind] += area;
      const gain = gainFn ? gainFn() : (big ? 0.86 : 0.58) + r() * (big ? 0.18 : 0.34), base = sk.P.length / 3;
      [[a, u0, v0, 0, 0], [b, u1, v0, 1, 0], [c, u1, v1, 1, 1], [d, u0, v1, 0, 1]].forEach(([p, u, v, tx, ty], i) => { sk.P.push(p.x, p.y, p.z); sk.UV.push(u, v); sk.T.push(tx, ty); sk.S.push(wU, hU); sk.G.push(gain); sk.K.push(0); sk.VI.push(vid); sk.VU.push(vuv[i][0], vuv[i][1]); sk.MO.push(mo[0], mo[1], mo[2]); sk.WD.push(wd); });
      sk.idx.push(base, base + 1, base + 2, base, base + 2, base + 3); stats.tiles++;
    }
    const strip = 0.5;
    for (const side of [-1, 1]) {
      recent = [];
      for (const t of layout(LEN, 4, WALL, r)) {
        const x = side * W / 2, y0 = t.u0 * H, y1 = t.u1 * H;
        const za = side < 0 ? t.z0 : t.z1, zb = side < 0 ? t.z1 : t.z0; // u must run to the viewer's right on both walls (the right wall is seen from the other side)
        addTile(V(x, y0, -za), V(x, y0, -zb), V(x, y1, -zb), V(x, y1, -za), t.z1 - t.z0, y1 - y0, main, null, null, side < 0 ? 'wall-left' : 'wall-right');
      }
      recent = []; const half = (W - strip) / 2;
      for (const t of layout(LEN, 3, CEIL, r)) {
        const xa = side * (strip / 2 + t.u0 * half), xb = side * (strip / 2 + t.u1 * half);
        addTile(V(xa, H, -t.z0), V(xa, H, -t.z1), V(xb, H, -t.z1), V(xb, H, -t.z0), t.z1 - t.z0, (t.u1 - t.u0) * half, main, null, null, 'ceiling');
      }
    }
    const geoOf = (k) => { const g = own(new THREE.BufferGeometry());
      g.setAttribute('position', new THREE.Float32BufferAttribute(k.P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(k.UV, 2)); g.setAttribute('aTile', new THREE.Float32BufferAttribute(k.T, 2));
      g.setAttribute('aSize', new THREE.Float32BufferAttribute(k.S, 2)); g.setAttribute('aGain', new THREE.Float32BufferAttribute(k.G, 1)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(k.K, 1)); g.setAttribute('aVid', new THREE.Float32BufferAttribute(k.VI, 1)); g.setAttribute('aVuv', new THREE.Float32BufferAttribute(k.VU, 2)); g.setAttribute('aMo', new THREE.Float32BufferAttribute(k.MO, 3)); g.setAttribute('aWord', new THREE.Float32BufferAttribute(k.WD, 1));
      g.setIndex(k.idx); g.computeBoundingSphere(); return g; };
    const sg = geoOf(main);
    const VERT = `varying vec2 vUv; varying vec2 vT; varying vec2 vS; varying float vG; varying float vK; varying vec3 vW; varying float vVid; varying float vWord; varying vec2 vVuv; varying vec3 vMo; attribute vec2 aTile; attribute vec2 aSize; attribute float aGain; attribute float aKind; attribute float aVid; attribute vec2 aVuv; attribute vec3 aMo; attribute float aWord;
      void main(){ vUv=uv; vT=aTile; vS=aSize; vG=aGain; vK=aKind; vVid=aVid; vVuv=aVuv; vMo=aMo; vWord=aWord; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
    const screenFrag = (mirror) => `uniform sampler2D uMap; uniform float uLit; uniform float uEdge; uniform vec3 uFog; uniform vec2 uFogR; uniform sampler2D uV0; uniform sampler2D uV1; uniform sampler2D uWords; uniform vec4 uVA; uniform float uTime; uniform float uMot;
      varying vec2 vUv; varying vec2 vT; varying vec2 vS; varying float vG; varying float vK; varying vec3 vW; varying float vVid; varying float vWord; varying vec2 vVuv; varying vec3 vMo;
      void main(){
        vec2 uv=vUv;
        if(vMo.z>0.){ float ph=uTime*.32+vMo.z*6.283; float zz=.065*(.5+.5*sin(ph))*uMot; uv=vMo.xy+(uv-vMo.xy)*(1.-zz)+vec2(sin(ph*.7)*.025*vVuv.x,cos(ph*.5)*.025*vVuv.y)*uMot; }   // living photograph: slow zoom and pan inside the cell's own crop window
        vec3 c=texture2D(uMap,uv${mirror ? ',2.5' : ''}).rgb*vG;
        if(vVid>-.5){ vec3 vc=vVid<.5?texture2D(uV0,vVuv${mirror ? ',2.5' : ''}).rgb:texture2D(uV1,vVuv${mirror ? ',2.5' : ''}).rgb; float va=vVid<.5?uVA.x:uVA.y;
          c=mix(c,vc*vG*mix(.55,1.,uMot),va); }                                                                  // poster -> video once the first frame is in; dimmed as the phone takes over
        if(vWord>-.5){ float wi=floor(vWord+.5), ph=fract(uTime*.14+wi*.21); float on=mix(1.,smoothstep(.04,.30,ph),uMot), off=mix(0.,smoothstep(.72,.96,ph),uMot);
          float m=clamp((on*1.25-vT.x)*9.,0.,1.)*(1.-clamp((off*1.25-vT.x)*9.,0.,1.));                         // directional wipe in, hold, wipe out
          float asp=vS.x/vS.y, tx=(vT.x-.5)/.82+.5, ty=(vT.y-.5)/(.205*asp)+.5, tm=0.;
          if(tx>0.&&tx<1.&&ty>0.&&ty<1.) tm=texture2D(uWords,vec2(tx,1.-(wi+1.-ty)/${WORDS.length}.)).a;
          vec3 bg=c*.2+vec3(.045,.028,.1)*(1.-.5*vT.y); float ln=step(abs(ty-.2),.012)*step(.09,tx)*step(tx,.91)*m;
          c=mix(bg,vec3(.93,.88,.76)*.85,tm*m)+${CH}*ln*.5; }
        float e=min(min(vT.x*vS.x,(1.-vT.x)*vS.x),min(vT.y*vS.y,(1.-vT.y)*vS.y));
        c*=mix(.025,1.,smoothstep(.005,.017,e));                                  // narrow black seam
        c+=vec3(.5,.47,.42)*.045*(1.-smoothstep(.017,.036,e))*step(.017,e);       // dark-titanium bevel catching light
        c*=.93+.07*(1.-length(vT-.5)*.9);
        float h=abs(vW.y);
        c*=mix(.6,1.,smoothstep(.0,2.2,h));                                          // pools of darkness toward the floor line: the screens separate from the stone
        ${mirror ? `c*=.46*mix(1.,.22,clamp(h/${H.toFixed(2)},0.,1.)); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.6);` : ''}
        if(vK>.5){ c=vK>1.5?${CH}*uEdge*1.3:vec3(.004,.004,.007); ${mirror ? 'c*=.5;' : ''} }                        // display body (dark titanium) and its champagne edge line
        ${DIST} c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)*.94);
        gl_FragColor=vec4(c*uLit,1.);
        #include <colorspace_fragment>
      }`;
    const mkScreen = (map, mirror, fog = fogU) => own(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: screenFrag(mirror), side: THREE.DoubleSide, uniforms: { uMap: { value: map }, uLit: { value: 0 }, uEdge: { value: 0 }, ...fog, ...LU } }));
    const mScreen = mkScreen(atlas, false), mMirror = mkScreen(blur, true); U.screens = [mScreen, mMirror];
    const sMesh = new THREE.Mesh(sg, mScreen), sMir = new THREE.Mesh(sg, mMirror); sMir.scale.y = -1; gCorr.add(sMesh, sMir);
    U.panelMats = [];

    // ===== floor: polished obsidian stone
    const span = length + HALL.VIEW + 70 + 100, fl = own(new THREE.PlaneGeometry(90, span)); fl.rotateX(-Math.PI / 2); fl.translate(0, 0, 70 - span / 2);
    const mFloor = own(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uLit: { value: 0 }, uGlow: { value: 0 }, uHall: { value: 0 }, uSpill: { value: 0 }, uPool: { value: Array.from({ length: 7 }, () => new THREE.Vector3()) }, ...fogH }, vertexShader: WPOS,
      fragmentShader: `uniform float uLit; uniform float uGlow; uniform float uHall; uniform float uSpill; uniform vec3 uPool[7]; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; ${NOISE}
        void main(){
          vec3 v=normalize(cameraPosition-vW); float f=pow(1.-clamp(v.y,0.,1.),3.);
          float n=vn(vW.xz*.55)*.6+vn(vW.xz*1.9)*.4;                                           // stone mottling: stands in for roughness
          float vein=pow(1.-abs(sin(vW.x*.8+vW.z*.33+n*5.)),28.);
          ${DIST}
          float R=mix(.14,.55,f)*(.55+.9*n)*mix(1.,.45,smoothstep(5.,60.,d))*uLit;               // restrained Fresnel, grainy, falling off with distance
          vec2 a=abs(fract(vW.xz/1.2+.5)-.5)*1.2; float seam=1.-smoothstep(.004,.014,min(a.x,a.y));
          R*=1.-.8*seam;
          vec3 base=vec3(.0022,.0018,.0045)*(.6+.8*n)+vein*vec3(.011,.009,.007)*(.4+uLit)+vein*${CH}*.03*uHall*step(vW.z,-${length}.);   // black marble, champagne-tinted veins inside the pavilion
          float wl=exp(-max(${(W / 2).toFixed(2)}-abs(vW.x),0.)*1.7)*step(vW.z,0.)*step(-${length}.,vW.z)*step(abs(vW.x),${(W / 2).toFixed(2)}); base+=vec3(.009,.0085,.008)*wl*uLit;   // screen light spilling on the floor along the walls
          base+=${CH}*exp(-max(vW.z,0.)/5.)*exp(-abs(vW.x)/4.5)*.05*uGlow*step(0.,vW.z);       // gateway light pooling on the exterior floor
          { float zr=vW.z+${length}.; float sw=.55+.45*uSpill; base+=${CH}*exp(-max(zr,0.)/(3.+7.*uSpill))*exp(-pow(vW.x/(${(W / 2).toFixed(2)}*sw),2.))*.07*uSpill*step(0.,zr)*step(vW.z,0.); }   // exhibition light spilling through the opening doors onto the corridor floor
          base+=${CH}*seam*.01*uLit*step(vW.z,0.);
          for(int i=0;i<7;i++){ vec3 q=uPool[i]; float dx=vW.x-q.x, dz=vW.z-q.y; base+=vec3(.85,.78,.66)*exp(-(dx*dx/6.+dz*dz/9.))*q.z*.016*uHall; }   // light pooled under each display and the focal ring
          { float inh=step(vW.z,-${length}.)*step(${(-(length + HALL.VIEW) - HALL.BACK).toFixed(1)},vW.z); base+=inh*uHall*(${CH}*exp(-pow(vW.x/.05,2.))*.11+${CH}*exp(-pow(vW.x/1.6,2.))*.009); }   // the central axis, inlaid in the floor
          float al=1.-clamp(R,0.,1.); al=mix(al,1.,smoothstep(14.,95.,d)*.9);
          gl_FragColor=vec4(base,clamp(al,0.,1.));
          #include <colorspace_fragment>
        }` }));
    U.floor = mFloor; const floor = new THREE.Mesh(fl, mFloor); floor.renderOrder = 2; scene.add(floor);

    // ===== facade: obsidian with a dark-titanium bevel and recessed champagne light
    const FW = 90, FH = 40, TH = 1.4;
    const fg = merge([box(-FW, -W / 2, -2, FH, 0, TH), box(W / 2, FW, -2, FH, 0, TH), box(-W / 2, W / 2, H, FH, 0, TH)]); // no piece under the opening: its mirror would stand above the floor
    const mFacade = own(new THREE.ShaderMaterial({
      uniforms: { uGlow: { value: 0 }, uRim: { value: 0 }, ...fogU }, vertexShader: WPOS,
      fragmentShader: `uniform float uGlow; uniform float uRim; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; ${NOISE}
        void main(){
          vec2 q=abs(vW.xy-vec2(0.,${(H / 2).toFixed(2)}))-vec2(${(W / 2).toFixed(2)},${(H / 2).toFixed(2)}); float dist=length(max(q,0.));
          vec2 pg=abs(fract(vW.xy/4.6)-.5)*4.6; float pan=1.-smoothstep(.008,.03,min(pg.x,pg.y));      // large slab joints
          float n=vn(vW.xy*.8)*.6+vn(vW.xy*2.6)*.4;
          vec3 c=vec3(.0028,.0024,.0052)*(.55+1.2*n)+pan*vec3(.006,.0055,.009);                          // obsidian mottle
          float fr=step(${(TH - 0.02).toFixed(2)},vW.z);                                                  // front face only: the opening's inner faces stay dark
          float lit=fr*(.55+.45*pan);
          c+=lit*(${CH}*exp(-dist/1.9)*.085+vec3(.2,.12,.42)*exp(-dist/9.)*.028)*uGlow;                  // champagne spill near the opening, amethyst far out
          c+=fr*${CH}*1.5*(1.-smoothstep(.0,.07,dist))*uRim;                                              // recessed champagne light line
          c+=fr*vec3(.05,.052,.06)*(1.-smoothstep(.07,.2,dist))*step(.07,dist);                           // titanium bevel catching the light
          ${DIST} c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)*.9);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` }));
    U.facade = mFacade; withMirror(fg, mFacade);

    // ===== structure: thin dark-titanium reveals (gateway lip + sparse seams), recessed champagne lines, antechamber, far gateway
    const tit = own(new THREE.MeshBasicMaterial({ color: 0x15161d, fog: true }));
    const ring = (z, d, t, inset) => [box(-W / 2 - t + inset, -W / 2 + inset, 0, H, z - d, z), box(W / 2 - inset, W / 2 + t - inset, 0, H, z - d, z), box(-W / 2, W / 2, H - inset, H + t - inset, z - d, z), box(-W / 2, W / 2, -t + inset, inset, z - d, z)];
    const st = [...ring(0.02, 0.5, 0.1, 0.06), ...ring(-length + 0.02, 0.5, 0.1, 0.06)];   // entrance lip and the far gateway's physical threshold
     for (let z = -26; z > -LEN + 6; z -= 26) st.push(...ring(z, 0.1, 0.06, 0.03));
    withMirror(merge(st), tit);
    const ante = new THREE.Mesh(merge([box(-W / 2 - 0.1, -W / 2, 0, H, -length, -LEN), box(W / 2, W / 2 + 0.1, 0, H, -length, -LEN), box(-W / 2, W / 2, H, H + 0.1, -length, -LEN)]), own(new THREE.MeshBasicMaterial({ color: 0x040208, fog: true }))); gCorr.add(ante);   // open at the far end: the gateway
    gCorr.add(new THREE.Mesh(merge([box(-strip / 2, strip / 2, H - 0.02, H, -LEN, 0)]), tit));
    // champagne recessed light (entrance: scales with the gateway glow; the rest with the screens' reveal)
    const frameLines = (z, inW, inH) => { const w = 0.035, x = inW / 2, y1 = (H + inH) / 2; return [box(-x - w, -x, 0, y1, z - 0.03, z), box(x, x + w, 0, y1, z - 0.03, z), box(-x - w, x + w, y1 - w, y1, z - 0.03, z)]; };
    const champ = (geoList, key, f, mirror = true, parent = null) => { const m = own(new THREE.MeshBasicMaterial({ color: 0x000000, fog: true })); const g = merge(geoList); if (!parent) parent = gCorr; if (mirror) withMirror(g, m, parent); else parent.add(new THREE.Mesh(g, m)); U.champ.push([m, key, f]); };
    champ([box(-W / 2 + 0.06, -W / 2 + 0.085, 0.04, H - 0.06, -0.48, -0.44), box(W / 2 - 0.085, W / 2 - 0.06, 0.04, H - 0.06, -0.48, -0.44), box(-W / 2 + 0.06, W / 2 - 0.06, H - 0.085, H - 0.06, -0.48, -0.44)], 'glow', 1);
    champ([box(-W / 2, -W / 2 + 0.025, 0.02, 0.05, -length + 0.5, -0.6), box(W / 2 - 0.025, W / 2, 0.02, 0.05, -length + 0.5, -0.6)], 'lit', 0.42);   // floor guide lines run on through the dark antechamber to the doors
    const lamps = []; for (let z = -4; z > -length + 2; z -= 5) lamps.push(box(-0.05, 0.05, H - 0.012, H + 0.008, z - 0.05, z + 0.05)); champ(lamps, 'lit', 0.8, false);
    // restrained recessed surround: two stepped titanium reveals narrowing toward the doors (no floor piece: the floor stays continuous) and one champagne line on the outer step
    const jamb = (z, d, ins) => [box(-W / 2 + ins - 0.12, -W / 2 + ins, 0, H, z - d, z), box(W / 2 - ins, W / 2 - ins + 0.12, 0, H, z - d, z), box(-W / 2, W / 2, H - ins, H - ins + 0.12, z - d, z)];
    withMirror(merge([...jamb(-length + 0.9, 0.4, 0.26), ...jamb(-length + 0.5, 0.48, 0.13)]), tit);
    champ(frameLines(-length + 0.92, W - 0.52, H - 0.26), 'lit', 0.55);
    // far gateway frame: champagne line around the opening that brightens as the exhibition is revealed
    champ(frameLines(-length + 0.02, W, H), 'hall', 1.1, true, gCorr);

    // ===== THE GRAND OBSIDIAN GATEWAY: two sliding doors (physical slabs, 0.14 thick) sitting in the thickness of the hall's front wall, behind the stepped reveals.
    // Open they slide sideways inside that wall (hidden by the corridor walls from the corridor, by the wall's hall face from the hall). Pure function of the camera depth (see gateAt).
    const DZ0 = -length - 0.19, DZ1 = -length - 0.05, GAP = 0.03, DW = W / 2 + 0.2, SMAX = W / 2 + 0.3;
    const mDoor = own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uSeam: { value: 0 }, uLit: { value: 0 }, ...fogU },
      vertexShader: 'varying vec3 vW; varying vec3 vP; varying vec3 vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vP=position; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform float uSeam; uniform float uLit; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; varying vec3 vP; varying vec3 vN; ${NOISE}
        void main(){
          float fr=step(.5,vN.z); float x=vP.x-${GAP}, y=vP.y;                                             // x: distance from the seam, y: height
          float st=vn(vec2(x*46.,y*.9))*.55+vn(vec2(x*130.,y*.5+3.))*.45;                                   // brushed grain: long vertical streaks
          vec3 c=vec3(.016,.017,.022)*(.65+.7*st);
          float g=smoothstep(0.,${(H * 0.7).toFixed(2)},y)*(1.-.55*smoothstep(${(H * 0.8).toFixed(2)},${H},y));
          float band=exp(-pow((vW.x-cameraPosition.x*.35)/2.4,2.));
          c+=fr*vec3(.05,.052,.06)*g*(.35+.65*band)*uLit;                                                    // restrained brushed-titanium sheen
          c+=(1.-fr)*vec3(.03,.03,.034)*uLit;                                                                // thickness edges
          float sx=smoothstep(.0,.012,x-.30)*(1.-smoothstep(.0,.012,x-.335)), sy=smoothstep(.55,.7,y)*(1.-smoothstep(${(H - 0.7).toFixed(2)},${(H - 0.55).toFixed(2)},y));
          c+=fr*sx*sy*${CH}*1.5*uSeam;                                                                       // inset champagne slit
          c+=fr*${CH}*exp(-max(x,0.)/.08)*uSeam*.5*smoothstep(.1,.5,y)*(1.-smoothstep(${(H - 0.5).toFixed(2)},${H},y));   // the seam edge glows
          ${DIST} c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)*.9);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` }));
    const dgeo = own(box(GAP, GAP + DW, 0, H, DZ0, DZ1)), doors = [];
    for (const sx of [1, -1]) for (const my of [1, -1]) { const m = new THREE.Mesh(dgeo, mDoor); m.scale.set(sx, my, 1); gCorr.add(m); doors.push({ m, sx }); }
    const seamMat = own(new THREE.MeshBasicMaterial({ color: 0x000000 })); U.champ.push([seamMat, 'seam', 1.6]);
    const seamG = own(box(-GAP, GAP, 0.02, H - 0.06, DZ0 - 0.02, DZ0 - 0.005)), seamM = [new THREE.Mesh(seamG, seamMat), new THREE.Mesh(seamG, seamMat)]; seamM[1].scale.y = -1; gCorr.add(...seamM);
    U.door = { mat: mDoor, doors, seamM };

    // ===== THE GRAND CREATIVE PAVILION: a double-height hall (60 x 17 x 64), structural columns and beams, six media installations in a receding horseshoe around a central axis.
    const { HW, HH, VIEW, FOCAL, BACK } = HALL, ZB = ZV - BACK;
    const shell = merge([box(-HW - 0.2, -HW, 0, HH, ZB, -length), box(HW, HW + 0.2, 0, HH, ZB, -length), box(-HW, HW, HH, HH + 0.2, ZB, -length), box(-HW, HW, 0, HH, ZB - 0.2, ZB),
      box(-HW, -W / 2, 0, HH, -length - 0.2, -length), box(W / 2, HW, 0, HH, -length - 0.2, -length), box(-W / 2, W / 2, H, HH, -length - 0.2, -length)]);
    const COLX = HW - 4.5, colZ = Array.from({ length: 6 }, (_, k) => -length - 9 - 13 * k);
    const mHall = own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uHall: { value: 0 }, uCh: { value: 0 }, ...fogH }, vertexShader: WPOS,
      fragmentShader: `uniform float uHall; uniform float uCh; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; ${NOISE}
        void main(){
          float side=step(${HW - 0.05},abs(vW.x)); float ceil=step(${HH - 0.05},vW.y)*(1.-side); float back=step(vW.z,${(ZB + 0.05).toFixed(2)})*(1.-side)*(1.-ceil);
          vec2 uv=side>.5?vW.zy:(ceil>.5?vW.xz:vW.xy); float ay=abs(vW.y);
          float n=vn(uv*.45)*.6+vn(uv*1.7)*.4; vec3 c=vec3(.0040,.0034,.0070)*(.6+1.1*n); float mv=1.-smoothstep(0.,.022,abs(vn(uv*.2+vn(uv*.6)*1.8)-.5)); c+=mv*vec3(.014,.010,.006)*(.35+.65*uHall)*(side+back);                                                    // smoked obsidian
          vec2 g=abs(fract(uv/4.4)-.5)*4.4; c+=(1.-smoothstep(.008,.03,min(g.x,g.y)))*vec3(.0045,.0042,.008);                              // large slab joints
          float pil=1.-smoothstep(.0,.16,abs(fract(vW.z/11.+.0)-.5)*11.-4.3); c+=side*pil*vec3(.004,.004,.006); c+=side*(1.-pil)*vec3(.004,.005,.011)*(.55+.45*sin(vW.y*.45+vW.z*.17));                              // pilaster rhythm on the side walls
          c+=side*${CH}*(exp(-abs(ay-3.4)/.9)*.07+exp(-ay/.55)*.05+exp(-abs(ay-${(HH - 3.2).toFixed(1)})/1.4)*.03)*uHall;                  // champagne coves
          c+=(side+back)*${CH}*.018*smoothstep(${(HH * 0.3).toFixed(1)},${HH.toFixed(1)},ay)*uHall;                                                    // ceiling wash on the upper walls
          vec2 cg=abs(fract(uv/5.5)-.5)*5.5; float cl=1.-smoothstep(.012,.05,min(cg.x,cg.y));
          c+=ceil*(cl*vec3(.006,.006,.009)+${CH}*exp(-(${HW}.-abs(vW.x))/2.4)*.018+vec3(.2,.12,.42)*exp(-abs(vW.x)/11.)*.012+${CH}*exp(-length(vW.xz-vec2(0.,${(ZV - HALL.FOCAL).toFixed(1)}))/11.)*.10*uCh)*uHall;        // coffered ceiling, warm edge, chandelier glow
          c+=back*${CH}*exp(-abs(vW.x)/12.)*exp(-ay/7.)*.05*uHall; c+=(side+back)*${CH}*.035*uCh*smoothstep(${(HH*0.35).toFixed(1)},${HH.toFixed(1)},ay)*exp(-abs(vW.z-(${(ZV - HALL.FOCAL).toFixed(1)}))/22.);                                                                          // soft wash on the back wall
          float mir=step(vW.y,0.); c*=mix(1.,.45*exp(vW.y/8.),mir);                                                                         // reflected architecture: darker, fading with depth (no hard reflected room edge)
          ${DIST} c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)*.94);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` }));
    U.hall = mHall; withMirror(shell, mHall, gHall);
    // structure: plinth + shaft + two fins + capital per column, transverse beams over each column line, two longitudinal beams. Brushed dark titanium, merged: one draw (+ its mirror).
    const tg = [], cl2 = [];
    for (const sx of [-1, 1]) {
      const xc = sx * COLX, xin = xc - sx * 0.85;
      tg.push(box(xc - 0.9, xc + 0.9, HH - 1.4, HH, ZB, -length));
      for (const zc of colZ) {
        tg.push(box(xc - 1.25, xc + 1.25, 0, 0.5, zc - 1.25, zc + 1.25), box(xc - 0.85, xc + 0.85, 0.5, HH - 1.4, zc - 0.85, zc + 0.85), box(xc - 1.1, xc + 1.1, HH - 2.1, HH - 1.4, zc - 1.1, zc + 1.1));
        for (const fz of [-0.45, 0.45]) tg.push(box(Math.min(xin, xin - sx * 0.3), Math.max(xin, xin - sx * 0.3), 0.5, HH - 2.1, zc + fz - 0.07, zc + fz + 0.07));
        cl2.push(box(xin - sx * 0.01 - (sx > 0 ? 0.04 : 0), xin - sx * 0.01 + (sx > 0 ? 0 : 0.04), 0.7, HH - 2.4, zc - 0.03, zc + 0.03));   // recessed champagne slit between the fins
      }
    }
    for (const zc of colZ) { tg.push(box(-HW, HW, HH - 1.4, HH, zc - 0.7, zc + 0.7)); cl2.push(box(-HW + 4, HW - 4, HH - 1.44, HH - 1.4, zc - 0.74, zc - 0.7), box(-HW + 4, HW - 4, HH - 1.44, HH - 1.4, zc + 0.7, zc + 0.74)); }
    for (const x of [-14, -5, 5, 14]) cl2.push(box(x - 0.12, x + 0.12, HH - 0.03, HH, ZB + 2, -length - 2));
    cl2.push(box(-0.12, 0.12, 0.05, HH - 1.6, ZB, ZB + 0.06));
    const mTi = own(new THREE.ShaderMaterial({ uniforms: { uHall: { value: 0 }, ...fogH }, vertexShader: WPOS,
      fragmentShader: `uniform float uHall; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; ${NOISE}
        void main(){ float st=vn(vec2((vW.x+vW.z)*34.,vW.y*.8))*.55+vn(vec2((vW.x+vW.z)*95.,vW.y*.5+3.))*.45;
          vec3 c=vec3(.007,.0075,.011)*(.6+.8*st); c+=vec3(.018,.018,.024)*smoothstep(0.,${HH.toFixed(1)},vW.y)*(.3+.7*st)*uHall; c+=${CH}*.02*smoothstep(${(HH * 0.55).toFixed(1)},${HH.toFixed(1)},vW.y)*uHall;
          float mir=step(vW.y,0.); c*=mix(1.,.45*exp(vW.y/8.),mir);
          ${DIST} c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)*.94); gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` }));
    withMirror(merge(tg), mTi, gHall); U.hallTi = mTi;
    const hl = []; for (const sx of [-1, 1]) { const x0 = sx < 0 ? -HW : HW - 0.06; hl.push(box(x0, x0 + 0.06, 3.3, 3.38, ZB, -length), box(x0, x0 + 0.06, 0.05, 0.1, ZB, -length)); }
    champ([...hl, ...cl2], 'hall', 0.85, true, gHall);
    // ---- Stage 1F.3/1F.4 set pieces: crystal chandelier over the central platform, the platform itself, and (below) one physical stage per capability
    const ZC = ZV - FOCAL, decor = createDecor({ own, merge, box, fogH, NOISE, CH, rng, U });
    U.chand = decor.chandelier(gHall, 0, ZC, HH); U.plat = decor.platform(gHall, 0, ZC, 6.2);
    { const rg = (r0, r1) => { const g = new THREE.RingGeometry(r0, r1, 128); g.rotateX(Math.PI / 2); g.translate(0, HH - 0.04, ZC); return g; }; champ([rg(12.6, 12.75), rg(9.5, 9.58)], 'hall', 1.0, true, gHall); }

    // ---- six installations. Each is ONE mesh made of several slabs (own depth, height, proportions); tiles reuse the photo atlas and the shared video atlas. Coordinates are local:
    // x across the installation, y up from the floor, z toward the viewer. Placement (horseshoe, yawed toward the central axis) is in INST below.
    const POOLS = [['portrait', 'lifestyle', 'fashion', 'production'], ['reels'], ['editorial-design', 'editorial', 'creative'], ['lifestyle', 'food', 'brand', 'hospitality'], ['commercial', 'brand', 'architecture'], ['creative', 'commercial', 'editorial', 'behind-the-scenes']];
    const pushBox = (sk, x0, x1, y0, y1, z0, z1, kind) => { const g = box(x0, x1, y0, y1, z0, z1).toNonIndexed(), q = g.getAttribute('position'), base = sk.P.length / 3; for (let i = 0; i < q.count; i++) { sk.P.push(q.getX(i), q.getY(i), q.getZ(i)); sk.UV.push(0, 0); sk.T.push(0, 0); sk.S.push(1, 1); sk.G.push(1); sk.K.push(kind); sk.VI.push(-1); sk.VU.push(0, 0); sk.MO.push(0, 0, 0); sk.WD.push(-1); sk.idx.push(base + i); } g.dispose(); };
    const vd = (i) => ({ vid: 'panel-' + i }), wd = (n) => ({ word: n }), NO = null;
    // slab: [x0, x1, y0, h, dz, cells]; cell: [fx, fy(from top), fw, fh, treatment]
    const INST = [
      { id: 'photo', form: 'plinth', X: -12.5, AH: 21, sx: 0.85, sy: 1.3, pool: 0, org: [[0, 4.4, 0.05]], cs: 2.2, slabs: [[-1.5, 1.5, 0, 7.4, 0, [[0, 0, 1, 1, NO]]], [-3.5, -1.8, 0, 4.8, -0.8, [[0, 0, 1, 1, NO]]], [1.8, 3.5, 0, 4.8, -0.8, [[0, 0, 1, 1, NO]]]] },
      { id: 'reels', form: 'drum', X: -16.5, AH: 33, sx: 0.85, sy: 1.4, pool: 1, org: [[0, 5.0, 0.05], [-3.0, 3.0, -0.85]], cs: 2.0, slabs: [[-1.7, 1.7, 0, 7.8, 0, [[0, 0, 1, 1, vd(1)]]], [-4.0, -2.1, 0, 4.8, -0.9, [[0, 0, 1, 1, vd(1)]]], [2.1, 4.0, 0, 4.8, -0.9, [[0, 0, 1, 1, vd(1)]]]] },
      { id: 'design', form: 'octa', X: -10.5, AH: 45, sx: 0.78, sy: 1.35, pool: 2, org: [[1.0, 4.0, -0.95]], cs: 2.2, slabs: [[-0.6, 2.8, 0, 8.4, -1.0, [[0, 0, 1, 1, NO]]], [-3.4, -1.0, 0, 5.8, -0.2, [[0, 0, 1, 0.5, wd(0)], [0, 0.5, 1, 0.5, vd(2)]]], [-2.2, 1.6, 0, 2.4, 0.9, [[0, 0, 0.5, 1, wd(1)], [0.5, 0, 0.5, 1, NO]]]] },
      { id: 'social', form: 'hexa', X: 10.5, AH: 45, sx: 0.74, sy: 1.35, pool: 3, org: [[-1.0, 4.6, -0.55], [1.8, 2.0, 0.05]], cs: 2.0, slabs: [[-4.0, -2.4, 0, 4.8, 0.3, [[0, 0, 1, 1, vd(3)]]], [-2.0, 0.2, 0, 7.8, -0.6, [[0, 0, 1, 1, vd(3)]]], [0.6, 2.8, 0, 6.6, 0, [[0, 0, 1, 1 / 3, NO], [0, 1 / 3, 1, 1 / 3, vd(3)], [0, 2 / 3, 1, 1 / 3, NO]]], [3.1, 4.4, 0, 3.8, 0.4, [[0, 0, 1, 1, vd(3)]]]] },
      { id: 'brand', form: 'long', X: 16.5, AH: 33, sx: 1.0, sy: 1.05, pool: 4, org: [[-0.4, 2.4, 0.05]], cs: 2.4, slabs: [[-4.2, 2.4, 0, 4.2, 0, [[0, 0, 1, 1, vd(4)]]], [-2.4, 2.4, 4.6, 2.2, -0.4, [[0, 0, 0.5, 1, vd(4)], [0.5, 0, 0.5, 1, NO]]], [2.8, 4.8, 0, 2.8, 0.7, [[0, 0, 1, 1, vd(4)]]]] },
      { id: 'strategy', form: 'steps', X: 12.5, AH: 21, sx: 0.9, sy: 1.3, pool: 5, org: [[0, 3.8, 0.05], [-4.0, 2.6, -0.75]], cs: 2.0, slabs: [[-4.6, -3.2, 0, 4.6, -0.8, [[0, 0, 1, 1, vd(5)]]], [3.2, 4.6, 0, 3.6, -0.4, [[0, 0, 1, 1, NO]]]], curve: [-2.8, 2.8, 0, 6.8, 0] },
    ];
    // strategy installation centrepiece: restrained growth curves, linked nodes and a travelling light (procedural, no data, no metrics)
    const mStrat = own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uLit: { value: 0 }, uTime: LU.uTime, uMot: LU.uMot, ...fogH },
      vertexShader: 'varying vec3 vW; varying vec2 vUv; varying vec3 vN; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform float uLit; uniform float uTime; uniform float uMot; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; varying vec2 vUv; varying vec3 vN; ${NOISE}
        float ln(vec2 p, float y, float w){ return 1.-smoothstep(0.,w,abs(p.y-y)); }
        void main(){
          vec2 p=vUv; float fr=step(.5,vN.z); vec3 c=vec3(.006,.0055,.011)+vec3(.012,.008,.03)*smoothstep(1.,0.,p.y)*.6; c+=vec3(.01,.0095,.014)*(1.-smoothstep(.0,.02,min(abs(fract(p.x*8.)-.5)*.125,abs(fract(p.y*12.)-.5)*.083)))*.5;
          vec3 acc=vec3(0.); float ph=uTime*.18;
          for(int k=0;k<3;k++){ float fk=float(k); float cy=.12+.1*fk+(.55-.12*fk)*pow(p.x,1.5+.5*fk)+.035*sin(p.x*9.+fk*2.); float w=.0045+.0015*fk;
            float l=ln(p,cy,w); vec3 col=mix(${CH},vec3(.42,.3,.9),fk*.4); acc+=col*l*(.55-.12*fk);
            acc+=col*exp(-abs(p.y-cy)/.03)*.05;                                                     // soft glow under the line
            float dp=fract(ph+fk*.31); acc+=col*exp(-pow((p.x-dp)*14.,2.))*exp(-abs(p.y-cy)/.012)*.7*uMot; }   // travelling light
          for(int k=0;k<5;k++){ float x=.12+.19*float(k); float y=.12+.55*pow(x,1.5)+.0; vec2 q=(p-vec2(x,y))*vec2(1.,1.2); float d=length(q); acc+=${CH}*(1.-smoothstep(.012,.016,d))*.9+${CH}*exp(-d/.03)*.08; acc+=${CH}*(smoothstep(.03,.032,d)-smoothstep(.034,.036,d))*.35; } // stage nodes, one ring each
          c+=acc*fr*uLit; float edge=1.-smoothstep(.0,.012,min(min(p.x,1.-p.x),min(p.y,1.-p.y))); c+=edge*fr*${CH}*.28*uLit;
          c*=mix(.2,1.,fr);
          float mir=step(vW.y,0.); c*=mix(1.,.4*exp(vW.y/8.),mir);
          ${DIST} c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)*.9); gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` }));
    U.strat = mStrat;
    const panels = INST.map((spec, i) => {
      const sk = mk(); recent = []; let top = 0;
      const sx = spec.sx || 1, sy = spec.sy || 1;
      spec.slabs.forEach(([x0r, x1r, y0r, hr, dzr, cells]) => { const x0 = x0r * sx, x1 = x1r * sx, y0 = y0r * sy, h = hr * sy, dz = dzr * sx;
        pushBox(sk, x0, x1, y0, y0 + h, dz - 0.5, dz - 0.02, 1); const e = 0.04;
        [[x0 - e, x0, y0, y0 + h], [x1, x1 + e, y0, y0 + h], [x0 - e, x1 + e, y0 + h, y0 + h + e], [x0 - e, x1 + e, y0 - e, y0]].forEach(([a, b, c, d]) => pushBox(sk, a, b, c, d, dz - 0.02, dz + 0.03, 2));
        const w = x1 - x0; top = Math.max(top, y0 + h);
        cells.forEach(([fx, fy, fw, fh, tr]) => { const ax = x0 + fx * w, bx = ax + fw * w, yt = y0 + h - fy * h, yb = yt - fh * h; addTile(V(ax, yb, dz), V(bx, yb, dz), V(bx, yt, dz), V(ax, yt, dz), fw * w, fh * h, sk, POOLS[spec.pool], () => 0.84 + r() * 0.2, tr); });
      });
      const g = geoOf(sk), mt = mkScreen(atlas, false, fogH), mm2 = mkScreen(blur, true, fogH); U.panelMats.push(mt, mm2);
      const m = new THREE.Mesh(g, mt), mm = new THREE.Mesh(g, mm2); mm.scale.y = -1; gHall.add(m, mm);
      if (spec.curve) { const [cx0, cx1, cy0, ch, cdz] = spec.curve.map((v, k) => v * (k < 2 || k === 4 ? (spec.sx || 1) : (spec.sy || 1))), cg = own(box(cx0, cx1, cy0, cy0 + ch, cdz - 0.45, cdz)); const cm = new THREE.Mesh(cg, mStrat), cmm = new THREE.Mesh(cg, mStrat); cmm.scale.y = -1; m.add(cm); mm.add(cmm); }
      const x = spec.X, zc = ZV - spec.AH, yaw = Math.atan2(-x, ZV + 4 - zc) * 0.92, st = decor.stage(gHall, spec.form, 4.5, x, zc, yaw), Hp = st.top;
      m.position.set(x, Hp, zc); m.rotation.y = yaw; mm.position.set(x, -Hp, zc); mm.rotation.y = yaw; const dl = Math.hypot(x, ZV - 2 - zc), ax = x - (x / dl) * 6.4, az = zc + ((ZV - 2 - zc) / dl) * 6.4;
      return { m, mm, h: top, org: spec.org.map((o) => [o[0] * (spec.sx || 1), o[1] * (spec.sy || 1), o[2] * (spec.sx || 1)]), cs: spec.cs * (spec.sx || 1), x, z: zc, ax, az, rank: i < 3 ? i : 5 - i, mats: [mt, mm2] };
    });
    U.panels = panels; stats.treat = tc; stats.coverage = Object.fromEntries(Object.entries(ta).map(([k, v]) => [k, +(v / (ta.video + ta.word + ta.still)).toFixed(3)])); stats.clips = Object.keys(useC).length;
    phone = profile ? createInstagramPhone({ profile, parent: gFocal, cardParent: gHall, own, request, fogU: fogH }) : null;
    phone?.prepare(renderer, scene, camera);
    if (sc.p > LOAD_P) phone?.startLoading();   // restored / anchored scroll: the stills are needed already
    ready = true; canvas.classList.add('is-ready'); onReady?.(); request(); start();
  }

  // ---------- state, pose, draw
  // gate state from the camera's depth in front of the gateway plane (zr > 0 inside the corridor). Camera depth is itself a pure function of scroll progress, so reversing the scroll
  // reverses the doors exactly, and every zr <= CLEAR is fully open: the camera can never meet a closed or half-open door, however fast the visitor scrolls.
  const GATE = { SEAM0: 44, SEAM1: 26, OPEN0: 24, CLEAR: 4.2, CAP0: 52, CAP1: 38 };
  const s5 = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (6 * t - 15) + 10); };   // smootherstep: zero velocity and acceleration at both ends (heavy start, soft stop)
  const gateAt = (z) => { const zr = z + length; return { seam: s5((GATE.SEAM0 - zr) / (GATE.SEAM0 - GATE.SEAM1)), open: s5((GATE.OPEN0 - zr) / (GATE.OPEN0 - GATE.CLEAR)), capOut: s5((GATE.CAP0 - zr) / (GATE.CAP0 - GATE.CAP1)) }; };
  const pose = () => ent.z - D * travel01(sc.p); // single authority: entrance depth + scroll travel (a pure function of p)
  const tmp = new THREE.Color(), pv = new THREE.Vector3(), ARCA = HALL.ARC, pts = [];
  const camY = (zi) => { const a = s5(zi / 10), b = s5((zi - 10) / 10); return EYE + 2.2 * a * (1 - 0.62 * b); };   // the camera rises while it crosses into the pavilion, then settles
  const lookUp = (zi) => 2.6 * s5(zi / 10) * (1 - s5((zi - 6) / 12));                                              // and tilts up to reveal the ceiling, then levels out
  function draw() {
    raf = 0; if (disposed || !ready || W_ < 8 || H_ < 8) return;
    if (!visible || document.hidden) return; // dirty stays true: the next resume draws once
    dirty = false;
    const z = pose() - 21 * sm(0.7, 0.92, sc.p), cho = choreo(sc.p), hl = ent.lit * cho.hall; cho.top = U.plat.top;   /* the last 22 units: the camera walks up to the presentation platform */
    gHall.visible = z + length < GATE.OPEN0 + 3;   // the pavilion is unreachable to the eye until the doors begin to part (pure function of camera depth, so reverse restores it)
    gCorr.visible = z > -length - 6;                       // the corridor is behind the camera once it is inside the hall: skip it (pure function of z, so reverse scrolling restores it)
    const zi = Math.max(0, -(z + length)), cy = camY(zi); camera.position.set(0, cy, z);
    const envL = sm(0.575, 0.6, sc.p) * (1 - sm(0.755, 0.8, sc.p)), lookX = 8 * envL * (2 * cho.sweepT - 1), fin4 = sm(0.8, 0.95, sc.p);   // one slow sweep across the six stages, then back to the axis
    camera.lookAt(lookX, cy + 0.1 + 0.5 * cho.u + lookUp(zi) + 2.2 * sm(0.4, 0.55, sc.p) * (1 - fin4) + 2.0 * fin4, z - 20);
    const fv = baseFov + (W_ / H_ < 1 ? 6 : 14) * s5(zi / 12) * (1 - fin4) + 0 * fin4; if (Math.abs(camera.fov - fv) > 0.01) { camera.fov = fv; camera.updateProjectionMatrix(); }       // a wider lens only inside the pavilion, so the corridor and the doorway keep their approved framing
    U.panels.forEach((q, i) => { pts[i] = q; });
    // ---- living gallery: ONE scheduler. Scroll/resize/entrance call request(); while motion is relevant a bounded 24 Hz timer also calls request(). Videos and shader motion only read state here.
    const nowD = performance.now(), dtD = Math.min(0.1, (nowD - lastD) / 1000); lastD = nowD;
    if (living) {
      const motion = cho.mot * (ent.lit > 0.6 ? 1 : 0); mAct = motion > 0.002;
      const wantPlay = mAct && (gCorr.visible || z < -length + 4);           // the atlas decodes while the corridor or the hall is relevant; at the final composition it stops on its last frame
      const busy = living.update(wantPlay, paused, dtD); LU.uVA.value.set(living.amt[0], living.amt[1], 0, 0); LU.uTime.value = tm; LU.uMot.value = motion;
      stats.vidMax = Math.max(stats.vidMax, living.playing); stats.vidPlaying = living.playing; stats.vidLoaded = living.loaded;
      if (busy) request();
      if (motion > 0.002 && !paused && !tmr && visible && !document.hidden) { lastT = performance.now(); tmr = setTimeout(tick, 1000 / 24); }
    }
    const t0 = performance.now(); phone?.update(cho, U.panels, ent.lit); const t1 = performance.now(); stats.updMs += t1 - t0;
    U.screens.forEach((m) => { m.uniforms.uLit.value = ent.lit; }); U.hall.uniforms.uHall.value = hl; U.hallTi.uniforms.uHall.value = hl;
    const gt = gateAt(z), g = gt.open, lc = ent.lit, c2 = lc * (0.14 + 0.86 * s5((g - 0.05) / 0.35)), c1 = lc * (0.12 + 0.88 * s5((g - 0.3) / 0.4)), c0 = lc * (0.1 + 0.9 * s5((g - 0.55) / 0.4)), c3 = lc * (0.1 + 0.9 * s5((g - 0.7) / 0.3)), spark = lc * s5((g - 0.45) / 0.5);
    U.chand.set(c0, c1, c2, c3, spark, tm); U.hall.uniforms.uCh.value = lc * s5((g - 0.2) / 0.6); U.stageMat.uniforms.uLit.value = hl; U.metalMat.uniforms.uLit.value = lc * (0.25 + 0.75 * c0); U.shadowMat.uniforms.uA.value = hl;
    U.panels.forEach((q) => { const ix = U.panels.indexOf(q), act = Math.max(0, 1 - Math.abs(cho.sweepT * 6 - (ix + 0.5)) * 1.25), li = ent.lit * g * (0.28 + 0.72 * s5((sc.p - (0.44 + 0.016 * q.rank)) / 0.07)) * (0.8 + 0.2 * act * cho.lab) * (1 - 0.6 * cho.fin); /* lit by distance; eased back for the closing message */ q.lit = li; q.mats.forEach((m) => { m.uniforms.uLit.value = li; m.uniforms.uEdge.value = li * (0.4 + 0.6 * cho.edge); }); });
    U.strat.uniforms.uLit.value = U.panels[5].lit;
    const fu = U.floor.uniforms; fu.uLit.value = ent.lit; fu.uGlow.value = ent.glow; fu.uHall.value = hl;
    pts.forEach((q, i) => fu.uPool.value[i].set(q.x, q.z, (0.25 + 0.75 * q.lit) * q.h / 8.6)); fu.uPool.value[6].set(0, ZV - HALL.FOCAL, 0.3 + 1.3 * cho.ring + 0.9 * cho.rise);
    U.facade.uniforms.uGlow.value = ent.glow; U.facade.uniforms.uRim.value = ent.glow;
    const dx = (W / 2 + 0.3) * gt.open; U.door.doors.forEach(({ m, sx }) => { m.position.x = sx * dx; }); const sv = gt.open < 0.15; U.door.seamM.forEach((m) => { m.visible = sv; }); U.door.mat.uniforms.uSeam.value = gt.seam; U.door.mat.uniforms.uLit.value = ent.lit; fu.uSpill.value = gt.open;
    const fs = { glow: ent.glow, lit: ent.lit, hall: hl, edge: cho.edge * ent.lit, ring: cho.ring * ent.lit, cr0: c0, cr1: c1, cr2: c2, stage: hl * (0.4 + 0.6 * cho.edge), plat: hl * (0.45 + 0.55 * cho.ring), seam: gt.seam * (1 - s5(gt.open / 0.15)) };
    U.champ.forEach(([m, k, f]) => { tmp.copy(CHAMP).multiplyScalar(fs[k] * f); m.color.copy(tmp); });
    const t2 = performance.now(); renderer.render(scene, camera); stats.renderMs += performance.now() - t2; stats.frames++; stats.draws = renderer.info.render.calls; stats.tris = renderer.info.render.triangles; stats.geometries = renderer.info.memory.geometries; stats.textures = renderer.info.memory.textures;
    if (onLabels && cho.lab > 1e9) onLabels(pts.map((q) => { pv.set(q.x, 9.2, q.z).project(camera); return { x: (pv.x * 0.5 + 0.5) * W_, y: (-pv.y * 0.5 + 0.5) * H_, w: 1 - envL * Math.min(1, Math.max(0, (Math.abs(pv.x) - 0.28) / 0.57)) }; }));
  }
  function tick() { tmr = 0; if (disposed || !visible || document.hidden || paused || !mAct) return; const n = performance.now(); tm += Math.min(0.1, (n - lastT) / 1000); lastT = n; stats.ticks++; if (n - lastScroll > 300) request();  /* while the visitor is scrolling, scroll frames already refresh time and video: no extra frames */ if (!tmr) tmr = setTimeout(tick, 1000 / 24); }
  const stopMotion = () => { clearTimeout(tmr); tmr = 0; living?.suspend(); };
  const request = () => { dirty = true; if (!raf && !disposed) raf = requestAnimationFrame(draw); };

  // Entrance (tween A): writes ent only. ~4 s: 0-0.6 exterior established, 0.6-1.4 gateway illuminated and the surfaces revealed, 1.4-3.2 camera through the
  // gateway, 3.2-4.0 decelerate and settle (one smoothstep move, so velocity is continuous and zero at both ends).
  const tl = gsap.timeline({ paused: true, onUpdate: request, onComplete: request });
  tl.to(ent, { glow: 0.45, duration: 0.6, ease: 'power1.out' }, 0)
    .to(ent, { glow: 1, duration: 0.8, ease: 'power1.inOut' }, 0.6)
    .to(ent, { lit: 1, duration: 0.8, ease: 'power1.inOut' }, 0.6)
    .to(ent, { z: REST, duration: 2.8, ease: (t) => t * t * (3 - 2 * t) }, 1.2);
  // The camera stays at its exterior start state until the branded opening has left (`released`), the textures are in (`ready`) and the stage is on screen.
  function start() {
    if (disposed || started || !ready || !visible || !released) return; started = true;
    if (sc.p > 0.02) { tl.progress(1); request(); return; }   // restored / anchored scroll: no entrance
    playAt = performance.now(); request(); tl.play();
  }
  if (whenRevealed) whenRevealed(() => { released = true; start(); });

  // Scroll (tween B). If the entrance is still running the visitor is not blocked: the entrance simply finishes faster. The camera is the SUM of the two
  // states, so there is no jump in either direction.
  function setProgress(p) {
    const hit = p > 0.004 && sc.p <= 0.004 && tl.isActive();
    if (Math.abs(p - sc.p) > 1e-5) lastScroll = performance.now();
    if (p > LOAD_P) phone?.startLoading();   // the phone's nine stills are only fetched once the visitor has scrolled past the opening chapter
    sc.p = p; if (hit) gsap.to(tl, { timeScale: 1.35, duration: 0.7, ease: 'power1.out', overwrite: true });
    request();
  }
  function resize() {
    const r = canvasHost.getBoundingClientRect(); W_ = Math.round(r.width); H_ = Math.round(r.height); if (W_ < 8 || H_ < 8) return;
    renderer.setSize(W_, H_, false); camera.aspect = W_ / H_; baseFov = W_ / H_ < 1 ? 58 : 40; camera.fov = baseFov; camera.updateProjectionMatrix(); request();
  }
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (!visible) stopMotion(); if (visible) { start(); if (dirty) request(); } }, { threshold: 0.01 });
  const ro = new ResizeObserver(resize); io.observe(canvasHost); ro.observe(canvasHost);
  const onVis = () => { if (document.hidden) stopMotion(); if (!document.hidden) { if (started && tl.paused() && tl.progress() < 1 && visible) tl.play(); request(); } else tl.pause(); };
  document.addEventListener('visibilitychange', onVis);
  const onLost = (e) => { e.preventDefault(); onFail?.(new Error('webglcontextlost')); };
  canvas.addEventListener('webglcontextlost', onLost);
  { let q = 0; while (q < 1 && D * travel01(q) < length - 3) q += 0.001; stats.pGate = +q.toFixed(3); } // scroll progress at which the camera crosses the gateway
  resize();

  return {
    stats, info: renderer.info, setProgress, gateAt: (p) => gateAt(ent.z - D * travel01(p)), GATE, request, groups: { corridor: gCorr, hall: gHall, focal: gFocal }, layout: { zViewing: ZV, focal: { x: 0, y: 0, z: ZV - HALL.FOCAL }, gateway: -length, hall: HALL },
    get z() { return pose(); }, get entranceDone() { return started && tl.progress() === 1; }, get entranceTime() { return started ? tl.time() : -1; }, get playAt() { return playAt; }, get released() { return released; },
    living, get paused() { return paused; }, setPaused(b) { paused = !!b; if (paused) stopMotion(); request(); },
    seek(t) { released = true; started = true; tl.pause(); tl.timeScale(1); tl.time(t); request(); }, // dev/test aid: park the entrance at an exact time
    dispose() {
      if (disposed) return; disposed = true; cancelAnimationFrame(raf); raf = 0; tl.kill(); gsap.killTweensOf(tl); clearTimeout(tmr); tmr = 0; living?.dispose();
      io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); canvas.removeEventListener('webglcontextlost', onLost);
      disposables.forEach((o) => o.dispose()); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
}
