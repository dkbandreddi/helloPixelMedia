import { useEffect, useRef } from 'react';
import GUI from 'lil-gui';
import { services } from '../data/services.js';
import { servicesConfig } from '../scene/servicesConfig.js';

// Development-only (lazy-loaded behind import.meta.env.DEV). Closed by default, top-left.
export default function ServicesTune({ cfg, setCfg, api, preview }) {
  const live = useRef(cfg);
  live.current = cfg;
  useEffect(() => {
    const o = { ...live.current, images: structuredClone(live.current.images), expand: { ...live.current.expand }, gallery: { ...live.current.gallery, colors: [...live.current.gallery.colors] }, perimeter: { ...live.current.perimeter }, centerPixel: { ...live.current.centerPixel, colors: [...live.current.centerPixel.colors] }, perf: { ...live.current.perf }, visibleCaps: { ...live.current.visibleCaps }, hover: { ...live.current.hover }, laser: { ...live.current.laser }, previewOpen: () => preview.current?.openFront?.(), previewClose: () => preview.current?.close(), next: () => api.current?.next(), prev: () => api.current?.prev(), reset: () => { Object.assign(o, structuredClone(servicesConfig)); rebind(); rebindFx(); gui.controllersRecursive().forEach(c => c.updateDisplay()); push(); } };
    const push = () => setCfg({ ...o, images: structuredClone(o.images), expand: { ...o.expand }, gallery: { ...o.gallery, colors: [...o.gallery.colors] }, perimeter: { ...o.perimeter }, centerPixel: { ...o.centerPixel, colors: [...o.centerPixel.colors] }, perf: { ...o.perf }, visibleCaps: { ...o.visibleCaps }, hover: { ...o.hover }, laser: { ...o.laser } });
    const gui = new GUI({ title: 'Services tuning' });
    Object.assign(gui.domElement.style, { position: 'fixed', left: '16px', top: '90px', bottom: 'auto', right: 'auto', zIndex: 30 });
    const add = (k, min, max, step, name) => gui.add(o, k, min, max, step).name(name || k).onChange(push);
    gui.add(o, 'autoplay').onChange(push);
    add('delay', 400, 12000, 50, 'swap interval ms');
    add('duration', 0.15, 2.5, 0.01, 'transition s');
    add('bounce', 0, 1, 0.05, 'easing bounce');
    add('width', 160, 720, 5, 'card width');
    add('height', 200, 600, 5, 'card height');
    add('cardDistance', 0, 140, 2, 'offset X');
    add('verticalDistance', 0, 140, 2, 'offset Y');
    add('depth', 0, 220, 5, 'stack depth');
    add('skew', -12, 12, 0.5, 'skew deg');
    add('visibleCards', 2, 9, 1, 'visible cards (upper bound)');
    add('radius', 0, 40, 1, 'corner radius');
    add('zoom', 1, 1.3, 0.01, 'image hover zoom');
    const bd = gui.addFolder('Card border (lavender)');
    bd.addColor(o, 'borderColor').name('color').onChange(push);
    bd.add(o, 'borderWidth', 0, 3, 0.25).name('thickness px').onChange(push);
    bd.add(o, 'border', 0, 1, 0.01).name('opacity (rest)').onChange(push);
    bd.add(o, 'borderFront', 0, 1, 0.01).name('opacity (front card)').onChange(push);
    bd.add(o, 'borderHover', 0, 1, 0.01).name('opacity (hovered)').onChange(push);
    bd.add(o, 'borderGlow', 0, 1.5, 0.01).name('hover glow').onChange(push);
    gui.add(o, 'prev').name('swap: previous'); gui.add(o, 'next').name('swap: next'); gui.add(o, 'reset');
    // Card expansion / Laser Flow / Pixel Card gallery: every slider maps to a real prop of the component or the choreography
    const fx = gui.addFolder('Effects');
    const rebindFx = () => {
      fx.folders.slice().forEach(f => f.destroy());
      const num = (f, g, k, min, max, step, name) => f.add(o[g], k, min, max, step).name(name).onChange(push);
      const h = fx.addFolder('Card hover lift'); h.add(o.hover, 'enabled').name('enable lift').onChange(push);
      num(h, 'hover', 'lift', 0, 80, 1, 'lift px'); num(h, 'hover', 'scale', 1, 1.1, 0.005, 'scale');
      num(h, 'hover', 'inDuration', 0.05, 0.8, 0.01, 'lift in s'); num(h, 'hover', 'outDuration', 0.05, 0.8, 0.01, 'return s');
      const pf = fx.addFolder('Performance'); num(pf, 'perf', 'laserDpr', 0.4, 2, 0.05, 'laser render scale'); 
      num(pf, 'perf', 'effectFrames', 0, 6, 1, 'laser start frames');
      const e = fx.addFolder('Preview (click to expand)'); e.add(o.expand, 'enabled').name('enable expansion').onChange(push);
      num(e, 'expand', 'widthVw', 30, 80, 1, 'expanded width vw');
      num(e, 'expand', 'maxWidth', 360, 1200, 10, 'max width px'); num(e, 'expand', 'duration', 0.1, 1.6, 0.02, 'expand s');
      num(e, 'expand', 'returnDuration', 0.1, 1.6, 0.05, 'closing s');
      num(e, 'expand', 'clickDuration', 0, 0.3, 0.01, 'click feedback s'); num(e, 'expand', 'clickScale', 0.9, 1, 0.005, 'click compression scale');
      num(e, 'expand', 'sideDuration', 0.05, 1, 0.01, 'side card entrance s'); num(e, 'expand', 'sideDistance', 0, 120, 1, 'side card entrance distance px');
      num(e, 'expand', 'sideDelay', 0, 0.6, 0.01, 'side card entrance delay s'); num(e, 'expand', 'backdropDuration', 0.05, 1, 0.01, 'backdrop fade s'); num(e, 'expand', 'straighten', 0, 1, 0.05, 'straighten 0-1');
      num(e, 'expand', 'depthMove', 0, 400, 10, 'depth pop px'); num(e, 'expand', 'shadow', 0, 1, 0.05, 'shadow');
      num(e, 'expand', 'dim', 0, 1, 0.05, 'dim background'); num(e, 'expand', 'resumeDelay', 0, 4000, 100, 'autoplay resume ms');
      const l = fx.addFolder('Laser Flow'); l.add(o.laser, 'enabled').name('enable laser').onChange(push);
      l.addColor(o.laser, 'color').onChange(push);
      num(l, 'laser', 'intensity', 0, 3, 0.05, 'brightness'); num(l, 'laser', 'beamWidth', 0.2, 4, 0.05, 'beam width');
      num(l, 'laser', 'beamHeight', 80, 600, 10, 'beam height px'); num(l, 'laser', 'speed', 0, 4, 0.05, 'flow speed'); 
      num(l, 'laser', 'spread', 0.1, 4, 0.1, 'spread'); num(l, 'laser', 'flare', 0.2, 4, 0.1, 'glow intensity');
      num(l, 'laser', 'spill', 0, 3, 0.1, 'corner spill'); num(l, 'laser', 'activationDelay', 0, 1000, 10, 'activation delay ms');
      num(l, 'laser', 'fade', 0.05, 1.5, 0.05, 'fade s'); num(l, 'laser', 'beamPosition', 0, 1, 0.01, 'horizontal align');
      num(l, 'laser', 'offsetY', -200, 200, 2, 'vertical align px');
      const cx = fx.addFolder('Center Pixel Card'); cx.add(o.centerPixel, 'enabled').name('enable centre pixels').onChange(push);
      num(cx, 'centerPixel', 'pixelGap', 4, 30, 1, 'pixel gap (density)'); num(cx, 'centerPixel', 'pixelSize', 1, 6, 0.1, 'pixel size');
      num(cx, 'centerPixel', 'opacity', 0, 1, 0.05, 'pixel opacity'); num(cx, 'centerPixel', 'speed', 0, 100, 1, 'pixel animation speed');
      num(cx, 'centerPixel', 'glow', 0, 1, 0.05, 'glow'); num(cx, 'centerPixel', 'maxDpr', 0.5, 2, 0.25, 'canvas resolution cap');
      o.centerPixel.colors.forEach((_, i) => cx.addColor(o.centerPixel.colors, i).name(`pixel colour ${i + 1}`).onChange(push));
      const pc = fx.addFolder('Pixel Card Gallery (side cards)');
      num(pc, 'gallery', 'widthPct', 20, 45, 1, 'side card width % of centre'); num(pc, 'gallery', 'heightPct', 50, 100, 1, 'side card height % of centre');
      num(pc, 'gallery', 'gap', 8, 80, 1, 'gallery spacing px');
      o.gallery.colors.forEach((_, i) => pc.addColor(o.gallery.colors, i).name(`pixel colour ${i + 1}`).onChange(push));
      num(pc, 'gallery', 'pixelGap', 4, 24, 1, 'pixel gap (density)'); num(pc, 'gallery', 'pixelSize', 1, 6, 0.1, 'pixel size');
      num(pc, 'gallery', 'speed', 0, 100, 1, 'pixel animation speed'); num(pc, 'gallery', 'hoverScale', 1, 1.1, 0.005, 'side card hover scale');
      num(pc, 'expand', 'transition', 0.05, 1, 0.01, 'navigation transition s');
      num(l, 'laser', 'descentMs', 150, 1500, 10, 'beam descent ms'); num(l, 'laser', 'topMs', 60, 800, 10, 'top edge propagation ms');
      num(l, 'laser', 'verticalMs', 80, 1200, 10, 'vertical edges propagation ms'); num(l, 'laser', 'bottomMs', 60, 800, 10, 'bottom edge connection ms');
      num(l, 'laser', 'seqSpeed', 0.3, 3, 0.05, 'overall sequence speed x'); num(l, 'laser', 'afterSpeed', 0.3, 3, 0.05, 'beam spread speed x (after strike)');
      num(l, 'perimeter', 'thickness', 0.5, 5, 0.1, 'laser core thickness');
      num(l, 'perimeter', 'glow', 0, 2, 0.05, 'perimeter glow intensity'); num(l, 'perimeter', 'pulse', 0, 1, 0.05, 'energy pulse intensity');
      l.add(o.perimeter, 'enabled').name('perimeter animation').onChange(push);
      [h, pf, e, l, cx, pc].forEach(f => f.close());
    };
    gui.add(o, 'previewOpen').name('open preview now'); gui.add(o, 'previewClose').name('close preview');
    rebindFx(); fx.close();
    // per-image framing; rebind() re-points the folders after reset swaps o.images
    const fr = gui.addFolder('Image framing');
    const rebind = () => { fr.folders.slice().forEach(f => f.destroy()); services.forEach(x => {
      const f = fr.addFolder(x.title).close(), v = o.images[x.id];
      f.add(v, 'x', 0, 100, 1).name('position X %').onChange(push); f.add(v, 'y', 0, 100, 1).name('position Y %').onChange(push); f.add(v, 'zoom', 1, 2, 0.01).name('zoom').onChange(push);
    }); };
    rebind(); fr.close();
    gui.close();
    return () => gui.destroy();
  }, [api, setCfg]);
  return null;
}
