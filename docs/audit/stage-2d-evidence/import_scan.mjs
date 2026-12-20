// Unused imports, console statements, TODO/FIXME, commented-out code, duplicated constants (same const name + literal in 3+ files).
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk('src').filter(f => ['.js', '.jsx'].includes(extname(f)));
const unusedImports = [], consoleCalls = [], todos = [], dupConst = {}, stale = [];
for (const f of files) {
  const t = readFileSync(f, 'utf8'), body = t.replace(/^import .*$/gm, '');
  for (const m of t.matchAll(/^import\s+([^;]+?)\s+from\s+['"][^'"]+['"]/gm)) {
    const names = m[1].replace(/[{}]/g, ',').split(',').map(s => s.trim().split(/\s+as\s+/).pop().replace(/^\*\s*as\s+/, '').trim()).filter(Boolean);
    for (const n of names) if (!new RegExp('\\b' + n.replace('$', '\\$') + '\\b').test(body)) unusedImports.push([f.replace('src/', ''), n]);
  }
  t.split('\n').forEach((l, i) => { if (/console\.(log|debug|info)\(/.test(l)) consoleCalls.push(`${f.replace('src/', '')}:${i + 1}`); if (/TODO|FIXME|XXX|HACK/.test(l)) todos.push(`${f.replace('src/', '')}:${i + 1} ${l.trim().slice(0, 90)}`); if (/^\s*\/\/\s*(const|let|import|return|if|for)\b.*[;{]\s*$/.test(l)) stale.push(`${f.replace('src/', '')}:${i + 1}`); });
  for (const m of t.matchAll(/^const\s+(LAV|VIO|GOLD|PLAT|DARK|TITAN|WHITE|UID|clamp|pad|ease|lerp|rand)\b\s*=\s*([^;\n]+)/gm)) (dupConst[m[1] + ' = ' + m[2].trim().slice(0, 60)] ??= []).push(f.replace('src/', ''));
}
const fnDup = {}; for (const f of files) { const t = readFileSync(f, 'utf8'); for (const m of t.matchAll(/^(?:export )?(?:const|function)\s+(clamp|lerp|pad|ease\w*|smoothstep|rand\w*|mix|damp)\b/gm)) (fnDup[m[1]] ??= []).push(f.replace('src/', '')); }
console.log(JSON.stringify({ unusedImports, consoleCalls, todos, commentedOutCode: stale, repeatedConstants: Object.entries(dupConst).filter(([, v]) => v.length >= 2), helperFunctionsDefinedInSeveralFiles: Object.entries(fnDup).filter(([, v]) => v.length >= 2) }, null, 1));
