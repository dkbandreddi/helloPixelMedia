// Builds the three corridor media-wall textures (left wall, right wall, ceiling; the floor reuses the ceiling) for the Social Media Marketing hero, and the
// placement table src/data/social-mosaic.js that tells the hero where each of the 22 independently animated content panels sits ON those surfaces (so a panel
// is pixel-identical to the mosaic cell it covers and can peel off without a visible change). Cells are packed in tight horizontal bands with no gaps.
// Source art: the same ORIGINAL CONCEPTUAL procedural drawings as the panels (tools/social-art-lib.mjs) in hue/seed variants: placeholders, not client work.
// To use genuine content: swap the `pool()` source for real images (e.g. <img> cells from a folder) and re-run: node tools/build-social-mosaics.mjs
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tiles } from '../src/data/social-tiles.js';
import { params } from './social-art-params.mjs';
import { svgFor } from './social-art-lib.mjs';

const W = 4096, WALL_H = 416, CEIL_H = 624, OUT = 'public/images/social', TMP = '/tmp/hpm-mosaic';
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const meta = Object.fromEntries(tiles.map((t) => [t.id, t]));
const HUES = [0, 28, -24, 48];
const pool = tiles.flatMap((t) => HUES.map((h, v) => ({ id: t.id, hue: h, seed: params[t.id].seed + v * 101, v })));
let uid = 0;
const cellSvg = (a) => { // one inline SVG per cell; ids made unique so gradients do not collide inside one document
  const t = { ...meta[a.id], ...params[a.id], seed: a.seed }, n = ++uid;
  return svgFor(t).replace(/ width="\d+" height="\d+" viewBox/, ' width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox').replace(/id="(\w+)"/g, `id="$1_${n}"`).replace(/url\(#(\w+)\)/g, `url(#$1_${n})`);
};

// surface: { h, bands:[heights], keys:[{slot, x(center), band}] }
function build(name, surf, seed) {
  const r = rng(seed), cells = [], rects = {}; let y = 0, last = [];
  surf.bands.forEach((bh, bi) => {
    const keys = surf.keys.filter((k) => k.band === bi).sort((a, b) => a.x - b.x); let x = 0, ki = 0;
    while (x < W) {
      const k = keys[ki];
      if (k) { const t = meta[meta.__s?.[k.slot] ?? tiles.find((q) => q.slot === k.slot).id], kw = Math.round(((t.w / t.h) * (bh - 2))); if (x + kw / 2 >= k.x) {
        cells.push({ x: x + 1, y: y + 1, w: kw - 0, h: bh - 2, art: { id: t.id, hue: 0, seed: params[t.id].seed }, key: true });
        rects[k.slot] = { x: x + 1, y: y + 1, w: kw, h: bh - 2 }; x += kw + 2; ki++; continue; } }
      const cw = Math.round(bh * [0.6, 0.75, 0.75, 1, 1, 1.33, 1.33, 1.7][Math.floor(r() * 8)] + (r() - 0.5) * 16);
      if (x + cw > W - 20) { cells.push({ x: x + 1, y: y + 1, w: W - x - 2, h: bh - 2, art: pool[Math.floor(r() * pool.length)] }); break; }
      let a; do { a = pool[Math.floor(r() * pool.length)]; } while (last.includes(a.id)); last = [...last.slice(-5), a.id];
      cells.push({ x: x + 1, y: y + 1, w: cw - 2, h: bh - 2, art: a }); x += cw;
    }
    y += bh;
  });
  const html = `<body style="margin:0;background:#07040f"><div style="position:relative;width:${W}px;height:${surf.h}px;overflow:hidden">${cells.map((c) => `<div style="position:absolute;left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;overflow:hidden;${c.art.hue ? `filter:hue-rotate(${c.art.hue}deg)` : ''}">${cellSvg(c.art)}</div>`).join('')}</div></body>`;
  return { html, rects, n: cells.length, name, h: surf.h };
}

const walls = (flip) => ({ h: WALL_H, bands: [104, 104, 104, 104], keys: [0, 1, 2, 3, 4, 5, 6, 7].map((j) => ({ slot: j + (flip ? 8 : 0), x: flip ? W - (1900 + j * 235) : 1900 + j * 235, band: [1, 2, 0, 3, 2, 1, 3, 0][j] })) });
const ceil = { h: CEIL_H, bands: [104, 104, 104, 104, 104, 104], keys: [{ slot: 16, x: W - 2250, band: 2 }, { slot: 17, x: W - 2950, band: 4 }, { slot: 18, x: W - 3550, band: 1 }] };
const jobs = [['mosaic-left', build('left', walls(false), 7)], ['mosaic-right', build('right', walls(true), 8)], ['mosaic-ceiling', build('ceiling', ceil, 9)]];

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const pg = await browser.newPage(); const rects = {};
for (const [file, j] of jobs) {
  await pg.setViewport({ width: W, height: j.h, deviceScaleFactor: 1 });
  await pg.setContent(j.html, { waitUntil: 'load', timeout: 120000 });
  const png = `${TMP}/${file}.png`; await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: W, height: j.h } });
  execFileSync('cwebp', ['-quiet', '-q', '58', '-m', '6', png, '-o', `${OUT}/${file}.webp`]);
  Object.assign(rects, j.rects); console.log(file, j.n, 'cells');
}
await browser.close(); rmSync(TMP, { recursive: true, force: true });
const surfOf = (s) => (s < 8 ? 'L' : s < 16 ? 'R' : 'C');
writeFileSync('src/data/social-mosaic.js', `// GENERATED by tools/build-social-mosaics.mjs: texture sizes and where each content panel (by slot) sits on its surface, in texture pixels. Do not edit.
export const MOSAIC = { W: ${W}, wallH: ${WALL_H}, ceilH: ${CEIL_H}, rects: ${JSON.stringify(Object.fromEntries(Object.entries(rects).map(([s, r]) => [s, { ...r, s: surfOf(+s) }])))} };
`);
