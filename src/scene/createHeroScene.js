import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import GUI from 'lil-gui';
import PATHS from './icon-paths.json';

export function createHeroScene({ hero, canvasHost, copyEl, navEl, panel, tuneBtn }) {
/* ---------- config: single source of truth, copied out as JSON ---------- */
const LOW = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEFAULTS = {
  "mode": "dark",
  "layout": "side",
  "palette": "brand",
  "speed": 1,
  "iconCount": 11,
  "iconSize": 1,
  "spinSpeed": 1,
  "floatAmp": 0.16,
  "rInner": 1.96,
  "rMiddle": 2.6,
  "rOuter": 3.35,
  "inclination": 1.91,
  "orbitSpeed": 1.5,
  "laptopScale": 0.7,
  "cameraDistance": 15.3,
  "mouse": 2,
  "particles": 2000,
  "particleBrightness": 0.8,
  "trailBrightness": 1.35,
  "glow": 1.5,
  "bgLight": "#403659",
  "bgDark": "#1c1528",
  "coins": false
}
const CFG = {...DEFAULTS, ...(LOW ? {iconCount:9, particles:420} : {})};
let playing = true;

const DEG = Math.PI/180;
const clamp = (v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const seg = (t,a,b)=>clamp((t-a)/(b-a));
const ease3 = t=>1-Math.pow(1-t,3);
const damp = (a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const rnd = (a,b)=>a+Math.random()*(b-a);

const canvas = document.createElement('canvas'); canvas.id = 'gl'; canvas.setAttribute('aria-hidden','true'); canvasHost.appendChild(canvas);
const ac = new AbortController(), signal = ac.signal;
let raf = 0, disposed = false, heroIO = null, heroRO = null, gui = null;
let disposeScene = ()=>{};

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'high-performance'});
  if (!renderer.getContext()) throw new Error('no gl');
} catch (e) { renderer = null; document.body.classList.add('nogl'); }

if (renderer) {
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, LOW?1.5:1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 80);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

/* ---------- background: transparent, so the page-level Aero Shards background shows through.
   The glow and vignette that used to be painted here now live in hero.css. ---------- */
let cw = 1, ch = 1, sideLayout = true, narrow = false;
function drawBg(){
  document.documentElement.style.setProperty('--bg', CFG.mode==='dark'?CFG.bgDark:CFG.bgLight);
}

/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0xf4efff, 0x7d68b8, 1); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(-4,6,7); scene.add(key);
const rim = new THREE.DirectionalLight(0xb08cff, 2.4); rim.position.set(4,3,-6); scene.add(rim);
const fill = new THREE.PointLight(0xc9b4ff, 5, 14, 2); fill.position.set(2.6,1.8,3.6); scene.add(fill);
const LIGHT = {
  light:{hemi:1.1,key:2.2,rim:2,fill:5,screen:2.2,env:1},
  dark:{hemi:.3,key:1.4,rim:4.5,fill:6,screen:4,env:.45}
};

/* ---------- laptop ----------
   Swap point: any builder returning {group, lid, screen, screenAnchor} works.
   A GLB version loads the model, finds its screen mesh, and adds an Object3D
   anchor at the screen centre (local +z = screen normal). Nothing else changes. */
function buildProceduralLaptop(){
  const g = new THREE.Group();
  const alu = new THREE.MeshPhysicalMaterial({color:0xd9d7df, metalness:.85, roughness:.3, clearcoat:.35, clearcoatRoughness:.25});
  const W = 2.6, D = 1.8, T = .09;
  const base = new THREE.Mesh(new RoundedBoxGeometry(W,T,D,4,.035), alu); base.position.y = T/2; g.add(base);
  const well = new THREE.Mesh(new THREE.PlaneGeometry(2.22,.88), new THREE.MeshStandardMaterial({color:0x121016, roughness:.8}));
  well.rotation.x = -Math.PI/2; well.position.set(0,T+.0008,-.36); g.add(well);
  const unit = 2.16/14, gap = .022;
  const rows = [
    {h:.5, w:Array(14).fill(1)}, {h:1, w:Array(14).fill(1)},
    {h:1, w:[1.5,...Array(11).fill(1),1.5]}, {h:1, w:[1.75,...Array(10).fill(1),2.25]},
    {h:1, w:[2.25,...Array(10).fill(1),1.75]}, {h:1, w:[1,1,1,1.25,5.5,1.25,1,1,1]}];
  const n = rows.reduce((s,r)=>s+r.w.length,0);
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(1,1,1,2,.2),
    new THREE.MeshStandardMaterial({color:0x1d1b23, roughness:.55, metalness:.15}), n);
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Quaternion();
  let z = -.79, i = 0;
  for (const r of rows){ const dz = r.h*unit; let x = -1.08;
    for (const w of r.w){ const wx = w*unit; p.set(x+wx/2, T+.008, z+dz/2); s.set(wx-gap,.02,dz-gap); m.compose(p,q,s); keys.setMatrixAt(i++, m); x += wx; }
    z += dz; }
  g.add(keys);
  const pad = new THREE.Mesh(new RoundedBoxGeometry(1,.006,.56,2,.003), new THREE.MeshPhysicalMaterial({color:0xcfcdd6, metalness:.7, roughness:.42, clearcoat:.5}));
  pad.position.set(0,T,.47); g.add(pad);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.3,20), new THREE.MeshStandardMaterial({color:0x3a3842, metalness:.8, roughness:.35}));
  hinge.rotation.z = Math.PI/2; hinge.position.set(0,T+.01,-D/2+.03); g.add(hinge);
  const lid = new THREE.Group(); lid.position.set(0,T+.01,-D/2+.03); lid.rotation.x = -.2; g.add(lid);
  const shell = new THREE.Mesh(new RoundedBoxGeometry(W,1.72,.045,4,.02), alu); shell.position.set(0,.86,-.0225); lid.add(shell);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(W-.04,1.68), new THREE.MeshPhysicalMaterial({color:0x08070b, roughness:.12, clearcoat:1}));
  bezel.position.set(0,.86,.001); lid.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.42,1.465), new THREE.MeshBasicMaterial({toneMapped:false}));
  screen.position.set(0,.9,.002); lid.add(screen);
  const screenAnchor = new THREE.Object3D(); screenAnchor.position.set(0,.9,.06); lid.add(screenAnchor);
  return {group:g, lid, screen, screenAnchor};
}
const laptop = buildProceduralLaptop();
const rig = new THREE.Group(); rig.add(laptop.group); scene.add(rig);
const screenLight = new THREE.PointLight(0xd8c8ff, 2.2, 3.5, 2); screenLight.position.set(0,.45,.7); laptop.lid.add(screenLight);

