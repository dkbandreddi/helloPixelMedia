// Stage 1F.3/1F.4 pavilion set pieces: the crystal chandelier, the six physical exhibition stages and the central presentation platform.
// Everything here is built from merged / instanced geometry and ONE shared shader per kind (no lights, no shadow maps, no extra passes). The caller supplies the
// scene helpers (own, merge, ...) so disposal and fog stay in one place. Reflections are mirrored copies (scale.y = -1) that fade with depth, like the rest of the hall.
import * as THREE from 'three';

const up = new THREE.Vector3(0, 1, 0);
const rod = (a, b, r) => { const d = b.clone().sub(a), len = d.length(), g = new THREE.CylinderGeometry(r, r, len, 5, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };
const cyl = (r, y0, y1, seg = 64, rot = 0, open = false) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, seg, 1, open); g.rotateY(rot); g.translate(0, (y0 + y1) / 2, 0); return g; };
const flat = (r0, r1, y, seg = 96) => { const g = new THREE.RingGeometry(r0, r1, seg); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };

export function createDecor({ own, merge, box, fogH, NOISE, CH, rng, U }) {
  const MIR = 'float mir=step(vW.y,0.); c*=mix(1.,.45*exp(vW.y/8.),mir);';
  const FOGM = 'float d=distance(vW,cameraPosition); c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)*.94);';

  // ---- shared shaders
  const mStage = own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uLit: { value: 0 }, ...fogH }, vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float uLit; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; ${NOISE}
      void main(){
        vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); float top=step(.5,abs(n.y)); vec3 V=normalize(cameraPosition-vW);
        float nz=vn(vW.xz*.4)*.6+vn(vW.xz*1.5)*.4;
        float vein=1.-smoothstep(0.,.045,abs(vn(vW.xz*.24+vn(vW.xz*.8)*1.7)-.5));          // black marble, champagne veining
        vec3 c=vec3(.0028,.0026,.0048)*(.7+nz)+vein*vec3(.022,.016,.008)*(.45+.55*top)*(.4+uLit);
        float fr=pow(1.-clamp(abs(dot(n,V)),0.,1.),3.);
        c+=vec3(.05,.04,.06)*fr*(.35+top)*(.25+.75*uLit);                                    // polished sheen
        c+=${CH}*.010*uLit*top;
        c*=mix(1.,mix(.35,1.,smoothstep(0.,.5,vW.y)),1.-top);                                // contact darkening at the base of every riser
        ${MIR} ${FOGM}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  U.stageMat = mStage;
  const mMetal = own(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uLit: { value: 0 }, ...fogH }, vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float uLit; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; varying vec3 vN;
      void main(){ vec3 n=normalize(vN), V=normalize(cameraPosition-vW); float fr=pow(1.-abs(dot(n,V)),2.), upn=n.y*.5+.5;
        vec3 c=vec3(.040,.032,.022)*(.35+upn)*(.3+.7*uLit)+${CH}*.12*fr*uLit;                 // brushed champagne titanium
        ${MIR} ${FOGM} gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  U.metalMat = mMetal;

  // ---------------------------------------------------------------- chandelier
  function chandelier(parent, cx, cz, HH) {
    const rand = rng(2026), gA = new THREE.Group(), gB = new THREE.Group(); gA.position.set(cx, 0, cz); gB.position.set(cx, 0, cz); gB.scale.y = -1; parent.add(gA, gB);
    const add = (geo, mat) => { gA.add(new THREE.Mesh(geo, mat)); gB.add(new THREE.Mesh(geo, mat)); };
    const RG = [{ r: 10.4, y: HH - 1.7, n: 230 }, { r: 7.0, y: HH - 2.7, n: 160 }, { r: 3.6, y: HH - 3.7, n: 90 }];
    const ringMats = [];
    // three concentric champagne rings (a torus of light inside a titanium flange each)
    RG.forEach((g, i) => {
      const t = own(new THREE.TorusGeometry(g.r, 0.15, 8, 140)); t.rotateX(Math.PI / 2); t.translate(0, g.y, 0);
      const m = own(new THREE.MeshBasicMaterial({ color: 0x000000, fog: true })); ringMats.push(m); add(t, m);
    });
    const parts = [cyl(1.5, HH - 0.5, HH, 32), cyl(0.5, HH - 4.2, HH - 0.5, 12)];                       // ceiling canopy and the central stem
    RG.forEach((g) => { parts.push(cyl(g.r + 0.12, g.y - 0.32, g.y - 0.12, 120, 0, true), cyl(g.r - 0.12, g.y - 0.3, g.y - 0.12, 120, 0, true)); });   // flanges under every ring
    RG.forEach((g, i) => { for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + i * 0.3; parts.push(rod(new THREE.Vector3(Math.cos(a) * 1.2, HH - 0.5, Math.sin(a) * 1.2), new THREE.Vector3(Math.cos(a) * g.r, g.y, Math.sin(a) * g.r), 0.035)); } });
    add(merge(parts), mMetal);
    // faceted crystals: one instanced mesh for everything (rings + the cascade), per-instance ring index so the rings light one after another
    const cg = new THREE.OctahedronGeometry(1, 0); cg.scale(0.5, 0.5, 0.5); cg.translate(0, -0.5, 0); const cg2 = cg.toNonIndexed(); cg2.computeVertexNormals(); cg.dispose();
    const list = [];
    RG.forEach((g, i) => { for (let k = 0; k < g.n; k++) { const a = (k / g.n) * Math.PI * 2 + rand() * 0.02, rr = g.r + (rand() - 0.5) * 0.18; const l1 = 0.7 + rand() * 1.3 + (i === 0 ? 0.4 : 0), w = 0.17 + rand() * 0.09;
      list.push([Math.cos(a) * rr, g.y - 0.3, Math.sin(a) * rr, w, l1, i]); if (rand() < 0.75) list.push([Math.cos(a + 0.03) * rr, g.y - 0.3 - l1 * 0.8, Math.sin(a + 0.03) * rr, w * 0.8, 0.5 + rand() * 0.8, i]); } });
    const S = 40, J = 11, y0 = RG[2].y - 0.3, H = 3.2;   // cascade: helical strands narrowing toward the tip, like a falling spiral
    for (let s = 0; s < S; s++) for (let j = 0; j < J; j++) { const t = j / (J - 1), a = (s / S) * Math.PI * 2 + t * 1.7, rr = 0.3 + 3.2 * Math.pow(1 - t, 1.25);
      list.push([Math.cos(a) * rr, y0 - t * H, Math.sin(a) * rr, 0.16 + rand() * 0.08, 0.7 + rand() * 0.9, 3]); }
    const N = list.length, mat4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), info = new Float32Array(N * 2);
    const mCry = own(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uL: { value: new THREE.Vector4() }, uSpark: { value: 0 }, uTime: { value: 0 }, ...fogH },
      vertexShader: 'attribute vec2 aInfo; varying vec3 vW; varying vec3 vN; varying vec2 vI; void main(){ mat4 m=modelMatrix*instanceMatrix; vec4 w=m*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(m)*normal); vI=aInfo; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform vec4 uL; uniform float uSpark; uniform float uTime; uniform vec3 uFog; uniform vec2 uFogR; varying vec3 vW; varying vec3 vN; varying vec2 vI;
        void main(){
          vec3 N=normalize(vN), V=normalize(cameraPosition-vW), R=reflect(-V,N);
          float l=vI.x<.5?uL.x:(vI.x<1.5?uL.y:(vI.x<2.5?uL.z:uL.w));
          float f=pow(1.-abs(dot(N,V)),2.2);
          float s=pow(max(dot(R,normalize(vec3(.45,.8,.3))),0.),14.)+.8*pow(max(dot(R,normalize(vec3(-.6,.3,-.5))),0.),12.)+.6*pow(max(dot(R,normalize(vec3(.1,-.4,.9))),0.),10.);
          float tw=.65+.35*sin(vI.y*37.+uTime*.7+dot(N,vec3(3.,5.,7.))*2.);
          vec3 warm=vec3(1.,.78,.46), white=vec3(1.,.95,.84);
          vec3 c=mix(warm,white,.65*uSpark)*(.07+.30*f+1.5*s*tw*uSpark)*l*(vI.x>2.5?.7:1.);
          float k=mix(1.,.3*exp(vW.y/9.),step(vW.y,0.));
          float d=distance(vW,cameraPosition); c*=(1.-smoothstep(uFogR.x,uFogR.y,d)*.9)*k;
          gl_FragColor=vec4(c,1.);
        }` }));
    for (let i = 0; i < N; i++) { info[i * 2] = list[i][5]; info[i * 2 + 1] = rand() * 6.28; }
    const inst = new THREE.InstancedMesh(cg2, mCry, N), inst2 = new THREE.InstancedMesh(cg2, mCry, N);
    for (let i = 0; i < N; i++) { const [x, y, z, w, l] = list[i]; e.set((rand() - 0.5) * 0.12, rand() * 6.28, (rand() - 0.5) * 0.12); q.setFromEuler(e); mat4.compose(pos.set(x, y, z), q, sc.set(w, l, w)); inst.setMatrixAt(i, mat4); }
    inst2.instanceMatrix = inst.instanceMatrix; cg2.setAttribute('aInfo', new THREE.InstancedBufferAttribute(info, 2));
    inst.frustumCulled = inst2.frustumCulled = false; gA.add(inst); gB.add(inst2); own(cg2); own(mCry); own(inst); own(inst2);
    U.champ.push(...ringMats.map((m, i) => [m, 'cr' + i, 1.0]));
    return {
      count: N,
      set(l0, l1, l2, l3, spark, t) { mCry.uniforms.uL.value.set(l0, l1, l2, l3); mCry.uniforms.uSpark.value = spark; mCry.uniforms.uTime.value = t; },
    };
  }

  // ---------------------------------------------------------------- physical stages (local frame: origin on the floor at the stage centre, +z toward the visitor)
  const FORMS = {
    plinth: (R) => ({ body: [box(-R * 1.15, R * 1.15, 0, 0.5, -R * 0.8, R * 0.9), box(-R * 1.0, R * 1.0, 0.5, 0.82, -R * 0.68, R * 0.78)], edge: [box(-R * 1.0 - 0.03, R * 1.0 + 0.03, 0.74, 0.79, -R * 0.68 - 0.03, R * 0.78 + 0.03), box(-R * 1.15 - 0.03, R * 1.15 + 0.03, 0.04, 0.09, -R * 0.8 - 0.03, R * 0.9 + 0.03)], top: 0.82 }),
    drum: (R) => ({ body: [cyl(R * 1.05, 0, 0.45), cyl(R * 0.92, 0.45, 0.82)], edge: [cyl(R * 0.92 + 0.03, 0.74, 0.79), cyl(R * 1.05 + 0.03, 0.04, 0.09), flat(R * 0.6, R * 0.62, 0.83), flat(R * 0.3, R * 0.32, 0.83)], top: 0.82 }),
    octa: (R) => ({ body: [cyl(R * 1.08, 0, 0.45, 8, Math.PI / 8), cyl(R * 0.92, 0.45, 0.82, 8, Math.PI / 8)], edge: [cyl(R * 0.92 + 0.035, 0.74, 0.79, 8, Math.PI / 8), cyl(R * 1.08 + 0.035, 0.04, 0.09, 8, Math.PI / 8)], top: 0.82 }),
    hexa: (R) => ({ body: [cyl(R * 1.1, 0, 0.4, 6), cyl(R * 0.95, 0.4, 0.82, 6)], edge: [cyl(R * 0.95 + 0.035, 0.74, 0.79, 6), cyl(R * 1.1 + 0.035, 0.04, 0.09, 6)], top: 0.82 }),
    long: (R) => ({ body: [box(-R * 1.3, R * 1.3, 0, 0.45, -R * 0.62, R * 0.85), box(-R * 1.15, R * 1.15, 0.45, 0.82, -R * 0.5, R * 0.72)], edge: [box(-R * 1.15 - 0.03, R * 1.15 + 0.03, 0.74, 0.79, -R * 0.5 - 0.03, R * 0.72 + 0.03), box(-R * 1.3 - 0.03, R * 1.3 + 0.03, 0.04, 0.09, -R * 0.62 - 0.03, R * 0.85 + 0.03)], top: 0.82 }),
    steps: (R) => ({ body: [box(-R * 1.1, R * 1.1, 0, 0.28, -R * 0.7, R * 0.95), box(-R * 1.0, R * 1.0, 0.28, 0.56, -R * 0.7, R * 0.55), box(-R * 0.9, R * 0.9, 0.56, 0.84, -R * 0.7, R * 0.15)], edge: [box(-R * 1.1 - 0.03, R * 1.1 + 0.03, 0.24, 0.29, R * 0.95 - 0.04, R * 0.95 + 0.03), box(-R * 1.0 - 0.03, R * 1.0 + 0.03, 0.52, 0.57, R * 0.55 - 0.04, R * 0.55 + 0.03), box(-R * 0.9 - 0.03, R * 0.9 + 0.03, 0.8, 0.85, R * 0.15 - 0.04, R * 0.15 + 0.03)], top: 0.84 }),
  };
  const shadowM = own(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float r=length((vU-.5)*2.); gl_FragColor=vec4(0.,0.,0.,.7*uA*(1.-smoothstep(.55,1.,r))); }' }));
  U.shadowMat = shadowM;
  function stage(parent, form, R, x, z, yaw, zOff = 0.8) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
    const f = FORMS[form](R), body = merge(f.body), gm = new THREE.Group(); body.translate(0, 0, zOff); const gd = merge(f.edge); gd.translate(0, 0, zOff); void gm;
    const a = new THREE.Mesh(body, mStage), b = new THREE.Mesh(body, mStage); b.scale.y = -1; g.add(a, b);
    const em = own(new THREE.MeshBasicMaterial({ color: 0x000000, fog: true })), e1 = new THREE.Mesh(gd, em), e2 = new THREE.Mesh(gd, em); e2.scale.y = -1; g.add(e1, e2); U.champ.push([em, 'stage', 1.0]);
    const sh = new THREE.Mesh(own(new THREE.PlaneGeometry(R * 3.6, R * 3.2)), shadowM); sh.rotation.x = -Math.PI / 2; sh.position.set(0, 0.006, zOff); sh.renderOrder = 1; g.add(sh);
    return { group: g, top: f.top };
  }

  // central presentation platform: three concentric tiers with champagne ring inlays; the phone rises out of the top tier
  function platform(parent, x, z, R) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const body = merge([cyl(R * 1.16, 0, 0.3, 128), cyl(R * 1.0, 0.3, 0.55, 128), cyl(R * 0.84, 0.55, 0.78, 128)]);
    const a = new THREE.Mesh(body, mStage), b = new THREE.Mesh(body, mStage); b.scale.y = -1; g.add(a, b);
    const top = 0.78, ed = merge([flat(R * 1.16 - 0.05, R * 1.16 + 0.03, 0.31), flat(R * 1.0 - 0.05, R * 1.0 + 0.03, 0.56), flat(R * 0.84 - 0.05, R * 0.84 + 0.03, top + 0.005), flat(R * 0.64, R * 0.64 + 0.07, top + 0.006), flat(R * 0.42, R * 0.42 + 0.05, top + 0.006), flat(R * 0.22, R * 0.22 + 0.04, top + 0.006)]);
    const em = own(new THREE.MeshBasicMaterial({ color: 0x000000, fog: true })), e1 = new THREE.Mesh(ed, em), e2 = new THREE.Mesh(ed, em); e2.scale.y = -1; g.add(e1, e2); U.champ.push([em, 'plat', 1.0]);
    return { group: g, top };
  }
  return { chandelier, stage, platform };
}
