// Generates the ORIGINAL CONCEPTUAL placeholder artwork for the Social Media Marketing hero (public/images/social/*.webp).
// Procedural SVG (tools/social-art-lib.mjs), rendered in the installed Chrome via puppeteer-core, encoded with cwebp. NOT client work, NOT photographs:
// replace each file (same name, same aspect ratio) with genuine Hello Pixel Media content when supplied. Run: node tools/gen-social-art.mjs
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { tiles as meta } from '../src/data/social-tiles.js';
import { params } from './social-art-params.mjs';
import { svgFor } from './social-art-lib.mjs';
const tiles = meta.map((m) => ({ ...m, ...params[m.id] }));
const OUT = 'public/images/social', TMP = process.env.TMPDIR_ART || '/tmp/hpm-social-art';
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const pg = await browser.newPage();
for (const t of tiles) {
  await pg.setViewport({ width: t.w, height: t.h, deviceScaleFactor: 1 });
  await pg.setContent(`<body style="margin:0;background:#000">${svgFor(t)}</body>`);
  const png = `${TMP}/${t.id}.png`; await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: t.w, height: t.h } });
  execFileSync('cwebp', ['-quiet', '-q', '74', '-m', '6', png, '-o', `${OUT}/${t.id}.webp`]);
}
await browser.close(); rmSync(TMP, { recursive: true, force: true });
console.log(`${tiles.length} tiles -> ${OUT}`);