/* screen: the pixel mark assembles from rising pixels, holds, then scatters */
const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 620;
const sctx = sc.getContext('2d');
const screenTex = new THREE.CanvasTexture(sc); screenTex.colorSpace = THREE.SRGBColorSpace;
screenTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
laptop.screen.material.map = screenTex; laptop.screen.material.needsUpdate = true;
const MARK = ['1110','1001','1001','1110','1000','1000'];
const cells = [];
MARK.forEach((row,r)=>[...row].forEach((v,c)=>{ if(v==='1') cells.push({r,c,sx:Math.random(),sy:Math.random(),d:Math.random()}); }));
function drawScreen(t){
  const c = sctx, w = 1024, h = 620, dark = CFG.mode==='dark';
  let g = c.createLinearGradient(0,0,0,h);
  g.addColorStop(0, dark?'#170c2e':'#f1ebff'); g.addColorStop(1, dark?'#3b2279':'#b8a0f6');
  c.fillStyle = g; c.fillRect(0,0,w,h);
  g = c.createRadialGradient(w/2,h*1.08,10,w/2,h*1.08,h);
  g.addColorStop(0, dark?'rgba(190,150,255,.75)':'rgba(255,255,255,.95)'); g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0,0,w,h);
  for (let y=17; y<h; y+=34) for (let x=17; x<w; x+=34){
    const nv = Math.sin(x*.013+t*.9)*Math.cos(y*.017-t*.6);
    if (nv>.55){ c.fillStyle = dark?`rgba(200,170,255,${(nv-.55)*.9})`:`rgba(110,70,220,${(nv-.55)*.4})`; c.fillRect(x-5,y-5,10,10); }
  }
  const ph = (t%9)/9, cs = 30, gp = 6, mw = 4*(cs+gp)-gp, mh = 6*(cs+gp)-gp, ox = w/2-mw/2, oy = h*.36-mh/2;
  for (const p of cells){
    const tx = ox+p.c*(cs+gp), ty = oy+p.r*(cs+gp);
    const gIn = ease3(clamp((ph-p.d*.12)/.3)), gOut = clamp((ph-.78-p.d*.08)/.14);
    let x, y, a;
    if (gOut>0){ const e = gOut*gOut; x = tx+(p.sx-.5)*260*e; y = ty+(-90-p.sy*120-ty)*e; a = 1-gOut; }
    else { const fx = p.sx*w, fy = h+40+p.sy*120; x = fx+(tx-fx)*gIn; y = fy+(ty-fy)*gIn; a = gIn; }
    c.fillStyle = dark?`rgba(238,228,255,${a})`:`rgba(91,47,224,${a})`;
    c.beginPath(); c.roundRect(x,y,cs,cs,5); c.fill();
  }
  const wa = clamp((ph-.36)/.08)*(1-clamp((ph-.76)/.06));
  c.font = '600 66px "Instrument Sans", system-ui, sans-serif'; c.textAlign = 'center';
  c.fillStyle = dark?`rgba(243,238,255,${wa})`:`rgba(27,17,48,${wa})`;
  c.fillText('hello pixel', w/2, oy+mh+96);
  screenTex.needsUpdate = true;
}

/* soft contact shadow, drawn once */
const shc = document.createElement('canvas'); shc.width = shc.height = 256;
{ const c = shc.getContext('2d'), g = c.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,'rgba(40,18,90,.55)'); g.addColorStop(.55,'rgba(40,18,90,.18)'); g.addColorStop(1,'rgba(40,18,90,0)');
  c.fillStyle = g; c.fillRect(0,0,256,256); }
const shadowMat = new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shc), transparent:true, depthWrite:false, toneMapped:false});
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1,1), shadowMat);
shadow.rotation.x = -Math.PI/2; shadow.position.set(0,-.03,-.1); scene.add(shadow);

/* glow halo at the base of the screen (stands in for bloom) */
const glc = document.createElement('canvas'); glc.width = glc.height = 128;
{ const c = glc.getContext('2d'), g = c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.3,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0,0,128,128); }
const glowTex = new THREE.CanvasTexture(glc);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, color:0xcdb6ff, blending:THREE.AdditiveBlending, depthWrite:false, transparent:true}));
halo.renderOrder = 9; scene.add(halo);

/* ---------- icons ---------- */
const LAYERS = [
  {key:'rInner',  ecc:.8,  tilt:13,  node:18,  period:22, size:.34, bob:.6,  y:.78, start:.4,  par:.08},
  {key:'rMiddle', ecc:.78, tilt:-15, node:-28, period:30, size:.44, bob:.85, y:.86, start:1.7, par:.16},
  {key:'rOuter',  ecc:.74, tilt:8,   node:52,  period:38, size:.58, bob:1,   y:.8,  start:2.9, par:.28}];
const DEFS = [
  {id:'instagram', layer:2, bg:'ig',      body:'#c7368f'},
  {id:'youtube',   layer:2, bg:'#ff0033', body:'#e0002c'},
  {id:'tiktok',    layer:2, bg:'#141218', body:'#1b1920'},
  {id:'facebook',  layer:1, bg:'#0866ff', body:'#075ee8'},
  {id:'linkedin',  layer:1, bg:'#0a66c2', body:'#095cad'},
  {id:'x',         layer:1, bg:'#111114', body:'#18181c'},
  {id:'pinterest', layer:1, bg:'#e60023', body:'#cf0020'},
  {id:'heart',  layer:0, gen:true}, {id:'chart', layer:0, gen:true},
  {id:'play',   layer:0, gen:true}, {id:'globe', layer:0, gen:true}];
