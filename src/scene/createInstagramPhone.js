// Stage 1F: the dimensional smartphone + the nine-creative convergence. Lives in the existing scene (same renderer, camera, fog, render-on-demand).
// Everything is a pure function of the scroll values passed to update(): no clocks, so reverse scrolling is exact. All geometry is procedural.
// Draw cost: phone body (+side buttons merged) / screen / glass, mirrored body + screen for the floor, 18 card draws (9 real + 9 mirrored), 1 contact shadow.
import * as THREE from 'three';

const CH = 'vec3(.78,.66,.42)';                       // champagne, linear
const PAL = { base: '#15101F', frame: '#21182F', violet: '#38294D', lav: '#A18BCB', champ: '#D4B77A', bezel: '#050409' };   // Obsidian Violet: a custom Hello Pixel Media finish, not an Apple colour
// Real-device proportions (Apple iPhone 18 Pro Max tech specs: 78.0 x 163.4 x 8.75 mm, 2868 x 1320 px at 460 ppi => 72.9 x 158.4 mm screen). Local unit = 78 mm.
const BW = 1, BH = 163.4 / 78, BT = 8.75 / 78, BR = 0.165, BB = 0.012;        // body (local units); world scale S below
const SW = 72.9 / 78, SH = 158.4 / 78, SR = 0.125;                              // screen
export const PHONE = { S: 3.25, W: BW, H: BH };
const VW = 560, VH = Math.round(560 * 2868 / 1320), GY0 = 444, CELLH = 233.3, CELLW = VW / 3, GY1 = GY0 + 3 * CELLH; // virtual screen px (aspect = the real display); the texture is drawn at scale K = texW / VW
const CHT = VH, CW = VW;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const PANEL = [0, 1, 1, 2, 3, 3, 4, 5, 5], LOC = [[0, .5], [-.75, .68], [.75, .32], [0, .5], [-.75, .7], [.75, .3], [0, .5], [-.75, .68], [.75, .32]]; // where each creative sits on the displays
const ORD = [0, 0, 1, 0, 0, 1, 0, 0, 1]; // which of its display's origins each creative uses
const RANK = [4, 1, 7, 0, 5, 2, 8, 3, 6];                                                                                                        // departure order (spread across the arc)

