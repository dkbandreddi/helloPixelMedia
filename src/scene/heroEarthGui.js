// Development-only tuning panel for the Earth hero. Loaded through `import.meta.env.DEV` so it never reaches production.
import GUI from 'lil-gui';

export function mountHeroGui({ api, panel, tuneBtn, signal }) {
  const C = api.config, D = api.defaults;
  const apply = () => { api.apply(); api.invalidate(); };
  const measure = () => { api.measure(); };
  tuneBtn.addEventListener('click', () => {
    const o = panel.classList.toggle('open'); tuneBtn.setAttribute('aria-expanded', o); tuneBtn.textContent = o ? 'Close panel' : 'Tune animation';
  }, { signal });
  const gui = new GUI({ container: panel, title: 'Hero: Digital World' });
  const flag = { copy() {
    const json = JSON.stringify(C, null, 2);
    const done = ok => { cp.name(ok ? 'Copied' : 'Copy failed, see console'); setTimeout(() => cp.name('Copy Configuration'), 1600); };
    try { navigator.clipboard.writeText(json).then(() => done(true), () => { console.log(json); done(false); }); } catch (e) { console.log(json); done(false); }
  }, reset() {
    const fresh = JSON.parse(JSON.stringify(D)); const copy = (a, b) => { for (const k in b) { if (b[k] && typeof b[k] === 'object') copy(a[k], b[k]); else a[k] = b[k]; } };
    copy(C, fresh); api.qualityChanged(); api.measure(); apply(); gui.controllersRecursive().forEach(c => c.updateDisplay());
  }, replay() { api.replay(); } };

  const fE = gui.addFolder('Earth');
  fE.add(C.earth, 'size', 0.6, 1.4, 0.01).name('Earth size').onChange(apply);
  fE.add(C.earth, 'rotationPeriod', 20, 240, 1).name('Rotation period (s)');
  fE.add(C.earth, 'direction', { 'West to east': 1, 'East to west': -1 }).name('Rotation direction');
  fE.add(C.earth, 'tilt', 0, 35, 0.5).name('Axial tilt (deg)').onChange(apply);
  fE.add(C.earth, 'brightness', 0.3, 2, 0.01).name('Surface brightness').onChange(apply);
  fE.add(C.earth, 'city', 0, 3, 0.01).name('City-light intensity').onChange(apply);
  fE.add(C.earth, 'bump', 0, 2, 0.01).name('Relief (bump)').onChange(apply);
  fE.add(C.earth, 'clouds', 0, 1, 0.01).name('Cloud amount').onChange(apply);
  fE.add(C.earth, 'floatAmp', 0, 0.15, 0.001).name('Floating amplitude');
  fE.add(C.earth, 'floatSpeed', 0, 2, 0.01).name('Floating speed');
  const fA = gui.addFolder('Atmosphere');
  fA.addColor(C.atmosphere, 'color').name('Glow color').onChange(apply);
  fA.add(C.atmosphere, 'intensity', 0, 2.5, 0.01).name('Glow intensity').onChange(apply);
  fA.add(C.atmosphere, 'thickness', 0.02, 0.3, 0.005).name('Atmospheric thickness').onChange(apply);
  fA.add(C.atmosphere, 'rim', 0, 2, 0.01).name('Rim-light intensity').onChange(apply);
  const fL = gui.addFolder('Logos');
  fL.add(C.logos, 'size', 0.2, 0.6, 0.005).name('Logo size');
  fL.add(C.logos, 'opacity', 0.2, 1, 0.01).name('Logo opacity');
  fL.addColor(C.logos, 'tint').name('Glass tint').onChange(apply);
  fL.add(C.logos, 'transparency', 0, 1, 0.01).name('Glass transparency').onChange(apply);
  fL.add(C.logos, 'edge', 0, 1.5, 0.01).name('Edge highlight').onChange(apply);
  fL.add(C.logos, 'hoverScale', 0, 0.5, 0.01).name('Hover scale');
  fL.add(C.logos, 'hoverBrightness', 0, 1, 0.01).name('Hover brightness');
  const fO = gui.addFolder('Orbits');
  fO.add(C.orbits, 'radius', 0.7, 1.6, 0.01).name('Orbital radius (all)').onChange(apply);
  fO.add(C.orbits, 'speed', 0, 3, 0.01).name('Orbital speed (all)');
  fO.add(C.orbits, 'inclination', 0, 2, 0.01).name('Inclination (all)').onChange(apply);
  fO.add(C.orbits, 'eccentricity', 0, 0.4, 0.005).name('Eccentricity').onChange(apply);
  fO.add(C.orbits, 'spacing', 0.5, 1.5, 0.01).name('Logo spacing');
  fO.add(C.orbits, 'lines').name('Orbit lines').onChange(apply);
  fO.add(C.orbits, 'lineOpacity', 0, 0.8, 0.01).name('Line opacity');
  C.orbits.planes.forEach((P, i) => {
    const f = fO.addFolder(`Plane ${i + 1}`); f.close();
    f.add(P, 'radius', 1.2, 2.4, 0.01).onChange(apply); f.add(P, 'tilt', -80, 80, 0.5).name('tilt (deg)').onChange(apply);
    f.add(P, 'node', -90, 90, 0.5).name('rotation (deg)').onChange(apply); f.add(P, 'period', 8, 80, 0.5).name('period (s)'); f.add(P, 'phase', 0, 6.28, 0.01).name('phase');
  });
  const fC = gui.addFolder('Camera');
  fC.add(C.camera, 'fov', 18, 50, 0.5).name('Field of view').onChange(measure);
  fC.add(C.camera, 'zoom', 0.6, 1.6, 0.01).name('Zoom');
  fC.add(C.camera, 'elevation', -10, 30, 0.5).name('Camera elevation (deg)');
  fC.add(C.camera, 'posX', -0.3, 0.3, 0.005).name('Scene position X').onChange(measure);
  fC.add(C.camera, 'posY', -0.3, 0.3, 0.005).name('Scene position Y').onChange(measure);
  fC.add(C.camera, 'parallax', 0, 8, 0.1).name('Parallax intensity (deg)');
  fC.add(C.camera, 'smoothing', 0.5, 10, 0.1).name('Parallax smoothing');
  const fN = gui.addFolder('Entrance');
  fN.add(C.entrance, 'earth', 0.2, 2.5, 0.01).name('Earth duration (s)');
  fN.add(C.entrance, 'scale', 0.7, 1, 0.005).name('Initial scale');
  fN.add(C.entrance, 'logoStagger', 0, 0.2, 0.005).name('Logo stagger (s)');
  fN.add(C.entrance, 'atmosphere', 0.2, 2.5, 0.01).name('Atmosphere reveal (s)');
  fN.add(C.entrance, 'orbitLines', 0.2, 2.5, 0.01).name('Orbit path reveal (s)');
  const fP = gui.addFolder('Performance');
  fP.add(C.performance, 'dprCap', 1, 2.5, 0.05).name('Pixel ratio cap').onChange(() => { api.qualityChanged(); });
  fP.add(C.performance, 'quality', 0.5, 1, 0.05).name('Rendering quality').onChange(() => { api.qualityChanged(); });
  fP.add(C.performance, 'segments', 16, 128, 4).name('Sphere segments').onChange(() => { api.qualityChanged(); });
  fP.add(C.performance, 'adaptive').name('Adaptive quality');
  const fS = gui.addFolder('Stats'); const st = { calls: 0, tris: 0, tex: 0, geo: 0 };
  ['calls', 'tris', 'tex', 'geo'].forEach(k => fS.add(st, k).listen().disable());
  const poll = setInterval(() => Object.assign(st, api.stats()), 1000);
  fS.close();
  const cp = gui.add(flag, 'copy').name('Copy Configuration');
  gui.add(flag, 'reset').name('Reset Defaults');
  gui.add(flag, 'replay').name('Replay Entrance');
  [fE, fA, fL, fO, fC, fN, fP].forEach((f, i) => i && f.close());
  gui.onChange(api.invalidate);
  return () => { clearInterval(poll); gui.destroy(); panel.classList.remove('open'); tuneBtn.setAttribute('aria-expanded', 'false'); tuneBtn.textContent = 'Tune animation'; };
}