const PRIORITY = ['instagram','youtube','tiktok','facebook','linkedin','x','heart','chart','pinterest','play','globe'];

function drawGlyph(c, id, brand){
  c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
  if (PATHS[id]){
    const p = new Path2D(PATHS[id]);
    if (id==='tiktok' && brand){
      c.save(); c.translate(-.55,-.45); c.fillStyle = '#25f4ee'; c.fill(p); c.restore();
      c.save(); c.translate(.55,.45); c.fillStyle = '#fe2c55'; c.fill(p); c.restore();
      c.fillStyle = '#fff';
    }
    c.fill(p); return;
  }
  if (id==='linkedin'){
    c.fillRect(3.4,9,3.8,11.5); c.beginPath(); c.arc(5.3,5.3,2.2,0,7); c.fill();
    c.fill(new Path2D('M9.6 9h3.6v1.6c.6-1 1.8-1.9 3.6-1.9 2.8 0 4.4 1.9 4.4 5.3v6.5h-3.8v-5.9c0-1.6-.6-2.6-2-2.6-1.4 0-2.2 1-2.2 2.6v5.9H9.6z'));
  } else if (id==='heart'){
    c.fill(new Path2D('M12 21s-7.5-4.6-9.6-9.3C1 8.4 3 4.8 6.6 4.8c2.1 0 3.5 1.2 5.4 3.2 1.9-2 3.3-3.2 5.4-3.2 3.6 0 5.6 3.6 4.2 6.9C19.5 16.4 12 21 12 21z'));
  } else if (id==='play'){
    c.fill(new Path2D('M8 5.5v13c0 .8.9 1.3 1.6.8l10-6.5c.6-.4.6-1.2 0-1.6l-10-6.5C8.9 4.2 8 4.7 8 5.5z'));
  } else if (id==='chart'){
    c.fillRect(3,15,3.2,6); c.fillRect(8.2,12,3.2,9); c.fillRect(13.4,13.5,3.2,7.5); c.fillRect(18.6,9.5,3.2,11.5);
    c.lineWidth = 1.8; c.beginPath(); c.moveTo(3,10.5); c.lineTo(8.5,6.5); c.lineTo(13.5,8.5); c.lineTo(20.6,3.2); c.stroke();
    c.beginPath(); c.moveTo(16.8,3); c.lineTo(20.8,3); c.lineTo(20.8,7); c.stroke();
  } else if (id==='globe'){
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(12,12,9,0,7); c.stroke();
    c.beginPath(); c.ellipse(12,12,4,9,0,0,7); c.stroke();
    c.beginPath(); c.moveTo(3,12); c.lineTo(21,12); c.stroke();
    c.beginPath(); c.moveTo(4.6,7.3); c.quadraticCurveTo(12,9.2,19.4,7.3); c.stroke();
    c.beginPath(); c.moveTo(4.6,16.7); c.quadraticCurveTo(12,14.8,19.4,16.7); c.stroke();
  }
}
function drawFace(ic){
  const c = ic.cv.getContext('2d'), S = 256, d = ic.d, lav = CFG.palette==='lavender';
  let f;
  if (lav || d.gen){ f = c.createLinearGradient(0,0,S,S); f.addColorStop(0, lav?'#b49bff':'#9b7aff'); f.addColorStop(1, lav?'#7a52f0':'#6034e4'); }
  else if (d.bg==='ig'){ f = c.createRadialGradient(S*.3,S*1.07,0,S*.3,S*1.07,S*1.35);
    [[0,'#fdf497'],[.05,'#fdf497'],[.45,'#fd5949'],[.6,'#d6249f'],[.9,'#285aeb']].forEach(([o,k])=>f.addColorStop(o,k)); }
  else f = d.bg;
  c.fillStyle = f; c.fillRect(0,0,S,S);
  const gl = c.createLinearGradient(0,0,0,S);
  gl.addColorStop(0,'rgba(255,255,255,.3)'); gl.addColorStop(.45,'rgba(255,255,255,.04)'); gl.addColorStop(1,'rgba(0,0,0,.12)');
  c.fillStyle = gl; c.fillRect(0,0,S,S);
  const k = S*.54/24, o = (S-24*k)/2;
  c.save(); c.translate(o,o); c.scale(k,k); drawGlyph(c, d.id, !lav); c.restore();
  ic.tex.needsUpdate = true;
  ic.mb.color.set(lav ? '#8c68f2' : d.gen ? '#7550ea' : d.body);
}

const tile = new THREE.Shape();
{ const h = .5, r = .24;
  tile.moveTo(-h+r,-h); tile.lineTo(h-r,-h); tile.absarc(h-r,-h+r,r,-Math.PI/2,0);
  tile.lineTo(h,h-r); tile.absarc(h-r,h-r,r,0,Math.PI/2); tile.lineTo(-h+r,h);
  tile.absarc(-h+r,h-r,r,Math.PI/2,Math.PI); tile.lineTo(-h,-h+r); tile.absarc(-h+r,-h+r,r,Math.PI,Math.PI*1.5); }
const bodyGeo = new THREE.ExtrudeGeometry(tile,{depth:.14, bevelEnabled:true, bevelThickness:.05, bevelSize:.045, bevelSegments:5, curveSegments:14});
bodyGeo.translate(0,0,-.07);
const faceGeo = new THREE.ShapeGeometry(tile, 14);
{ const pos = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
  for (let i=0;i<uv.count;i++) uv.setXY(i, pos.getX(i)+.5, pos.getY(i)+.5); }

