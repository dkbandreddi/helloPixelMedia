import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const want = { '#d4b77a': '--gold (Obsidian)', '#c4b5fd': '--lavender', '#8b5cf6': '--violet', '#15101f': '--purple-dark', '#21182f': '--surface-raised', '#0c0815': '--deep', '#f4b740': 'old --gold (superseded)', '#e2c58a': 'gold variant, no token', '#f1dcaa': 'gold variant, no token', '#150d29': 'old --midnight (superseded)', '#f3eeff': 'old --ink (superseded)', 'rgb(196 181 253/': '--lavender at alpha' };
const out = {};
for (const f of walk('src').filter(f => ['.css', '.jsx', '.js'].includes(extname(f)))) {
  const t = readFileSync(f, 'utf8').toLowerCase().replace(/rgba?\(\s*196\s*[, ]\s*181\s*[, ]\s*253/g, 'rgb(196 181 253/').replace(/rgb\(196 181 253\s*\//g, 'rgb(196 181 253/');
  for (const k of Object.keys(want)) { const n = t.split(k).length - 1; if (n) (out[k] ??= []).push([f.replace('src/', ''), n]); }
}
for (const [k, v] of Object.entries(out)) { v.sort((a, b) => b[1] - a[1]); console.log(`${k}  (${want[k]})  total ${v.reduce((s, x) => s + x[1], 0)} in ${v.length} files:`, v.slice(0, 8).map(x => x.join(':')).join('  ')); }
