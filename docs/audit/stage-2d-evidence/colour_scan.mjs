// Stage 2D.1: classify literal colours in src/**. Read-only. Usage: node colour_scan.mjs > colour-scan.json
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk('src').filter(f => ['.css', '.jsx', '.js'].includes(extname(f)) && !f.endsWith('tokens.css'));
const tokens = readFileSync('src/styles/tokens.css', 'utf8') + readFileSync('src/styles/obsidian.css', 'utf8');
const tokenHex = new Set([...tokens.matchAll(/--[\w-]+:\s*(#[0-9a-fA-F]{3,8})\b/g)].map(m => m[1].toLowerCase()));
const re = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b(?![\w-])|\brgba?\(\s*[\d.\s,%\/]+\)|\bhsla?\([^)]*\)/g;
const cat = f => {
  if (/src\/scene\/|AeroShards|LaserFlow|PixelCard\.jsx|pixelTrace|ShardsFallback|createHero|\.glsl|shader/i.test(f)) return 'E webgl/canvas/shader';
  if (/service-animations\/.*\.(js|jsx)$/.test(f) || /lib\/contactFx|lib\/.*fx/i.test(f)) return 'F animation';
  if (/-art\.jsx|cine-art|tv-art|Art\.jsx|ArticleArt|Diagram|Illustration|ContactIcons|ContactPhone|IconPhone|aura/i.test(f)) return 'D artwork/illustration';
  if (/cinema\.css|tv\.css|social-hero|social-tunnel|meta-hero|meta-sections|gbp\.css|contact\.css|web\.css|web-development|mobile-hero|mobile-sections|about-page|aura\.css|pipeline|advantage|reactor|seo\.css|google-ads\.css|journey|social-sections|solutions/.test(f)) return 'C component-specific visual';
  if (/nav|footer|buttons|global|glass|hero\.css|sections|services\.css|service-pages|support|process|reviews|clients|about\.css|blog|obsidian|CardSwap|LogoLoop|MaskedHeading/.test(f)) return 'B shared interface';
  return 'C component-specific visual';
};
const norm = s => s.toLowerCase().replace(/\s+/g, ' ').replace(/\s*\/\s*/g, '/').replace(/,\s*/g, ' ');
const rows = [], byVal = {}, byCat = {}, byFile = {};
for (const f of files) {
  const src = readFileSync(f, 'utf8').split('\n');
  src.forEach((line, i) => {
    if (/^\s*(\/\/|\/\*|\*)/.test(line) && !/[;{]/.test(line)) return;
    if (/var\(--[\w-]+\s*,\s*(#|rgb)/.test(line)) { /* fallback inside var(): still a literal, counted */ }
    for (const m of line.matchAll(re)) {
      const v = norm(m[0]); const c = cat(f);
      const dupToken = tokenHex.has(v) ? 'equals token value' : '';
      rows.push({ f, l: i + 1, v, c, dupToken });
      (byVal[v] ??= { n: 0, files: new Set(), cats: new Set() }); byVal[v].n++; byVal[v].files.add(f); byVal[v].cats.add(c);
      byCat[c] = (byCat[c] || 0) + 1; byFile[f] = (byFile[f] || 0) + 1;
    }
  });
}
const rep = Object.entries(byVal).map(([v, o]) => ({ v, n: o.n, files: o.files.size, cats: [...o.cats] })).sort((a, b) => b.n - a.n);
// G candidate: literal used in 4+ files, or hex that equals an existing token value
const G = rep.filter(x => x.files >= 4 || tokenHex.has(x.v));
console.log(JSON.stringify({ total: rows.length, distinct: rep.length, byCat, topFiles: Object.entries(byFile).sort((a, b) => b[1] - a[1]).slice(0, 15), repeatedAcrossFiles: G.slice(0, 40), literalsEqualToToken: rows.filter(r => r.dupToken).length, topValues: rep.slice(0, 25) }, null, 1));