const layerGroups = LAYERS.map(()=>{ const g = new THREE.Group(); scene.add(g); return g; });
const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const icons = DEFS.map(d=>{
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  const mb = new THREE.MeshPhysicalMaterial({roughness:.34, metalness:0, clearcoat:.7, clearcoatRoughness:.14, envMapIntensity:.45, transparent:true});
  const mf = new THREE.MeshPhysicalMaterial({map:tex, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:.32, roughness:.3, clearcoat:.8, clearcoatRoughness:.1, envMapIntensity:.4, transparent:true});
  const root = new THREE.Group(), spin = new THREE.Group(); root.add(spin);
  const face = new THREE.Mesh(faceGeo, mf); face.position.z = .1215;
  const back = new THREE.Mesh(faceGeo, mf); back.position.z = -.1215; back.rotation.y = Math.PI;
  spin.add(new THREE.Mesh(bodyGeo, mb), face, back);
  layerGroups[d.layer].add(root);
  const ic = {d, cv, tex, mb, mf, root, spin, order:PRIORITY.indexOf(d.id),
    ph:rnd(0,6.28), ph2:rnd(0,6.28), ph3:rnd(0,6.28), spinW:rnd(.7,1.3)*(Math.random()<.5?-1:1),
    rockAmp:rnd(5,12)*DEG, rockW:rnd(.45,.8), bobW:rnd(.55,1), tiltJ:rnd(-4,4), jit:rnd(-.12,.12),
    base:0, target:0, sa:0, want:true, alpha:0, off:new THREE.Vector3(), offT:new THREE.Vector3()};
  drawFace(ic);
  return ic;
});
function assignOrbits(snap){
  const shown = new Set(PRIORITY.slice(0, CFG.iconCount)), per = [[],[],[]];
  icons.forEach(ic=>{ ic.want = shown.has(ic.d.id); if (ic.want) per[ic.d.layer].push(ic); });
  per.forEach((list,l)=>list.forEach((ic,k)=>{ ic.target = LAYERS[l].start + k*2*Math.PI/list.length + ic.jit; if (snap) ic.base = ic.target; }));
}
assignOrbits(true);

/* ---------- light trails ---------- */
const ringVS = `varying float vU; varying float vF;
void main(){ vU=uv.x; vec4 mv=modelViewMatrix*vec4(position,1.0); vec3 n=normalize(normalMatrix*normal);
 vF=abs(dot(n,normalize(-mv.xyz))); gl_Position=projectionMatrix*mv; }`;
const ringFS = `uniform float uTime,uSpeed,uOff,uBright,uIntro,uPow,uAmp; uniform vec3 uColor; varying float vU; varying float vF;
void main(){
 float prof=pow(vF,uPow);
 float d=fract(vU-uTime*uSpeed+uOff);
 float head=pow(smoothstep(.78,1.,d),5.)*2.4;
 float d2=fract(vU-uTime*uSpeed*.61+uOff+.5);
 float head2=pow(smoothstep(.87,1.,d2),5.)*1.2;
 float base=.4+.16*sin(vU*37.7+uTime*.7);
 float draw=1.-smoothstep(uIntro-.06,uIntro,vU);
 gl_FragColor=vec4(uColor,clamp(prof*(base+head+head2)*uBright*uAmp*draw,0.,1.));
 #include <colorspace_fragment>
}`;
const RINGS = [
  {a:4.2,  e:.86, tilt:12,  node:-6, roll:-7, y:.78, speed:.045, off:0,  amp:1},
  {a:3.4,  e:.84, tilt:-9,  node:20, roll:9,  y:.92, speed:.06,  off:.4, amp:.8},
  {a:5.15, e:.8,  tilt:17,  node:35, roll:3,  y:.62, speed:.035, off:.7, amp:.5}];
const ringGroup = new THREE.Group(); scene.add(ringGroup);
const ringMats = [];
for (const R of RINGS){
  const pts = [];
  for (let i=0;i<256;i++){ const t = i/256*Math.PI*2; pts.push(new THREE.Vector3(R.a*Math.cos(t),0,R.a*R.e*Math.sin(t))); }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const g = new THREE.Group(); g.position.y = R.y; g.rotation.set(R.tilt*DEG, R.node*DEG, R.roll*DEG, 'YXZ');
  for (const [rad,pw,amp] of [[.011,.8,1],[.075,2.4,.32]]){
    const mat = new THREE.ShaderMaterial({vertexShader:ringVS, fragmentShader:ringFS, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
      uniforms:{uTime:{value:0},uSpeed:{value:R.speed},uOff:{value:R.off},uBright:{value:1},uIntro:{value:0},uPow:{value:pw},uAmp:{value:amp*R.amp},uColor:{value:new THREE.Color()}}});
    mat.userData = {glow:amp<1, amp:amp*R.amp};
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 480, rad, rad<.02?6:10, true), mat);
    mesh.renderOrder = 10; g.add(mesh); ringMats.push(mat);
  }
  ringGroup.add(g);
}

/* ---------- particles ---------- */
const MAXP = 2000;
const dustGeo = new THREE.BufferGeometry();
{ const pos = new Float32Array(MAXP*3), seed = new Float32Array(MAXP), size = new Float32Array(MAXP), type = new Float32Array(MAXP);
  for (let i=0;i<MAXP;i++){
    pos[i*3] = rnd(-7.5,7.5); pos[i*3+1] = rnd(-4,4); pos[i*3+2] = rnd(-6,4.5);
    seed[i] = Math.random(); const r = Math.random();
    type[i] = r<.28?1:0; size[i] = r<.28 ? rnd(2,4) : r>.95 ? rnd(10,18) : rnd(2,6.5);
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed,1));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(size,1));
  dustGeo.setAttribute('aType', new THREE.BufferAttribute(type,1)); }
