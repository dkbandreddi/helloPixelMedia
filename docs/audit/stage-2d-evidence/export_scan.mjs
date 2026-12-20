// Named/default exports that no other src file references (static; dynamic import() strings and JSX tag names counted).
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname, basename } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk('src').filter(f => ['.js', '.jsx'].includes(extname(f))); const txt = Object.fromEntries(files.map(f => [f, readFileSync(f, 'utf8')]));
const big = files.map(f => [f, txt[f].split('\n').length]).filter(x => x[1] > 250).sort((a, b) => b[1] - a[1]);
const unused = [];
for (const f of files) {
  const names = [...txt[f].matchAll(/export\s+(?:const|function|class|let)\s+(\w+)/g)].map(m => m[1]);
  for (const n of names) { const hit = files.some(g => g !== f && new RegExp('\\b' + n + '\\b').test(txt[g])); const self = (txt[f].match(new RegExp('\\b' + n + '\\b', 'g')) || []).length; if (!hit) unused.push([f.replace('src/', ''), n, self > 1 ? 'used inside its own file' : 'unreferenced']); }
}
console.log(JSON.stringify({ filesOver250Lines: big, exportsNotImportedElsewhere: unused }, null, 1));
