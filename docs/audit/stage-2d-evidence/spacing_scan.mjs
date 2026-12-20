// Off-4px spacing declarations: which properties, which kinds of file, which declarations repeat verbatim.
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const kind = f => /service\/|service-animations|service-pages/.test(f) ? 'service pages' : /blog/.test(f) ? 'blog' : /nav|footer|buttons|global|glass|clients|reviews|process|sections|services\.css|hero\.css|about|contact/.test(f) ? 'homepage/shared' : 'other';
const byProp = {}, byKind = {}, decl = {}; let off = 0, total = 0, offIn4Multi = 0;
for (const f of walk('src').filter(f => extname(f) === '.css')) {
  const t = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const d of t.matchAll(/(?:^|[;{\s])((?:padding|margin|gap|row-gap|column-gap)(?:-[a-z]+)?):\s*([^;}]+)/g)) {
    const val = d[2].trim(); if (/var\(|clamp|calc|min\(|max\(/.test(val)) continue;
    const nums = [...val.matchAll(/(-?\d*\.?\d+)px/g)].map(m => Math.abs(+m[1])).filter(n => n); if (!nums.length) continue; total++;
    if (nums.some(n => n % 4 && n > 2)) { off++; byProp[d[1].replace(/-(top|bottom|left|right|inline|block)(-.*)?/, '-side')] = (byProp[d[1].replace(/-(top|bottom|left|right|inline|block)(-.*)?/, '-side')] || 0) + 1; byKind[kind(f)] = (byKind[kind(f)] || 0) + 1; decl[`${d[1]}:${val}`] = (decl[`${d[1]}:${val}`] || 0) + 1; }
  }
}
console.log(JSON.stringify({ literalPxDeclarations: total, withOffGridValue: off, byProperty: byProp, byKind, repeatedVerbatim: Object.entries(decl).filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]).slice(0, 14) }, null, 1));