const dustMat = new THREE.ShaderMaterial({transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  uniforms:{uTime:{value:0},uPx:{value:1},uBright:{value:1},uIntro:{value:0},uFade:{value:1},uA:{value:new THREE.Color()},uB:{value:new THREE.Color()}},
  vertexShader:`uniform float uTime,uPx,uBright,uIntro,uFade; uniform vec3 uA,uB;
  attribute float aSeed,aSize,aType; varying float vA; varying float vT; varying vec3 vC;
  void main(){ vec3 p=position; float s=aSeed;
   float yy=mod(p.y+uTime*(.03+.05*fract(s*7.3))+4.,8.)-4.;
   float edge=smoothstep(-4.,-3.,yy)*smoothstep(4.,3.,yy);
   p.y=yy+.7; p.x+=sin(uTime*.27+s*20.)*.2; p.z+=cos(uTime*.23+s*13.)*.2;
   vec4 mv=modelViewMatrix*vec4(p,1.);
   gl_PointSize=aSize*uPx*(11./max(.5,-mv.z));
   float tw=.55+.45*sin(uTime*(.7+fract(s*5.1)*1.6)+s*40.);
   vA=tw*edge*uBright*uIntro*uFade*(aSize>9.?.28:1.); vT=aType; vC=mix(uA,uB,fract(s*3.1));
   gl_Position=projectionMatrix*mv; }`,
  fragmentShader:`varying float vA; varying float vT; varying vec3 vC;
  void main(){ vec2 c=gl_PointCoord-.5; float a;
   if(vT>.5){ vec2 q=abs(c); a=1.-smoothstep(.3,.5,max(q.x,q.y)); } else { a=exp(-dot(c,c)*26.); }
   gl_FragColor=vec4(vC,a*vA);
   #include <colorspace_fragment>
  }`});
const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; dust.renderOrder = 11; scene.add(dust);

const NE = LOW?70:150;
const emGeo = new THREE.BufferGeometry();
{ const r = new Float32Array(NE*4); for (let i=0;i<r.length;i++) r[i] = Math.random();
  emGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NE*3),3));
  emGeo.setAttribute('aR', new THREE.BufferAttribute(r,4)); }
const emMat = new THREE.ShaderMaterial({transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  uniforms:{uTime:{value:0},uPx:{value:1},uIntro:{value:0},uFade:{value:1},uBright:{value:1},uO:{value:new THREE.Vector3()},uR:{value:new THREE.Vector3()},uU:{value:new THREE.Vector3()},uN:{value:new THREE.Vector3()},uA:{value:new THREE.Color()},uB:{value:new THREE.Color()}},
  vertexShader:`uniform float uTime,uPx,uIntro,uFade,uBright; uniform vec3 uO,uR,uU,uN,uA,uB;
  attribute vec4 aR; varying float vA; varying vec3 vC;
  void main(){ float life=3.+aR.x*3.5; float age=fract(uTime/life+aR.y);
   vec3 start=uO+uR*((aR.z-.5)*2.1)+uU*((aR.w-.5)*1.2)+uN*.04;
   vec3 dir=normalize(uN*(.7+aR.x*.6)+uU*(.35+aR.w*.7)+uR*((aR.z-.5)*1.4));
   vec3 p=start+dir*age*(1.+aR.w*2.4)+vec3(0.,age*age*.4,0.);
   vec4 mv=viewMatrix*vec4(p,1.);
   gl_PointSize=(2.5+aR.x*3.5)*uPx*(11./max(.5,-mv.z));
   vA=pow(sin(3.14159*age),1.5)*uIntro*uFade*uBright; vC=mix(uA,uB,aR.z);
   gl_Position=projectionMatrix*mv; }`,
  fragmentShader:`varying float vA; varying vec3 vC;
  void main(){ vec2 q=abs(gl_PointCoord-.5); float a=1.-smoothstep(.32,.5,max(q.x,q.y));
   gl_FragColor=vec4(vC,a*vA);
   #include <colorspace_fragment>
  }`});
const emit = new THREE.Points(emGeo, emMat); emit.frustumCulled = false; emit.renderOrder = 11; scene.add(emit);

const NS = LOW?8:14;
const spheres = new THREE.InstancedMesh(new THREE.SphereGeometry(1,20,14), new THREE.MeshPhysicalMaterial({color:0xb294ff, roughness:.18, metalness:.1, clearcoat:1, clearcoatRoughness:.1}), NS);
const sphD = Array.from({length:NS},()=>({a:rnd(0,6.28), r:rnd(2.1,4.1), y:rnd(-.2,2.6), s:rnd(.03,.085), w:rnd(.04,.09)*(Math.random()<.5?-1:1), ph:rnd(0,6.28)}));
scene.add(spheres);

const NF = LOW?0:16;
const frags = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0), new THREE.MeshPhysicalMaterial({color:0xefe6ff, roughness:.08, metalness:.1, clearcoat:1, transparent:true, opacity:.55, flatShading:true}), Math.max(NF,1));
const frD = Array.from({length:NF},()=>({x:rnd(-3,6.5), y:rnd(-1,3), z:rnd(-4,2.5), s:rnd(.035,.075), w:rnd(.2,.6), ph:rnd(0,6.28)}));
frags.count = NF; scene.add(frags);

const NC = 7;
const coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,.14,40), new THREE.MeshPhysicalMaterial({color:0xf1c35a, metalness:1, roughness:.26, clearcoat:.6}), NC);
scene.add(coins);
let coinsK = 0;

/* ---------- look ---------- */
function applyLook(){
  const dark = CFG.mode==='dark';
  document.body.dataset.mode = CFG.mode;
  drawBg();
  for (const m of ringMats) m.uniforms.uColor.value.set(m.userData.glow ? (dark?'#8f6bff':'#b99cff') : (dark?'#efe6ff':'#ffffff'));
  dustMat.uniforms.uA.value.set('#ffffff'); dustMat.uniforms.uB.value.set(dark?'#b69cff':'#dccdff');
  emMat.uniforms.uA.value.set('#ffffff'); emMat.uniforms.uB.value.set(dark?'#a98bff':'#c9b2ff');
  halo.material.color.set(dark?'#8f66ff':'#e2d4ff');
  invalidate();
}
function applyPalette(){ icons.forEach(drawFace); invalidate(); }

