// Splits the colour literals that duplicate brand/interface tokens into CSS (var() is possible) vs JS/SVG attribute (var() only via style/currentColor).
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const val = ['#c4b5fd', '#8b5cf6', '#d4b77a', '#15101f', '#21182f', '#0c0815', '#f4b740', '#150d29', '#f3eeff', '#e2c58a', '#f1dcaa'];
const out = { cssFiles: {}, jsFiles: {} }; let lavAlphaCss = 0, lavAlphaJs = 0, fallbackInVar = 0;
for (const f of walk('src').filter(f => ['.css', '.jsx', '.js'].includes(extname(f)) && !f.endsWith('tokens.css') && !f.endsWith('obsidian.css'))) {
  const t = readFileSync(f, 'utf8').toLowerCase(); const css = f.endsWith('.css'); const b = css ? out.cssFiles : out.jsFiles;
  for (const v of val) { const n = t.split(v).length - 1; if (n) b[v] = (b[v] || 0) + n; }
  const la = (t.match(/rgba?\(\s*196[\s,]+181[\s,]+253/g) || []).length; if (css) lavAlphaCss += la; else lavAlphaJs += la;
  fallbackInVar += (t.match(/var\(--[\w-]+\s*,\s*(#|rgb)/g) || []).length;
}
console.log(JSON.stringify({ ...out, lavenderWithAlpha: { css: lavAlphaCss, js: lavAlphaJs }, varFallbackLiterals: fallbackInVar }));
