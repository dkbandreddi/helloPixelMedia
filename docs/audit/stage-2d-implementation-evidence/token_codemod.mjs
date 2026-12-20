// Exact-value colour -> existing token replacement, CSS only. Dry run by default; pass --write to edit.
// Replaces a literal only when ALL hold: the file is not a token file; the declaration is not a custom-property definition;
// the property is color / background(-color) / border* / outline / caret / text-decoration colour; the value has no gradient,
// and the literal is not already the fallback inside var(--x, #hex).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const WRITE = process.argv.includes('--write');
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const MAP = { '#c4b5fd': 'var(--lavender)', '#d4b77a': 'var(--gold)', '#15101f': 'var(--purple-dark)', '#21182f': 'var(--surface-raised)', '#0c0815': 'var(--deep)', '#8b5cf6': 'var(--violet)' };
const SKIP_FILES = /tokens\.css$|obsidian\.css$/;
const PROP = /^(color|background|background-color|border(?:-(?:top|right|bottom|left|inline|block)(?:-[a-z]+)?)?(?:-color)?|outline|outline-color|caret-color|text-decoration-color|accent-color)$/;
const log = []; let n = 0;
for (const f of walk('src').filter(f => extname(f) === '.css' && !SKIP_FILES.test(f))) {
  let t = readFileSync(f, 'utf8'); const orig = t;
  t = t.replace(/(^|[;{\s])([a-z-]+)\s*:\s*([^;{}]*?)(?=;|\}|$)/gm, (all, pre, prop, val) => {
    if (!PROP.test(prop) || /gradient\(|data:|url\(/.test(val)) return all;
    let v2 = val.replace(/#(?:c4b5fd|d4b77a|15101f|21182f|0c0815|8b5cf6)\b/gi, (m, off) => {
      const before = val.slice(0, off); if (/var\(\s*--[\w-]+\s*,\s*$/.test(before)) return m; // fallback position
      n++; log.push(`${f.replace('src/', '')}  ${prop}: ${m} -> ${MAP[m.toLowerCase()]}`); return MAP[m.toLowerCase()]; });
    return v2 === val ? all : all.replace(val, v2);
  });
  if (WRITE && t !== orig) writeFileSync(f, t);
}
console.log(`${WRITE ? 'WROTE' : 'DRY RUN'}: ${n} replacements`); const byFile = {}; log.forEach(l => { const k = l.split('  ')[0]; byFile[k] = (byFile[k] || 0) + 1; }); console.log(JSON.stringify(byFile)); if (!WRITE) console.log(log.join('\n'));