/* ---------- layout ---------- */
let rects = [];
function measure(){
  const hr = hero.getBoundingClientRect();
  cw = Math.max(1,hr.width); ch = Math.max(1,hr.height);
  narrow = cw<900; sideLayout = CFG.layout==='side' && !narrow;
  document.body.dataset.layout = sideLayout?'side':'center';
  renderer.setSize(cw, ch, false);
  camera.aspect = cw/ch;
  if (sideLayout) camera.setViewOffset(cw,ch,-cw*.17,0,cw,ch);
  else camera.setViewOffset(cw,ch,0,-ch*(narrow?.24:.1),cw,ch);
  camera.updateProjectionMatrix();
  rects = [copyEl,navEl].map(el=>{ const r = el.getBoundingClientRect();
    return {l:r.left-hr.left-30, r:r.right-hr.left+30, t:r.top-hr.top-30, b:r.bottom-hr.top+30}; });
  dustMat.uniforms.uPx.value = emMat.uniforms.uPx.value = renderer.getPixelRatio();
  drawBg(); invalidate();
}

/* ---------- input ---------- */
const ptr = {x:0,y:0,sx:0,sy:0,active:false}, ptrS = {x:0,y:0};
hero.addEventListener('pointermove', e=>{
  const r = hero.getBoundingClientRect();
  ptr.sx = e.clientX-r.left; ptr.sy = e.clientY-r.top;
  ptr.x = ptr.sx/r.width*2-1; ptr.y = -(ptr.sy/r.height*2-1); ptr.active = true; invalidate();
}, {passive:true, signal});
hero.addEventListener('pointerleave', ()=>{ ptr.x = 0; ptr.y = 0; ptr.active = false; invalidate(); }, {signal});
let pT = 0, pS = 0;
function readScroll(){ const r = hero.getBoundingClientRect(); pT = clamp(-r.top/(r.height*.8)); invalidate(); }
addEventListener('scroll', readScroll, {passive:true, signal});

/* ---------- loop ---------- */
let T = 0, introT = REDUCED ? 99 : 0, layerAng = [0,0,0], screenAcc = 1, still = 0;
let heroVis = true, running = false, last = 0, firstFrame = true;
const P = new THREE.Vector3(), V = new THREE.Vector3(), tmp = new THREE.Vector3(), target = new THREE.Vector3();
const qO = new THREE.Quaternion(), eO = new THREE.Euler(), camR = new THREE.Vector3(), camU = new THREE.Vector3();
const M = new THREE.Matrix4(), S3 = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
const uO = emMat.uniforms.uO.value;

