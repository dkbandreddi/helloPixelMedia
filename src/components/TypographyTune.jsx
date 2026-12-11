import { useEffect } from 'react';
import GUI from 'lil-gui';
import { headingMotion } from '../scene/typographyConfig.js';

// Development-only (lazy-loaded behind import.meta.env.DEV). Every control writes the CSS custom properties declared in tokens.css or the
// headingMotion object read by MaskedHeading, so what you see is exactly what production uses.
const root = document.documentElement, SVG = '/brand/hpm-lowpoly.svg';
const PAL = ['--tx-1', '--tx-2', '--tx-3', '--tx-4', '--tx-5'];
const cssVar = k => getComputedStyle(root).getPropertyValue(k).trim();
const px = k => parseFloat(cssVar(k));

export default function TypographyTune() {
  useEffect(() => {
    const D = { weight: 600, hero: 80, section: 58, ls: 0.012, lh: 1.1, upper: false, mode: 'poly', scale: 0.5, speed: 1, intensity: 1,
      c1: '#8F6CB2', c2: '#AD8CC2', c3: '#C4B5FD', c4: '#E2C9E8', c5: '#F5F2FA',
      duration: headingMotion.duration, stagger: headingMotion.stagger, threshold: headingMotion.threshold };
    const o = { ...D };
    const typo = () => dispatchEvent(new Event('hpm:typo')); // headings re-measure their glyph boxes
    const set = (k, v) => { root.style.setProperty(k, v); typo(); };
    // the texture file keeps its own colours; rebuild it from the palette (fills are the 15 shades interpolated from the 5 stops, so remap by luminance rank)
    let svgText = null;
    const retexture = async () => {
      svgText ??= await (await fetch(SVG)).text();
      const hexes = [...new Set(svgText.match(/#[0-9A-Fa-f]{6}/g))].sort((a, b) => lum(a) - lum(b));
      const stops = [o.c1, o.c2, o.c4, o.c5].map(h => rgb(h)); // dark -> light ramp, like the generator
      let out = svgText;
      hexes.forEach((h, i) => { const t = i / (hexes.length - 1) * (stops.length - 1), a = Math.min(Math.floor(t), stops.length - 2), u = t - a;
        const c = stops[a].map((v, k) => Math.round(v + (stops[a + 1][k] - v) * u)); out = out.split(h).join(hex(c)); });
      root.style.setProperty('--mh-texture', `url("data:image/svg+xml,${encodeURIComponent(out)}")`);
    };
    const lum = h => { const [r, g, b] = rgb(h); return r * .3 + g * .59 + b * .11; };
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');

    const gui = new GUI({ title: 'Brand Typography', width: 290 });
    gui.domElement.style.cssText += ';position:fixed;left:16px;top:176px;z-index:31';
    const f = gui.addFolder('Type');
    f.add(o, 'weight', 400, 900, 10).name('heading weight').onChange(v => set('--h-weight', v));
    f.add(o, 'hero', 32, 120, 1).name('hero size px (fixed)').onChange(v => set('--h-hero', `${v}px`));
    f.add(o, 'section', 24, 96, 1).name('section size px (fixed)').onChange(v => set('--h-section', `${v}px`));
    f.add(o, 'ls', -0.05, 0.12, 0.002).name('letter spacing em').onChange(v => set('--h-ls', `${v}em`));
    f.add(o, 'lh', 0.9, 1.5, 0.01).name('line height').onChange(v => set('--h-lh', v));
    f.add(o, 'upper').name('uppercase').onChange(v => set('--h-case', v ? 'uppercase' : 'none'));
    const t = gui.addFolder('Mask texture');
    t.add(o, 'mode', { 'Geometric low-poly': 'poly', 'Lavender mesh': 'mesh', 'Solid lavender': 'lavender', 'Solid off-white': 'white' }).name('mode').onChange(v => { root.dataset.mhMode = v; });
    t.add(o, 'scale', 0.2, 1.5, 0.01).name('texture scale').onChange(v => set('--mh-scale', v));
    t.add(o, 'speed', 0, 3, 0.05).name('movement speed (0 = still)').onChange(v => { if (v === 0) root.dataset.mhDrift = 'off'; else { delete root.dataset.mhDrift; set('--mh-cycle', `${16 / v}s`); } });
    t.add(o, 'intensity', 0, 1, 0.01).name('intensity').onChange(v => set('--mh-intensity', v));
    const p = gui.addFolder('Lavender palette (dark to light)');
    ['c1', 'c2', 'c3', 'c4', 'c5'].forEach((k, i) => p.addColor(o, k).name(`tone ${i + 1}`).onChange(v => { root.style.setProperty(PAL[i], v); retexture(); }));
    const a = gui.addFolder('Reveal');
    a.add(o, 'duration', 0.2, 2, 0.02).name('reveal duration s').onChange(v => { headingMotion.duration = v; });
    a.add(o, 'stagger', 0, 0.4, 0.005).name('word stagger s').onChange(v => { headingMotion.stagger = v; });
    a.add(o, 'threshold', 0, 1, 0.05).name('trigger threshold').onChange(v => { headingMotion.threshold = v; });
    gui.add({ replay: () => dispatchEvent(new Event('hpm:heading-replay')) }, 'replay').name('Replay heading animation');
    gui.add({ copy: () => { const s = JSON.stringify(o, null, 2); navigator.clipboard?.writeText(s); console.log(s); } }, 'copy').name('Copy configuration');
    gui.add({ reset: () => {
      Object.assign(o, D); headingMotion.duration = D.duration; headingMotion.stagger = D.stagger; headingMotion.threshold = D.threshold;
      ['--h-weight', '--h-hero', '--h-section', '--h-ls', '--h-lh', '--h-case', '--mh-scale', '--mh-cycle', '--mh-intensity', '--mh-texture', ...PAL].forEach(k => root.style.removeProperty(k));
      delete root.dataset.mhMode; delete root.dataset.mhDrift; typo(); gui.controllersRecursive().forEach(c => c.updateDisplay());
    } }, 'reset').name('Reset defaults');
    o.hero = Math.round(px('--h-hero')) || 80; o.section = Math.round(px('--h-section')) || 58; // shown values are the current computed sizes
    gui.controllersRecursive().forEach(c => c.updateDisplay());
    [f, t, p, a].forEach(x => x.close()); gui.close();
    return () => { gui.destroy(); ['--h-weight', '--h-hero', '--h-section', '--h-ls', '--h-lh', '--h-case', '--mh-scale', '--mh-cycle', '--mh-intensity', '--mh-texture', ...PAL].forEach(k => root.style.removeProperty(k)); delete root.dataset.mhMode; delete root.dataset.mhDrift; };
  }, []);
  return null;
}
