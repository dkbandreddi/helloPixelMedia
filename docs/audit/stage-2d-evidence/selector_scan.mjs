// CSS class names with no textual reference in src JS/JSX/data, index.html, scripts/. Dynamic prefixes (template literals, string concat) are treated as references.
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const css = walk('src').filter(f => extname(f) === '.css');
const code = [...walk('src').filter(f => ['.js', '.jsx', '.json'].includes(extname(f))), 'index.html', ...walk('scripts')].map(f => readFileSync(f, 'utf8')).join('\n');
const cssAll = css.map(f => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
const names = new Map(); for (const f of css) { const t = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, m => '{}'); for (const m of t.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) if (!/^\d/.test(m[1])) names.set(m[1], (names.get(m[1]) || new Set()).add(f)); }
const candidates = [];
for (const [n, fs] of names) {
  if (code.includes(n)) continue;
  // dynamic: any prefix of the name (cut at last hyphen) followed by ${ or ' + in code
  let dyn = false; const parts = n.split('-'); for (let k = parts.length - 1; k >= 1 && !dyn; k--) { const pre = parts.slice(0, k).join('-') + '-'; if (code.includes(pre + '${') || code.includes("'" + pre + "' +") || code.includes('`' + pre) && code.includes(pre + '$')) dyn = true; }
  if (!dyn) candidates.push([n, [...fs].map(f => f.replace('src/', ''))]);
}
console.log(JSON.stringify({ classNamesInCss: names.size, noReferenceInCode: candidates.length, candidates }, null, 0));
