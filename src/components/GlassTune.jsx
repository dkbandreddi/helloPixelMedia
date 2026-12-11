import { useEffect } from 'react';
import GUI from 'lil-gui';
import { getPaused, setPaused } from '../lib/motionPref.js';

// Development-only (lazy-loaded behind import.meta.env.DEV). Every control writes one of the CSS custom properties declared in glass.css.
const root = document.documentElement;
const defaults = () => {
  const cs = getComputedStyle(root), n = k => parseFloat(cs.getPropertyValue(k));
  const px = sel => parseFloat(getComputedStyle(document.querySelector(sel) ?? root).paddingLeft) || 32;
  return {
    navAlpha: n('--lg-nav-alpha'), navBlur: n('--lg-nav-blur'), navRadius: 40,
    aboutAlpha: n('--lg-about-alpha'), aboutBlur: n('--lg-about-blur'), aboutRadius: n('--lg-about-radius'), aboutPad: px('.about-panel'),
    svcAlpha: n('--lg-svc-alpha'), svcBlur: 0, svcRadius: n('--lg-svc-radius'), svcPad: px('.svc-panel'),
    edge: n('--lg-edge'), inner: n('--lg-inner'), spot: n('--lg-spot'),
  };
};
export default function GlassTune() {
  useEffect(() => {
    const o = defaults(), d0 = { ...o };
    const vars = {
      navAlpha: ['--lg-nav-alpha', v => v], navBlur: ['--lg-nav-blur', v => `${v}px`], navRadius: ['--lg-nav-radius', v => `${v}px`],
      aboutAlpha: ['--lg-about-alpha', v => v], aboutBlur: ['--lg-about-blur', v => `${v}px`], aboutRadius: ['--lg-about-radius', v => `${v}px`], aboutPad: ['--lg-about-pad', v => `${v}px`],
      svcAlpha: ['--lg-svc-alpha', v => v], svcBlur: ['--lg-svc-bf', v => (v > 0 ? `blur(${v}px) saturate(1.3)` : 'none')], svcRadius: ['--lg-svc-radius', v => `${v}px`], svcPad: ['--lg-svc-pad', v => `${v}px`],
      edge: ['--lg-edge', v => v], inner: ['--lg-inner', v => v], spot: ['--lg-spot', v => v],
    };
    const apply = k => root.style.setProperty(vars[k][0], vars[k][1](o[k]));
    const gui = new GUI({ title: 'Liquid Glass', width: 280 });
    gui.domElement.style.cssText += ';position:fixed;left:16px;top:132px;z-index:31';
    const add = (f, k, min, max, step, name) => f.add(o, k, min, max, step).name(name).onChange(() => apply(k));
    const h = gui.addFolder('Header');
    add(h, 'navAlpha', 0, 1, 0.01, 'transparency (tint)'); add(h, 'navBlur', 0, 40, 1, 'blur px'); add(h, 'navRadius', 0, 60, 1, 'corner radius px');
    const a = gui.addFolder('About Us panel');
    add(a, 'aboutAlpha', 0, 1, 0.01, 'transparency (tint)'); add(a, 'aboutBlur', 0, 30, 1, 'blur px'); add(a, 'aboutRadius', 0, 60, 1, 'corner radius px'); add(a, 'aboutPad', 12, 120, 1, 'padding px');
    const s = gui.addFolder('Services panel');
    add(s, 'svcAlpha', 0, 1, 0.01, 'transparency (tint)'); add(s, 'svcBlur', 0, 30, 1, 'blur px (0 = off, fastest)'); add(s, 'svcRadius', 0, 60, 1, 'corner radius px'); add(s, 'svcPad', 12, 120, 1, 'padding px');
    const g = gui.addFolder('Shared');
    add(g, 'edge', 0, 1, 0.01, 'border reflection'); add(g, 'inner', 0, 0.6, 0.01, 'inner highlight'); add(g, 'spot', 0, 1, 0.01, 'spotlight');
    // Animated header logo: size/offset go through CSS variables (transform only); speed and play/pause use the native <video> API via an event
    const L = { width: 104, scale: 1, x: 0, y: 0, speed: 1, playing: true, animated: !getPaused() };
    const lv = { width: ['--hl-w', v => `${v}px`], scale: ['--hl-s', v => v], x: ['--hl-x', v => `${v}px`], y: ['--hl-y', v => `${v}px`] };
    const send = d => dispatchEvent(new CustomEvent('hpm:logo', { detail: d }));
    const lg = gui.addFolder('Animated Header Logo');
    Object.entries({ width: [48, 200, 1, 'logo width px'], scale: [0.5, 1.8, 0.01, 'logo scale'], x: [-40, 40, 1, 'horizontal offset px'], y: [-20, 20, 1, 'vertical offset px'] })
      .forEach(([k, [min, max, step, name]]) => lg.add(L, k, min, max, step).name(name).onChange(() => root.style.setProperty(lv[k][0], lv[k][1](L[k]))));
    lg.add(L, 'speed', 0.25, 3, 0.05).name('playback speed').onChange(() => send({ rate: L.speed }));
    lg.add(L, 'playing').name('play / pause').onChange(() => send({ play: L.playing }));
    lg.add(L, 'animated').name('animated / static logo').onChange(v => setPaused(!v));
    gui.add({ reset: () => {
      Object.assign(L, { width: 104, scale: 1, x: 0, y: 0, speed: 1, playing: true, animated: true });
      Object.values(lv).forEach(([n]) => root.style.removeProperty(n)); send({ rate: 1, play: true }); setPaused(false);
      gui.controllersRecursive().forEach(c => c.updateDisplay());
    } }, 'reset').name('reset logo');
    gui.add({ reset: () => { Object.assign(o, d0); Object.keys(vars).forEach(k => root.style.removeProperty(vars[k][0])); gui.controllersRecursive().forEach(c => c.updateDisplay()); } }, 'reset');
    [h, a, s, g, lg].forEach(f => f.close());
    gui.close();
    return () => gui.destroy();
  }, []);
  return null;
}