function step(dt, rawDt){
  const simDt = REDUCED ? 0 : dt*CFG.speed*(playing?1:0);
  T += simDt; introT += rawDt;
  const mouseK = REDUCED ? 0 : CFG.mouse;
  ptrS.x = damp(ptrS.x, ptr.x, 3.2, dt); ptrS.y = damp(ptrS.y, ptr.y, 3.2, dt);
  pS = REDUCED ? pT : damp(pS, pT, 6, dt);
  const dark = CFG.mode==='dark', LV = LIGHT[CFG.mode];
  const kLight = .25+.75*ease3(seg(introT,0,.7));

  /* camera */
  let D = CFG.cameraDistance;
  if (cw/ch<1.25){ const hf = Math.atan(Math.tan(15*DEG)*cw/ch); D = Math.max(D, 2.45/Math.tan(hf)); }
  D *= 1+.35*pS;
  const el = 11*DEG+ptrS.y*.03*mouseK, yaw = ptrS.x*.06*mouseK;
  target.set(0,.72+.5*pS,0);
  camera.position.set(Math.sin(yaw)*Math.cos(el)*D, target.y+Math.sin(el)*D, Math.cos(yaw)*Math.cos(el)*D);
  camera.lookAt(target); camera.updateMatrixWorld();
  camR.setFromMatrixColumn(camera.matrixWorld,0); camU.setFromMatrixColumn(camera.matrixWorld,1);

  /* laptop */
  const rise = (1-ease3(seg(introT,.1,.95)))*-.35;
  const fl = Math.sin(T*.55)*.045;
  rig.position.y = rise+fl;
  rig.rotation.y = ptrS.x*.1*mouseK; rig.rotation.x = -ptrS.y*.05*mouseK;
  rig.scale.setScalar(CFG.laptopScale);
  rig.updateMatrixWorld(true);
  shadow.scale.set(4.4*CFG.laptopScale, 3*CFG.laptopScale, 1);
  shadowMat.opacity = (dark?.9:.75)*(1-fl*2)*ease3(seg(introT,.1,.9));
  laptop.screenAnchor.getWorldPosition(uO);
  const am = laptop.screenAnchor.matrixWorld;
  emMat.uniforms.uR.value.setFromMatrixColumn(am,0).normalize();
  emMat.uniforms.uU.value.setFromMatrixColumn(am,1).normalize();
  emMat.uniforms.uN.value.setFromMatrixColumn(am,2).normalize();
  halo.position.copy(uO).addScaledVector(emMat.uniforms.uU.value,-.62*CFG.laptopScale).addScaledVector(emMat.uniforms.uN.value,.35);
  halo.scale.setScalar(3.4*CFG.laptopScale);
  halo.material.opacity = CFG.glow*(dark?.55:.4)*ease3(seg(introT,.3,1.4))*(1-.5*pS);

  /* lights */
  hemi.intensity = LV.hemi*kLight; key.intensity = LV.key*kLight; rim.intensity = LV.rim*kLight;
  fill.intensity = LV.fill*kLight; screenLight.intensity = LV.screen*kLight; scene.environmentIntensity = LV.env*kLight;

  /* orbits */
  for (let l=0;l<3;l++){
    layerAng[l] += simDt*(2*Math.PI/LAYERS[l].period)*CFG.orbitSpeed;
    const g = layerGroups[l];
    g.position.x = damp(g.position.x, ptrS.x*LAYERS[l].par*mouseK, 4, dt);
    g.position.y = damp(g.position.y, ptrS.y*LAYERS[l].par*.6*mouseK, 4, dt);
    g.updateMatrixWorld();
  }
  for (const ic of icons){
    const L = LAYERS[ic.d.layer], g = layerGroups[ic.d.layer];
    let df = ic.target-ic.base; df = Math.atan2(Math.sin(df),Math.cos(df)); ic.base += df*(1-Math.exp(-2.5*dt));
    const r = CFG[L.key]*(1+.3*pS), th = ic.base+layerAng[ic.d.layer];
    P.set(r*Math.cos(th), 0, r*L.ecc*Math.sin(th));
    qO.setFromEuler(eO.set((L.tilt+ic.tiltJ)*DEG*CFG.inclination, L.node*DEG, 0, 'YXZ'));
    P.applyQuaternion(qO); P.y += L.y+Math.sin(T*ic.bobW+ic.ph)*CFG.floatAmp*L.bob;
    const e = ease3(seg(introT, .5+ic.order*.065, 1.55+ic.order*.065));
    if (e<1){ tmp.copy(uO).sub(g.position); P.lerpVectors(tmp, P, e); }
    ic.off.x = damp(ic.off.x, ic.offT.x, 4, dt); ic.off.y = damp(ic.off.y, ic.offT.y, 4, dt); ic.off.z = damp(ic.off.z, ic.offT.z, 4, dt);
    P.add(ic.off);
    ic.root.position.copy(P);
    V.copy(P).add(g.position).project(camera);
    const sx = (V.x+1)/2*cw, sy = (1-V.y)/2*ch;
    const inside = rects.some(q=>sx>q.l && sx<q.r && sy>q.t && sy<q.b);
    ic.offT.set(0,0,0);
    if (ptr.active && mouseK>0){
      const dx = sx-ptr.sx, dy = sy-ptr.sy, dist = Math.hypot(dx,dy), R = 150;
      if (dist<R && dist>1){ const k = Math.pow(1-dist/R,2)*.45*mouseK; ic.offT.addScaledVector(camR, dx/dist*k).addScaledVector(camU, -dy/dist*k); }
    }
    ic.alpha = damp(ic.alpha, (ic.want?1:0)*(inside?.14:1)*(1-.85*pS), 6, dt);
    const a = ic.alpha*e;
    ic.mb.opacity = ic.mf.opacity = a;
    ic.root.visible = a>.01;
    ic.root.scale.setScalar(L.size*CFG.iconSize*(.25+.75*e)*(inside?.88:1)*(1+.15*pS));
    ic.root.lookAt(camera.position);
    ic.sa += simDt*ic.spinW*CFG.spinSpeed;
    const swing = ic.d.gen ? ic.sa*.35+ic.ph : Math.sin(ic.sa*.45+ic.ph)*.42;
    ic.spin.rotation.set(Math.sin(T*ic.rockW+ic.ph2)*ic.rockAmp, swing-P.x*.05, Math.sin(T*.4+ic.ph3)*.05);
  }

  /* trails */
  ringGroup.scale.setScalar(1+.15*pS);
  const ri = seg(introT,.6,1.6)*1.06;
  for (const m of ringMats){ const u = m.uniforms;
    u.uTime.value = T; u.uIntro.value = ri;
    u.uBright.value = CFG.trailBrightness*(1-.6*pS)*(m.userData.glow ? CFG.glow/.7 : 1)*(dark?1:.85); }

  /* particles */
  dustGeo.setDrawRange(0, Math.round(CFG.particles));
  const pi = ease3(seg(introT,.8,2.1));
  dustMat.uniforms.uTime.value = T; dustMat.uniforms.uIntro.value = pi;
  dustMat.uniforms.uBright.value = CFG.particleBrightness*(dark?1:.9); dustMat.uniforms.uFade.value = 1-.8*pS;
  emMat.uniforms.uTime.value = T; emMat.uniforms.uIntro.value = pi; emMat.uniforms.uFade.value = 1-.8*pS;
  emMat.uniforms.uBright.value = CFG.particleBrightness;
  for (let i=0;i<NS;i++){ const d = sphD[i], an = d.a+T*d.w;
    S3.setScalar(d.s*pi*(1-.5*pS)); P.set(Math.cos(an)*d.r*(1+.2*pS), d.y+Math.sin(T*.5+d.ph)*.15, Math.sin(an)*d.r*.8);
    M.compose(P, Q.identity(), S3); spheres.setMatrixAt(i, M); }
  spheres.instanceMatrix.needsUpdate = true;
  for (let i=0;i<NF;i++){ const d = frD[i];
    P.set(d.x+Math.sin(T*.2+d.ph)*.2, d.y+Math.sin(T*.35+d.ph)*.25, d.z);
    Q.setFromEuler(E.set(T*d.w+d.ph, T*d.w*.7, d.ph)); S3.setScalar(d.s*pi*(1-.6*pS));
    M.compose(P,Q,S3); frags.setMatrixAt(i, M); }
  if (NF) frags.instanceMatrix.needsUpdate = true;
  coinsK = damp(coinsK, CFG.coins?1:0, 3, dt);
  coins.visible = coinsK>.01;
  if (coins.visible){
    for (let i=0;i<NC;i++){
      const y = ((T*.16+i/NC*3.4)%3.4)-.1, an = i*2*Math.PI/NC+T*.22, rr = .6+y*.38;
      P.set(Math.cos(an)*rr*1.3, y+.2, Math.sin(an)*rr+.3);
      Q.setFromEuler(E.set(Math.PI/2+Math.sin(T*.6+i)*.5, T*.8+i, 0));
      S3.setScalar(.14*coinsK*seg(y,-.1,.5)*(1-seg(y,2.6,3.3))*pi);
      M.compose(P,Q,S3); coins.setMatrixAt(i, M); }
    coins.instanceMatrix.needsUpdate = true;
  }

  /* screen at ~30fps */
  screenAcc += dt;
  if (screenAcc>1/30){ screenAcc = 0; drawScreen(REDUCED ? 4.5 : T); }
}