function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function drawScreen(ctx, P, K = 1) {
  ctx.setTransform(K, 0, 0, K, 0, 0);
  const f = (w, s) => `${w} ${s}px "Instrument Sans", -apple-system, "Helvetica Neue", Arial, sans-serif`;
  ctx.fillStyle = '#030306'; ctx.fillRect(0, 0, CW, CHT);
  ctx.fillStyle = '#000'; roundRect(ctx, CW / 2 - 62, 14, 124, 34, 17); ctx.fill(); ctx.fillStyle = '#0b0d16'; ctx.beginPath(); ctx.arc(CW / 2 + 38, 31, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2035'; ctx.beginPath(); ctx.arc(CW / 2 + 38, 31, 3.4, 0, 7); ctx.fill();                                 // dynamic island
  ctx.fillStyle = '#e9e9ee'; [[420, 30, 5, 10], [430, 26, 5, 14], [440, 22, 5, 18]].forEach(([x, y, w, h]) => { roundRect(ctx, x + 40, y, w, h, 1.5); ctx.fill(); }); roundRect(ctx, 492, 24, 30, 15, 4); ctx.fill();
  ctx.strokeStyle = '#f2f2f5'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(40, 78); ctx.lineTo(26, 92); ctx.lineTo(40, 106); ctx.stroke();
  ctx.fillStyle = '#f5f5f7'; ctx.textBaseline = 'middle'; ctx.font = f(700, 27); ctx.textAlign = 'left'; ctx.fillText(P.username, 62, 93);
  [0, 1, 2].forEach((i) => { ctx.beginPath(); ctx.arc(516 + i * 0, 80 + i * 13, 3.4, 0, 7); ctx.fill(); });
  // avatar
  const ax = 86, ay = 188, g = ctx.createLinearGradient(ax - 50, ay + 50, ax + 50, ay - 50); g.addColorStop(0, '#f09433'); g.addColorStop(.5, '#dc2743'); g.addColorStop(1, '#8134af');
  ctx.lineWidth = 4; ctx.strokeStyle = g; ctx.beginPath(); ctx.arc(ax, ay, 52, 0, 7); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, 46, 0, 7); ctx.clip();
  if (P.avatarImg) { const s = Math.max(92 / P.avatarImg.width, 92 / P.avatarImg.height); ctx.drawImage(P.avatarImg, ax - P.avatarImg.width * s / 2, ay - P.avatarImg.height * s / 2, P.avatarImg.width * s, P.avatarImg.height * s); }
  else { const bg = ctx.createLinearGradient(ax - 46, ay - 46, ax + 46, ay + 46); bg.addColorStop(0, '#2a1752'); bg.addColorStop(1, '#0d0820'); ctx.fillStyle = bg; ctx.fillRect(ax - 46, ay - 46, 92, 92);
    ctx.fillStyle = '#c4b5fd'; const u = 11, ox = ax - u * 1.5, oy = ay - u * 2; [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2], [0, 3], [0, 4]].forEach(([x, y]) => ctx.fillRect(ox + x * u, oy + y * u, u - 1.5, u - 1.5)); } // the site's pixel "P" mark (placeholder avatar)
  ctx.restore();
  ctx.fillStyle = '#f5f5f7'; ctx.font = f(700, 25); ctx.fillText(P.displayName, 160, 168);
  ctx.fillStyle = '#a8a8b0'; ctx.font = f(500, 19); ctx.fillText('@' + P.username, 160, 198);
  if (P.snapshot) { const s = P.snapshot, cols = [[s.posts, 'posts'], [s.followers, 'followers'], [s.following, 'following']]; ctx.textAlign = 'center'; cols.forEach(([n, l], i) => { const x = 215 + i * 112; ctx.fillStyle = '#f5f5f7'; ctx.font = f(700, 22); ctx.fillText(String(n), x, 232); ctx.fillStyle = '#a8a8b0'; ctx.font = f(500, 15); ctx.fillText(l, x, 254); }); ctx.textAlign = 'left'; }
  let y = 262; ctx.fillStyle = '#f0f0f3'; ctx.font = f(500, 19); (P.bio || []).forEach((t) => { ctx.fillText(t, 28, (y += 27)); });
  if (P.placeholder) { ctx.font = f(600, 12.5); const t = 'TEMPORARY PLACEHOLDER PROFILE', w = ctx.measureText(t).width + 22; ctx.strokeStyle = '#6d5d9a'; ctx.lineWidth = 1.5; roundRect(ctx, 28, 296, w, 26, 13); ctx.stroke(); ctx.fillStyle = '#b9a8e8'; ctx.fillText(t, 39, 310); }
  [['Follow', '#0a84e6', 28, 232], ['Message', '#2b2b31', 270, 232]].forEach(([t, c, x, w]) => { ctx.fillStyle = c; roundRect(ctx, x, 340, w, 46, 11); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = f(700, 20); ctx.textAlign = 'center'; ctx.fillText(t, x + w / 2, 364); ctx.textAlign = 'left'; });
  ctx.fillStyle = '#2b2b31'; roundRect(ctx, 512, 340, 24, 46, 8); ctx.fill();
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 404); ctx.lineTo(CW, 404); ctx.stroke();
  ctx.strokeStyle = '#f5f5f7'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 404); ctx.lineTo(CW / 3, 404); ctx.stroke();     // active tab underline
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#f5f5f7'; ctx.strokeRect(CW / 6 - 11, 420, 22, 22); ctx.beginPath(); ctx.moveTo(CW / 6 - 11, 431); ctx.lineTo(CW / 6 + 11, 431); ctx.moveTo(CW / 6, 420); ctx.lineTo(CW / 6, 442); ctx.stroke();
  ctx.strokeStyle = '#8a8a92'; roundRect(ctx, CW / 2 - 11, 420, 22, 22, 6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(CW / 2 - 3, 426); ctx.lineTo(CW / 2 + 8, 431); ctx.lineTo(CW / 2 - 3, 437); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.arc(CW * 5 / 6, 430, 11, 0, 7); ctx.stroke();
  ctx.fillStyle = '#0d0c12'; ctx.fillRect(0, GY0 - 40 + 40, CW, GY1 - GY0);                                                                    // empty grid bed (the nine creatives land here)
  ctx.fillStyle = '#050508'; for (let i = 1; i < 3; i++) { ctx.fillRect(i * CELLW - 1, GY0, 2, GY1 - GY0); } for (let i = 1; i < 3; i++) { ctx.fillRect(0, GY0 + i * CELLH - 1, CW, 2); }
  ctx.fillStyle = '#050508'; ctx.fillRect(0, GY1, CW, CHT - GY1); ctx.strokeStyle = '#1e1e24'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, GY1 + 1); ctx.lineTo(CW, GY1 + 1); ctx.stroke();
  const ny = Math.round((GY1 + CHT) / 2) - 2; ctx.strokeStyle = '#f5f5f7'; ctx.fillStyle = '#f5f5f7'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(56, ny + 11); ctx.lineTo(56, ny - 2); ctx.lineTo(68, ny - 12); ctx.lineTo(80, ny - 2); ctx.lineTo(80, ny + 11); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(190, ny - 2, 10, 0, 7); ctx.moveTo(197, ny + 5); ctx.lineTo(205, ny + 13); ctx.stroke();
  roundRect(ctx, 270, ny - 13, 24, 24, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(282, ny - 7); ctx.lineTo(282, ny + 5); ctx.moveTo(276, ny - 1); ctx.lineTo(288, ny - 1); ctx.stroke();
  roundRect(ctx, 368, ny - 13, 24, 24, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(377, ny - 7); ctx.lineTo(387, ny - 1); ctx.lineTo(377, ny + 5); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.arc(496, ny - 1, 13, 0, 7); ctx.stroke();
}

function drawGrid(ctx, P, imgs) { // 3x3 cells of 192x240 (4:5), cover-cropped
  const cw = 192, ch = 240; ctx.fillStyle = '#0d0c12'; ctx.fillRect(0, 0, cw * 3, ch * 3);
  imgs.forEach((im, i) => {
    const x = (i % 3) * cw, y = ((i / 3) | 0) * ch; if (!im) return;
    const s = Math.max(cw / im.width, ch / im.height), w = im.width * s, h = im.height * s; ctx.save(); ctx.beginPath(); ctx.rect(x, y, cw, ch); ctx.clip(); ctx.drawImage(im, x + (cw - w) / 2, y + (ch - h) / 2, w, h); ctx.restore();
    const k = P.grid[i].kind; if (!k) return; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 4; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 2;
    if (k === 'reel') { roundRect(ctx, x + cw - 30, y + 10, 18, 18, 5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + cw - 24, y + 14); ctx.lineTo(x + cw - 17, y + 19); ctx.lineTo(x + cw - 24, y + 24); ctx.closePath(); ctx.fill(); }
    else { roundRect(ctx, x + cw - 24, y + 10, 14, 14, 3); ctx.stroke(); roundRect(ctx, x + cw - 30, y + 16, 14, 14, 3); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  });
}

const VERT = `varying vec3 vW; varying vec3 vN; varying vec3 vLN; varying vec2 vUv; varying vec3 vP; varying float vCell; varying float vT;
uniform float uCell; uniform float uTT;
void main(){ vUv=uv; vP=position; vLN=normal; vec4 lp=vec4(position,1.); vec3 nn=normal; vCell=0.; vT=0.;
  vCell=uCell; vT=uTT;
  vec4 w=modelMatrix*lp; vW=w.xyz; vN=normalize(mat3(modelMatrix)*nn); gl_Position=projectionMatrix*viewMatrix*w; }`;
const SDF = `float sdr(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }`;

export function createInstagramPhone({ profile, parent, cardParent, own, request, fogU }) {
  const P = profile, S = PHONE.S, T = BT;
  // ---- textures: a locally drawn screen (profile chrome) and a 3x3 grid atlas of the nine creatives. Both are canvases made from local files only.
  const QS = new URLSearchParams(import.meta.env.DEV ? location.search : '');   // test hooks are development only
  const DBG = +QS.get('phoneyaw') || 0;   // test hook: extra yaw (radians) for side / three-quarter inspection
  const TEXW = Math.max(560, Math.min(2048, +QS.get('scr') || 560)), K = TEXW / VW;   // screen texture width (hook: ?scr=560|1024)
  const sc = document.createElement('canvas'); sc.width = TEXW; sc.height = Math.round(TEXW * VH / VW); const sx = sc.getContext('2d');
  const gc = document.createElement('canvas'); gc.width = 576; gc.height = 720; const gx = gc.getContext('2d');
  const tScr = own(new THREE.CanvasTexture(sc)), tGrid = own(new THREE.CanvasTexture(gc));
  [tScr, tGrid].forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; });
  const state = { ready: false, avatarImg: null, imgs: new Array(9).fill(null) };
  const redraw = () => { drawScreen(sx, { ...P, avatarImg: state.avatarImg }, K); drawGrid(gx, P, state.imgs); tScr.needsUpdate = true; tGrid.needsUpdate = true; request(); };
  let pending = 9 + (P.avatar ? 1 : 0), gone = false;
  const done = () => { if (!gone && --pending === 0) { state.ready = true; redraw(); } };
  const load = (src, cb) => { const im = new Image(); im.decoding = 'async'; im.onload = () => { cb(im); done(); }; im.onerror = done; im.src = src; };
  // The nine stills and the avatar are fetched on first call (the scene calls it once the scroll has passed the first chapter), not at creation: they are not needed before then.
  let started = false;
  const startLoading = () => { if (started || gone) return; started = true; P.grid.forEach((g, i) => load(g.src, (im) => { state.imgs[i] = im; })); if (P.avatar) load(P.avatar, (im) => { state.avatarImg = im; }); };
  drawScreen(sx, { ...P, avatarImg: null }, K); drawGrid(gx, P, state.imgs); tScr.needsUpdate = true; tGrid.needsUpdate = true;
  document.fonts?.ready.then(() => { if (!gone) redraw(); });

  // ---- body: rounded extrusion (the aluminium unibody) + buttons + the rear camera plateau and lens rings, merged into ONE geometry / one draw
  const sh = new THREE.Shape(), w = BW - 2 * BB, h = BH - 2 * BB, r = BR - BB;
  sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); sh.lineTo(w / 2, h / 2 - r); sh.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); sh.lineTo(-w / 2, -h / 2 + r); sh.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, 1.5 * Math.PI);
  const ex = new THREE.ExtrudeGeometry(sh, { depth: T - 2 * BB, bevelEnabled: true, bevelThickness: BB, bevelSize: BB, bevelSegments: 4, curveSegments: 18 }); ex.translate(0, 0, -(T - 2 * BB) / 2);
  const parts = [ex], top = BH / 2;
  // left: Action button + volume up / down; right: side button + Camera Control (a flush, slightly recessed strip)
  [[-1, 0.60, 0.075, 0.03], [-1, 0.42, 0.14, 0.03], [-1, 0.22, 0.14, 0.03], [1, 0.36, 0.24, 0.03], [1, -0.36, 0.17, 0.016]].forEach(([sd, y, hh, dp]) => { const bx = new THREE.BoxGeometry(0.013, hh, dp); bx.translate(sd * (BW / 2 + 0.0015), y, 0); parts.push(bx); });
  // rear: a camera plateau across the top, three lens rings in a triangle, flash / LiDAR
  const pw = BW - 0.1, ph = 0.6, pr = 0.1, py0 = top - 0.05 - ph, ps = new THREE.Shape();
  ps.moveTo(-pw / 2 + pr, py0); ps.lineTo(pw / 2 - pr, py0); ps.absarc(pw / 2 - pr, py0 + pr, pr, -Math.PI / 2, 0); ps.lineTo(pw / 2, py0 + ph - pr); ps.absarc(pw / 2 - pr, py0 + ph - pr, pr, 0, Math.PI / 2);
  ps.lineTo(-pw / 2 + pr, py0 + ph); ps.absarc(-pw / 2 + pr, py0 + ph - pr, pr, Math.PI / 2, Math.PI); ps.lineTo(-pw / 2, py0 + pr); ps.absarc(-pw / 2 + pr, py0 + pr, pr, Math.PI, 1.5 * Math.PI);
  const plat = new THREE.ExtrudeGeometry(ps, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 14 }); plat.rotateY(Math.PI); plat.translate(0, 0, -T / 2 + 0.0002); parts.push(plat);
  const zb = -T / 2 - 0.034, LENS = [[-0.215, top - 0.19], [-0.215, top - 0.44], [0.045, top - 0.315]], discs = [];
  LENS.forEach(([lx, ly]) => { const ring = new THREE.CylinderGeometry(0.108, 0.108, 0.02, 40, 1, true); ring.rotateX(Math.PI / 2); ring.translate(lx, ly, zb - 0.008); parts.push(ring);
    const ring2 = new THREE.CylinderGeometry(0.108, 0.108, 0.003, 40); ring2.rotateX(Math.PI / 2); ring2.translate(lx, ly, zb + 0.0005); parts.push(ring2);
    const d = new THREE.CircleGeometry(0.087, 40); d.rotateY(Math.PI); d.translate(lx, ly, zb - 0.019); discs.push(d); });
  [[0.285, top - 0.155, 0.04], [0.285, top - 0.41, 0.048]].forEach(([lx, ly, rr]) => { const d = new THREE.CircleGeometry(rr, 28); d.rotateY(Math.PI); d.translate(lx, ly, zb - 0.0005); discs.push(d); });
  const merge2 = (list, withUv) => { const pos = [], nor = []; list.forEach((g) => { const n = g.index ? g.toNonIndexed() : g, a = n.getAttribute('position'), b = n.getAttribute('normal'); for (let i = 0; i < a.count; i++) { pos.push(a.getX(i), a.getY(i), a.getZ(i)); nor.push(b.getX(i), b.getY(i), b.getZ(i)); } g.dispose(); if (n !== g) n.dispose(); });
    const o = own(new THREE.BufferGeometry()); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return o; };
  const bodyG = merge2(parts), lensG = merge2(discs);
  const plateG = own(new THREE.ShapeGeometry(sh, 18)), screenG = own(new THREE.PlaneGeometry(SW, SH)), glassG = own(new THREE.PlaneGeometry(SW, SH));

  const col = (hex) => new THREE.Color(hex);   // sRGB hex -> linear working colour (the shaders output linear, the renderer converts)
  const U = { uLit: { value: 0 }, uSweep: { value: -2 }, uGain: { value: 0.8 }, uLand: { value: new Array(9).fill(0) }, uHall: { value: 0 },
    uBase: { value: col(PAL.base) }, uFrameC: { value: col(PAL.frame) }, uVio: { value: col(PAL.violet) }, uLav: { value: col(PAL.lav) }, uChamp: { value: col(PAL.champ) }, uBezel: { value: col(PAL.bezel) } };
  // a small procedural studio: dark violet room, the chandelier overhead, a violet strip on the left, a lavender edge light on the right, a champagne wash from the hall ahead
  const ENV = `uniform vec3 uBase, uFrameC, uVio, uLav, uChamp, uBezel;
    float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    vec3 envm(vec3 r){ float up=r.y*.5+.5; vec3 e=mix(vec3(.006,.005,.012),vec3(.04,.028,.065),up);
      e+=uChamp*smoothstep(.15,.95,r.y)*.9; e+=uVio*exp(-pow((r.x+.62)/.2,2.))*smoothstep(-.4,.5,r.y)*2.4; e+=uLav*exp(-pow((r.x-.78)/.09,2.))*smoothstep(-.3,.7,r.y)*.95;
      e+=uChamp*exp(-pow((r.z+.85)/.22,2.))*smoothstep(-.4,.5,r.y+.2)*.55; return e; }`;
  const mkFrame = (side) => own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uSide: { value: side }, ...U }, vertexShader: VERT,
    fragmentShader: `uniform float uSide, uLit, uSweep; varying vec3 vW; varying vec3 vN; varying vec3 vP; varying vec3 vLN; ${ENV}
      void main(){ if(vW.y*uSide<0.) discard;
        vec3 n=normalize(vN), v=normalize(cameraPosition-vW);
        float onPlate=step(vP.z,${(-T / 2 - 0.004).toFixed(4)}), back=step(vLN.z,-.5)*(1.-onPlate), rim=1.-max(dot(n,v),0.);
        float gr=(abs(vLN.y)>.5? hh(vec2(floor(vP.x*8.),floor(vP.z*900.))) : hh(vec2(floor((vP.x+vP.z)*900.),floor(vP.y*5.))))-.5;   // fine brushed grain, along the long axis of each face
        n=normalize(n+gr*.07*vec3(n.z,0.,-n.x)+gr*.07*vec3(0.,n.z,0.)*step(.5,abs(vLN.y)));
        vec3 r=reflect(-v,n); float fr=pow(rim,3.);
        vec3 F0=mix(uFrameC*7.,uVio*1.6,.45);                                                     // satin anodised aluminium: dark, violet-tinted
        vec3 spec=envm(r)*(F0+(vec3(.6)-F0)*fr*.35)+uFrameC*(.5+.9*smoothstep(-.6,.9,n.y))*.42;
        vec3 bg=uBase*(.55+.45*smoothstep(-.5,.9,n.y))+envm(mix(r,vec3(0.,1.,0.),.65))*uBase*.9;  // rear Ceramic Shield: frosted, soft
        vec3 c=mix(spec,bg,back);
        c+=uLav*pow(rim,3.)*.07*(1.-back);
        float bt=step(vLN.y,-.5)*step(vP.z,.2); float usb=step(abs(vP.x),.07)*step(abs(vP.z),.018), sp=step(.17,abs(vP.x))*step(abs(vP.x),.4)*(1.-step(.36,length(vec2(fract((abs(vP.x)-.17)/.036)-.5,vP.z/.02))));
        c*=1.-bt*(.92*usb+.8*sp);
        float b=exp(-pow((vP.x*.8+vP.y*.45-uSweep)/.16,2.)); c+=uChamp*b*(.05+.55*dot(spec,vec3(.33)))*(1.-back*.8);   // the champagne highlight that travels across the enclosure
        gl_FragColor=vec4(c*uLit,1.);
        #include <colorspace_fragment>
      }` }));
  const mkBezel = (side) => own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uSide: { value: side }, ...U }, vertexShader: VERT,
    fragmentShader: `uniform float uSide, uLit, uSweep; varying vec3 vW; varying vec3 vN; varying vec3 vP; ${ENV}
      void main(){ if(vW.y*uSide<0.) discard; vec3 n=normalize(vN), v=normalize(cameraPosition-vW); vec3 r=reflect(-v,n); float fr=pow(1.-max(dot(n,v),0.),4.);
        vec3 c=uBezel+envm(r)*(.035+.12*fr); float b=exp(-pow((vP.x*.8+vP.y*.45-uSweep)/.16,2.)); c+=uChamp*b*.05; gl_FragColor=vec4(c*uLit,1.);
        #include <colorspace_fragment>
      }` }));
  const mkScreen = (side) => own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uSide: { value: side }, tScr: { value: tScr }, tGrid: { value: tGrid }, ...U }, vertexShader: VERT,
    fragmentShader: `uniform float uSide, uLit, uGain; uniform float uLand[9]; uniform sampler2D tScr, tGrid; varying vec3 vW; varying vec2 vUv; ${SDF}
      void main(){ if(vW.y*uSide<0.) discard;
        float d=sdr((vUv-.5)*vec2(${SW},${SH}),vec2(${SW / 2},${SH / 2}),${SR}); float aa=fwidth(d); if(d>aa*2.) discard;
        vec3 c=texture2D(tScr,vUv).rgb; float py=(1.-vUv.y)*${CHT.toFixed(1)};
        if(py>${GY0.toFixed(1)}&&py<${GY1.toFixed(1)}){ float gx=vUv.x*3., gy=(py-${GY0.toFixed(1)})/${CELLH.toFixed(1)}; int ci=clamp(int(floor(gx))+int(floor(gy))*3,0,8);
          if(uLand[ci]>.5){ vec2 f=vec2(fract(gx),fract(gy)); c=texture2D(tGrid,vec2((float(ci-(ci/3)*3)+f.x)/3., 1.-(float(ci/3)+f.y)/3.)).rgb; } }
        c*=uGain*(1.-smoothstep(-aa,aa,d)); gl_FragColor=vec4(c*uLit,1.);
        #include <colorspace_fragment>
      }` }));
  // front-glass reflections (additive, over the screen): a soft champagne/violet softbox, plus the travelling highlight
  const mGlass = own(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, uniforms: { uSide: { value: 1 }, ...U }, vertexShader: VERT,
    fragmentShader: `uniform float uLit, uSweep; varying vec3 vW; varying vec3 vN; varying vec2 vUv; ${ENV} ${SDF}
      void main(){ if(vW.y<0.) discard; float d=sdr((vUv-.5)*vec2(${SW},${SH}),vec2(${SW / 2},${SH / 2}),${SR}); if(d>0.) discard;
        vec3 n=normalize(vN), v=normalize(cameraPosition-vW), rr=reflect(-v,n); float fr=pow(1.-max(dot(n,v),0.),3.);
        float g=smoothstep(.15,1.1,vUv.x*.55+vUv.y*.9-.35)*(1.-smoothstep(1.1,1.5,vUv.x*.55+vUv.y*.9));
        float b=exp(-pow(((vUv.x-.5)*.8+(vUv.y-.5)*.45-uSweep)/.13,2.));
        vec3 c=(envm(rr)*(.05+.2*fr)*(.4+g)+uChamp*b*.13+uVio*g*.02)*uLit; gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  const mLens = own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U }, vertexShader: VERT,
    fragmentShader: `uniform float uLit; varying vec3 vW; varying vec3 vN; varying vec3 vP; ${ENV}
      void main(){ vec3 n=normalize(vN), v=normalize(cameraPosition-vW), r=reflect(-v,n); float rim=1.-abs(dot(n,v)); float rad=length(vP.xy-vec2(vP.x>.2?.285:(vP.x>-.1?.045:-.215),0.));
        vec3 c=vec3(.003,.004,.01)+envm(r)*.22*(.3+rim)+uVio*pow(rim,2.)*.25;
        if(vP.x>.2){ c=vP.y>${(top - 0.28).toFixed(3)}? vec3(.5,.42,.3)*.45+envm(r)*.2 : vec3(.004,.004,.006)+envm(r)*.12; }
        gl_FragColor=vec4(c*uLit,1.);
        #include <colorspace_fragment>
      }` }));

  // ---- two copies (real + mirrored for the polished floor); the mirrored parts discard anything above the floor, the real parts anything below it (the phone rises out of the floor)
  const mk = (side, grp) => { const b = new THREE.Mesh(bodyG, mkFrame(side)), pl = new THREE.Mesh(plateG, mkBezel(side)), s = new THREE.Mesh(screenG, mkScreen(side)); pl.position.z = T / 2 + 0.0004; s.position.z = T / 2 + 0.001; grp.add(b, pl, s); return { b, s }; };
  const real = new THREE.Group(), mirr = new THREE.Group(); mk(1, real); mk(-1, mirr);
  const glass = new THREE.Mesh(glassG, mGlass); glass.position.z = T / 2 + 0.012; glass.renderOrder = 4; real.add(glass);
  real.add(new THREE.Mesh(lensG, mLens));
  real.scale.setScalar(S); mirr.scale.set(S, -S, S); real.visible = mirr.visible = false; parent.add(real, mirr);

  // ---- contact shadow: soft dark ellipse on the floor under the phone
  const shG = own(new THREE.CircleGeometry(1, 32)); shG.rotateX(-Math.PI / 2);
  const shM = own(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float a=exp(-dot(vU,vU)*3.2)*uA; gl_FragColor=vec4(0.,0.,0.,a); }' }));
  const shadow = new THREE.Mesh(shG, shM); shadow.scale.set(1.7 * S / 1.75, 1, 1.1 * S / 1.75); shadow.position.y = 0.012; shadow.renderOrder = 2; shadow.visible = false; parent.add(shadow);

  // ---- nine creatives: one InstancedMesh (+ a mirrored twin sharing the matrices). Thin box: front = the creative, edges = champagne glass that fades out at landing.
  const cardG = own(new THREE.BoxGeometry(1, 1.25, 0.035));
  const cardMat = (side, k) => own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uSide: { value: side }, tGrid: { value: tGrid }, uCell: { value: k }, uTT: { value: 0 }, ...U, ...fogU }, vertexShader: VERT,
    fragmentShader: `uniform float uSide, uHall, uGain; uniform sampler2D tGrid; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; varying vec3 vLN; varying vec2 vUv; varying float vCell; varying float vT;
      void main(){ if(vW.y*uSide<0.) discard;
        float cell=floor(vCell+.5); vec2 e=min(vUv,1.-vUv); float ed=min(e.x*1.,e.y*1.25);
        float glow=smoothstep(0.,.15,vT)*(1.-smoothstep(.82,1.,vT));
        vec3 c;
        if(vLN.z>.5){ c=texture2D(tGrid,vec2((mod(cell,3.)+vUv.x)/3.,1.-(floor(cell/3.)+1.-vUv.y)/3.)).rgb*uGain*mix(uHall,1.,smoothstep(.5,1.,vT)); c+=${CH}*glow*.55*(1.-smoothstep(.0,.03,ed)); }
        else c=${CH}*mix(.04,.5,glow)+vec3(.01);
        float d=distance(vW,cameraPosition); c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)*.94);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  // nine thin boxes (+ nine in a mirrored group for the floor). Plain meshes on purpose: per-object matrices are the cheap path in this renderer (instancing + uniform/buffer updates stalled in software GL).
  const cards = new THREE.Group(), cardsM = new THREE.Group(); cardsM.scale.y = -1; cards.visible = cardsM.visible = false;
  const cm = Array.from({ length: 9 }, (_, k) => { const a = new THREE.Mesh(cardG, cardMat(1, k)), b = new THREE.Mesh(cardG, cardMat(-1, k)); a.frustumCulled = b.frustumCulled = false; cards.add(a); cardsM.add(b); return [a, b]; });
  cardParent.add(cards, cardsM);

  // ---- per-frame update: pure function of the choreography values
  const tmp = new THREE.Object3D(), a = new THREE.Vector3(), b = new THREE.Vector3(), p1 = new THREE.Vector3(), e = new THREE.Euler();
  const cellLocal = (i) => { const c = i % 3, r = (i / 3) | 0; return new THREE.Vector3(((c + 0.5) * CELLW / CW - 0.5) * SW, (0.5 - (GY0 + (r + 0.5) * CELLH) / CHT) * SH, T / 2 + 0.001); };
  const END = Array.from({ length: 9 }, (_, i) => cellLocal(i));
  const CWID = (CELLW / CW) * SW * S;          // card size at landing (world)
  function update(o, panels, lit) { // o: {rise, conv, sweep, ring, hall}; panels: [{m,h}] already placed this frame
    const lo = -(BH * S / 2 + 0.3), hi = (o.top || 0) + BH * S / 2 + 0.1, py = lo + (hi - lo) * (1 - Math.pow(1 - o.rise, 3)), yaw = -0.62 * (1 - sm(0.05, 0.92, o.conv)) * (o.rise > 0 ? 1 : 0) + DBG;   // emerges at a gentle three-quarter angle, then turns square to the visitor as the grid fills
    real.visible = mirr.visible = o.rise > 0.001; shadow.visible = o.rise > 0.001; shM.uniforms.uA.value = 0.55 * sm(0.35, 1, o.rise);
    real.position.set(0, py, 0); real.rotation.y = yaw; mirr.position.set(0, -py, 0); mirr.rotation.y = yaw; shadow.position.x = 0; shadow.position.y = (o.top || 0) + 0.012;
    U.uLit.value = lit; U.uSweep.value = o.sweep > 0 ? -1.4 + 2.8 * o.sweep : -1.4 + 2.8 * sm(0.25, 1, o.rise); /* one champagne pass while it emerges, one more at the very end */ U.uHall.value = o.hall; U.uGain.value = 0.8;
    const cardsOn = state.ready && o.hall > 0.5; cards.visible = cardsM.visible = cardsOn; if (!cardsOn) return;
    real.updateWorldMatrix(true, true);
    for (let k = 0; k < 9; k++) {
      const t = sm(0, 1, Math.min(1, Math.max(0, (o.conv * 1.06 - RANK[k] * 0.062) / 0.46))); U.uLand.value[k] = t >= 1 ? 1 : 0; cm[k][0].material.uniforms.uTT.value = cm[k][1].material.uniforms.uTT.value = t;
      const pn = panels[PANEL[k]]; pn.m.updateWorldMatrix(true, false); const og = pn.org && pn.org[ORD[k]]; if (og) a.set(og[0], og[1], og[2]); else a.set((LOC[k][0]) * 1.0, pn.h * LOC[k][1], 0.045); a.applyMatrix4(pn.m.matrixWorld);       // start: flush on its display
      b.copy(END[k]).applyMatrix4(real.matrixWorld); b.z += 0.0125 + 0.006;                                                                                     // end: its grid cell on the phone
      if (t >= 1) { tmp.position.copy(b); tmp.scale.setScalar(0); }
      else {
        const side = k % 3 === 0 ? -1 : k % 3 === 2 ? 1 : (((k / 3) | 0) % 2 ? 1 : -1);
        p1.set(b.x + side * 4.2, b.y + 1.6 + (k % 3) * 0.5, b.z + 4.5);                                                                                          // swings out around the phone, then in from the front
        const u = 1 - t; tmp.position.set(u * u * a.x + 2 * u * t * p1.x + t * t * b.x, u * u * a.y + 2 * u * t * p1.y + t * t * b.y, u * u * a.z + 2 * u * t * p1.z + t * t * b.z);
        const wob = Math.sin(Math.PI * t), s0 = pn.cs || 1, s1 = CWID; const sc0 = (s0 + (s1 - s0) * t) * (1 + 0.16 * wob);
        e.set(-0.1 * wob, (pn.m.rotation.y) * (1 - t) + yaw * t, (k % 2 ? 1 : -1) * 0.12 * wob); tmp.quaternion.setFromEuler(e); tmp.scale.setScalar(sc0);
        tmp.scale.z = 1 * (0.6 + 0.4 * (1 - t));
      }
      if (t >= 1) { tmp.quaternion.setFromEuler(e.set(0, yaw, 0)); }
      cm[k][0].position.copy(tmp.position); cm[k][1].position.copy(tmp.position); cm[k][0].quaternion.copy(tmp.quaternion); cm[k][1].quaternion.copy(tmp.quaternion); cm[k][0].scale.copy(tmp.scale); cm[k][1].scale.copy(tmp.scale);
    }
  }
  // compile every program and upload both textures once, up front, so nothing hitches when the phone first comes into view
  function prepare(renderer, scene, camera) { const v = [real, mirr, shadow, cards, cardsM], was = v.map((o) => o.visible); v.forEach((o) => { o.visible = true; }); renderer.initTexture(tScr); renderer.initTexture(tGrid); renderer.compile(scene, camera); v.forEach((o, i) => { o.visible = was[i]; }); }
  return { update, prepare, startLoading, get ready() { return state.ready; }, dispose() { gone = true; } };
}
