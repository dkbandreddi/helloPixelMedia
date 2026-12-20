// Rules that set text-transform:uppercase: what tracking, size and weight each uses (the "approved eyebrow style" in practice).
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const rows = [];
for (const f of walk('src').filter(f => extname(f) === '.css')) {
  const t = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of t.matchAll(/([^{}]+)\{([^{}]*text-transform:\s*uppercase[^{}]*)\}/g)) {
    const g = k => (m[2].match(new RegExp('(?:^|;)\\s*' + k + ':\\s*([^;]+)')) || [])[1]?.trim();
    rows.push({ f: f.replace('src/', ''), sel: m[1].trim().split(',')[0].slice(0, 40), ls: g('letter-spacing') || '-', fs: g('font-size') || '-', fw: g('font-weight') || '-', col: g('color') || '-' });
  }
}
const ls = {}; rows.forEach(r => ls[r.ls] = (ls[r.ls] || 0) + 1);
console.log(JSON.stringify({ rules: rows.length, files: new Set(rows.map(r => r.f)).size, byTracking: Object.entries(ls).sort((a, b) => b[1] - a[1]), sample: rows.slice(0, 0) }, null, 1));
const fsz = {}; rows.forEach(r => fsz[r.fs] = (fsz[r.fs] || 0) + 1); console.log('font-size', JSON.stringify(Object.entries(fsz).sort((a, b) => b[1] - a[1]).slice(0, 12)));
const fw = {}; rows.forEach(r => fw[r.fw] = (fw[r.fw] || 0) + 1); console.log('weight', JSON.stringify(fw));
const key = {}; rows.forEach(r => { const k = `${r.ls}/${r.fs}/${r.fw}`; key[k] = (key[k] || 0) + 1; }); console.log('distinct tracking/size/weight combos', Object.keys(key).length, JSON.stringify(Object.entries(key).sort((a, b) => b[1] - a[1]).slice(0, 8)));