function frame(now){
  if (!running || disposed) return;
  raf = requestAnimationFrame(frame);
  const raw = (now-last)/1000 || 0; last = now;
  step(Math.min(.05, raw), Math.min(.12, raw));
  renderer.render(scene, camera);
  if (firstFrame){ firstFrame = false; canvas.classList.add('on'); }
  if (REDUCED && ++still>4) setRunning(false);
}
function setRunning(v){
  if (v===running) return;
  running = v;
  if (v){ last = performance.now(); raf = requestAnimationFrame(frame); }
}
function invalidate(){ still = 0; setRunning(heroVis && !document.hidden); }
heroIO = new IntersectionObserver(es=>{ heroVis = es[0].isIntersecting; invalidate(); }); heroIO.observe(hero);
document.addEventListener('visibilitychange', invalidate, {signal});
heroRO = new ResizeObserver(measure); heroRO.observe(hero);

/* ---------- playground ---------- */
tuneBtn.addEventListener('click', ()=>{ const o = panel.classList.toggle('open'); tuneBtn.setAttribute('aria-expanded', o); tuneBtn.textContent = o?'Close panel':'Tune animation'; }, {signal});
gui = new GUI({container:panel, title:'Animation playground'});
const ctl = {
  playPause(){ playing = !playing; ppC.name(playing?'Pause':'Play'); invalidate(); },
  reset(){ T = 0; introT = REDUCED?99:0; layerAng = [0,0,0]; icons.forEach(ic=>{ ic.sa = 0; ic.alpha = 0; }); firstFrame = false; invalidate(); },
  copy(){
    const json = JSON.stringify(CFG, null, 2);
    const done = ok=>{ cpC.name(ok?'Copied':'Copy failed, see console'); setTimeout(()=>cpC.name('Copy config as JSON'),1600); };
    try { navigator.clipboard.writeText(json).then(()=>done(true), ()=>{ console.log(json); done(false); }); }
    catch(e){ console.log(json); done(false); }
  }
};
const fP = gui.addFolder('Playback');
const ppC = fP.add(ctl,'playPause').name('Pause');
fP.add(ctl,'reset').name('Reset and replay entrance');
fP.add(CFG,'speed',0,3,.05).name('Overall speed');
const fL = gui.addFolder('Look');
fL.add(CFG,'mode',{'Light lavender':'light','Dark cinematic':'dark'}).name('Mode').onChange(applyLook);
fL.add(CFG,'layout',{'Copy left, scene right':'side','Centred':'center'}).name('Layout').onChange(measure);
fL.add(CFG,'palette',{'Platform colours':'brand','Unified lavender':'lavender'}).name('Icon colours').onChange(applyPalette);
fL.addColor(CFG,'bgLight').name('Light background').onChange(applyLook);
fL.addColor(CFG,'bgDark').name('Dark background').onChange(applyLook);
const fI = gui.addFolder('Icons');
fI.add(CFG,'iconCount',6,11,1).name('Visible icons').onChange(()=>assignOrbits(false));
fI.add(CFG,'iconSize',.6,1.6,.01).name('Icon size');
fI.add(CFG,'spinSpeed',0,3,.05).name('Self-rotation speed');
fI.add(CFG,'floatAmp',0,.4,.01).name('Float amplitude');
const fO = gui.addFolder('Orbits');
fO.add(CFG,'rInner',1.5,2.6,.01).name('Inner radius');
fO.add(CFG,'rMiddle',2.1,3.4,.01).name('Middle radius');
fO.add(CFG,'rOuter',2.8,4.4,.01).name('Outer radius');
fO.add(CFG,'inclination',0,2,.01).name('Inclination');
fO.add(CFG,'orbitSpeed',0,3,.05).name('Orbit speed');
const fC = gui.addFolder('Laptop and camera');
fC.add(CFG,'laptopScale',.7,1.3,.01).name('Laptop scale');
fC.add(CFG,'cameraDistance',8,16,.1).name('Camera distance');
fC.add(CFG,'mouse',0,2,.05).name('Mouse strength');
const fA = gui.addFolder('Atmosphere');
fA.add(CFG,'particles',0,MAXP,10).name('Particle count');
fA.add(CFG,'particleBrightness',0,2,.05).name('Particle brightness');
fA.add(CFG,'trailBrightness',0,2,.05).name('Trail brightness');
fA.add(CFG,'glow',0,1.5,.05).name('Glow (soft bloom)');
fA.add(CFG,'coins').name('Golden coins');
const cpC = gui.add(ctl,'copy').name('Copy config as JSON');
[fI,fO,fC,fA].forEach(f=>f.close());
gui.onChange(invalidate);

applyLook(); measure(); readScroll();

disposeScene = ()=>{
  const texs = new Set();
  const grab = v=>{ if (v && v.isTexture) texs.add(v); };
  scene.traverse(o=>{
    if (o.geometry) o.geometry.dispose();
    [].concat(o.material||[]).forEach(m=>{
      Object.values(m).forEach(grab);
      if (m.uniforms) Object.values(m.uniforms).forEach(u=>grab(u.value));
      m.dispose();
    });
    if (o.isInstancedMesh) o.dispose();
  });
  grab(scene.background); grab(scene.environment);
  texs.forEach(t=>t.dispose());
  pmrem.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
};
}

return {
  dispose(){
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    ac.abort();
    heroIO && heroIO.disconnect(); heroRO && heroRO.disconnect();
    gui && gui.destroy();
    disposeScene();
    canvas.remove();
    panel.classList.remove('open'); tuneBtn.setAttribute('aria-expanded','false'); tuneBtn.textContent = 'Tune animation';
    const b = document.body;
    b.classList.remove('nogl'); b.dataset.mode = 'light'; b.dataset.layout = 'side';
    document.documentElement.style.removeProperty('--bg');
  }
};
}
