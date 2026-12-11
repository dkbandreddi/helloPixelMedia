import GUI from 'lil-gui';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { aboutParticleConfig as cfg } from './aboutParticleConfig.js';

// Dev-only panel, separate from the hero's tuning panel. Geometry settings rebuild on release, not while dragging.
export function mountAboutGui(api) {
  const gui = new GUI({ title: 'About particles', width: 280 });
  gui.domElement.style.cssText += ';position:fixed;left:12px;bottom:12px;top:auto;right:auto;z-index:40';
  gui.close();
  const apply = () => api.applyUniforms();
  const geo = gui.addFolder('Geometry (rebuilds on release)');
  geo.add(cfg, 'count', 0, 60000, 500).name('count (0 = auto)').onFinishChange(() => api.rebuild());
  geo.add(cfg, 'seed', 1, 99, 1).onFinishChange(() => api.rebuild());
  const words = gui.addFolder('Words (rebuilds on release)');
  words.add(cfg, 'helloScale', 0.25, 0.7, 0.01).name('HELLO font scale').onFinishChange(() => api.rebuild());
  words.add(cfg, 'mediaScale', 0.25, 0.7, 0.01).name('MEDIA font scale').onFinishChange(() => api.rebuild());
  words.add(cfg, 'wordSpacing', 0.05, 0.8, 0.01).name('vertical word spacing').onFinishChange(() => api.rebuild());
  const look = gui.addFolder('Look');
  look.add(cfg, 'size', 0.0008, 0.008, 0.0001).name('particle size').onChange(apply);
  look.add(cfg, 'sharpness', 0, 1, 0.01).name('particle sharpness').onChange(apply);
  look.add(cfg, 'brightness', 0.3, 2.5, 0.05).onChange(apply);
  look.add(cfg, 'logoScale', 0.5, 1.6, 0.01).onChange(apply);
  look.add(cfg, 'logoDepth', 0, 0.3, 0.005).name('logo depth').onChange(apply);
  const motion = gui.addFolder('Motion');
  motion.add(cfg, 'dispersion', 0.3, 2.5, 0.01).name('dispersion radius').onChange(apply);
  motion.add(cfg, 'turbulence', 0, 0.8, 0.01).onChange(apply);
  motion.add(cfg, 'noiseFreq', 0.3, 4, 0.05).name('noise frequency').onChange(apply);
  motion.add(cfg, 'swirl', 0, 2.5, 0.05).name('swirl intensity').onChange(apply);
  motion.add(cfg, 'speed', 0.5, 2, 0.05).name('reconstruction speed').onChange(apply);
  motion.add(cfg, 'stagger', 0, 0.9, 0.01).name('stagger').onChange(apply);
  motion.add(cfg, 'edgeDispersion', 0, 1.5, 0.01).name('edge dispersion').onChange(apply);
  const cam = gui.addFolder('Camera');
  cam.add(cfg, 'cameraAngle', -60, 60, 1).name('angle (deg)').onChange(apply);
  cam.add(cfg, 'cameraDistance', 5, 20, 0.1).name('distance').onChange(apply);
  const hov = gui.addFolder('Cursor');
  hov.add(cfg, 'hoverRadius', 0.03, 0.4, 0.005).name('repulsion radius').onChange(apply);
  hov.add(cfg, 'hoverStrength', 0, 0.2, 0.002).name('repulsion strength').onChange(apply);
  hov.add(cfg, 'returnSpeed', 0.2, 4, 0.05).name('return speed');
  hov.add(cfg, 'parallax', 0, 2, 0.05).name('parallax (1 = 3deg)');
  const panel = document.querySelector('.about-panel');
  const ui = gui.addFolder('Panel');
  ui.add(cfg, 'spotlight', 0, 1.5, 0.01).name('spotlight intensity').onChange((v) => panel.style.setProperty('--spot-i', v));
  ui.add(cfg, 'panelOpacity', 0, 1, 0.01).name('panel background opacity').onChange((v) => panel.style.setProperty('--panel-a', v));
  ui.add(cfg, 'entrance', 0, 2, 0.05).name('entrance intensity').onFinishChange(() => ScrollTrigger.refresh());
  const pv = gui.addFolder('Preview without scrolling');
  pv.add(api.preview, 'on').name('manual progress');
  pv.add(api.preview, 'p', 0, 1, 0.001).name('progress');
  const play = { play() {
    api.preview.on = true; const t0 = performance.now();
    const step = (n) => { api.preview.p = Math.min(1, (n - t0) / 9000); gui.controllersRecursive().forEach((c) => c.updateDisplay()); if (api.preview.p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  } };
  pv.add(play, 'play').name('play 9s');
  return () => gui.destroy();
}
