// Reachability scan, no dependencies. Roots: index.html, scripts/*.mjs. Follows static imports, import(), import.meta.glob, new URL(...,import.meta.url),
// CSS @import and url(), and reports (a) src files nothing reaches, (b) public/ files nothing mentions (exact, or by a dynamic-path prefix).
// Usage: node docs/audit/stage-2c-evidence/unused_scan.mjs [out.json]
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve, relative, extname } from 'node:path';

const ROOT = process.cwd();
const walk = (d, out = []) => { for (const n of readdirSync(d)) { if (n === '.DS_Store') continue; const p = join(d, n); statSync(p).isDirectory() ? walk(p, out) : out.push(p); } return out; };
const rel = (p) => relative(ROOT, p).split('\\').join('/');
const src = walk(join(ROOT, 'src')), pub = walk(join(ROOT, 'public'));
const EXT = ['', '.js', '.jsx', '.mjs', '.json', '.css', '/index.js', '/index.jsx'];
const resolveSpec = (from, spec) => {
  if (spec.startsWith('@/')) spec = './' + join('src', spec.slice(2)), from = join(ROOT, 'x');
  if (!spec.startsWith('.') && !spec.startsWith('/')) return null;                 // package import
  const base = spec.startsWith('/') ? join(ROOT, spec) : resolve(dirname(from), spec);
  for (const e of EXT) { const p = base + e; if (existsSync(p) && statSync(p).isFile()) return p; }
  return null;
};
const globToRe = (g) => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\//g, '(?:.*/)?').replace(/\*/g, '[^/]*') + '$');
const reached = new Set(), queue = [], text = new Map();
const read = (p) => { if (!text.has(p)) text.set(p, readFileSync(p, 'utf8')); return text.get(p); };
const add = (p) => { if (p && !reached.has(p)) { reached.add(p); queue.push(p); } };
const roots = [join(ROOT, 'index.html'), ...readdirSync(join(ROOT, 'scripts')).map((f) => join(ROOT, 'scripts', f)), join(ROOT, 'vite.config.js')];
roots.forEach(add);
const refs = [];   // every string that could be a path to a public/ or src/ asset
while (queue.length) {
  const f = queue.pop(), t = read(f), dir = dirname(f);
  if (extname(f) === '.json' || !/\.(jsx?|mjs|css|html)$/.test(f)) continue;
  const specs = new Set();
  for (const m of t.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) specs.add(m[1]);
  for (const m of t.matchAll(/@import\s+(?:url\()?['"]([^'"]+)['"]/g)) specs.add(m[1]);
  for (const m of t.matchAll(/new URL\(\s*['"]([^'"]+)['"]\s*,\s*import\.meta\.url/g)) specs.add(m[1]);
  for (const m of t.matchAll(/<script[^>]+src="([^"]+)"/g)) specs.add(m[1]);
  for (const s of specs) add(resolveSpec(f, s));
  for (const m of t.matchAll(/import\.meta\.glob\(\s*(\[[^\]]*\]|['"][^'"]+['"])/g)) {
    for (const g of m[1].match(/['"][^'"]+['"]/g).map((s) => s.slice(1, -1))) { const re = globToRe(rel(resolve(dir, g)));
      src.filter((p) => re.test(rel(p))).forEach(add); }
  }
  for (const m of t.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) { const r = resolveSpec(f, m[1]); if (r) add(r); refs.push(m[1]); }
}
const unusedSrc = src.filter((p) => !reached.has(p) && /\.(jsx?|css|json)$/.test(p) && !/README/.test(p)).map(rel);
// Strings that mention public paths anywhere in reachable code, data, scripts and tools (templates keep their literal prefix)
const corpus = [...reached].filter((p) => /\.(jsx?|mjs|css|html|json)$/.test(p)).map(read).join('\n') + '\n' + src.filter((p) => /\.(jsx?|json|css)$/.test(p)).map(read).join('\n') + '\n' + readFileSync(join(ROOT, 'index.html'), 'utf8');
const mentions = new Set([...corpus.matchAll(/['"`(]((?:\/|\.\/)?(?:images|brand|clients|earth|fonts|videos)\/[^'"`)\s]*)/g)].map((m) => m[1].replace(/^\.?\//, '')));
const prefixes = [...mentions].filter((m) => m.includes('${')).map((m) => m.split('${')[0]);
const exact = new Set([...mentions].filter((m) => !m.includes('${')));
const stems = [...corpus.matchAll(/['"`]([a-z0-9-]+)['"`]/g)].map((m) => m[1]);          // slugs and ids used to build paths
const pubInfo = pub.map((p) => { const r = rel(p).replace(/^public\//, ''); const size = statSync(p).size;
  const base = r.split('/').pop().replace(/\.[^.]+$/, '').replace(/-\d+(w)?$/, '');
  return { path: r, size, exact: exact.has(r), prefix: prefixes.some((x) => r.startsWith(x)), stem: new Set(stems).has(base) || new Set(stems).has(r.split('/').pop().replace(/\.[^.]+$/, '')) }; });
const out = { counts: { src: src.length, srcReached: src.filter((p) => reached.has(p)).length, public: pub.length }, unusedSrc,
  publicUnreferenced: pubInfo.filter((x) => !x.exact && !x.prefix && !x.stem).map((x) => `${x.path} (${x.size})`),
  publicOnlyByPrefixOrStem: pubInfo.filter((x) => !x.exact && (x.prefix || x.stem)).length, publicExact: pubInfo.filter((x) => x.exact).length };
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 6000));
