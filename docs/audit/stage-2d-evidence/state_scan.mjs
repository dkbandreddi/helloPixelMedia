// Interaction states: selectors with :hover but no :focus-visible (or :focus) counterpart anywhere in src CSS; outline:none usage.
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const css = Object.fromEntries(walk('src').filter(f => extname(f) === '.css').map(f => [f, readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')]));
const all = Object.values(css).join('\n');
const hov = new Map(), foc = new Set();
for (const [f, t] of Object.entries(css)) { const parts = t.split('{'); for (let i = 0; i < parts.length - 1; i++) { const head = parts[i].split(/[};]/).pop(); for (const s of head.split(',')) { const k = s.trim().replace(/\s+/g, ' ');
  if (/:hover/.test(k)) { const base = k.replace(/:hover/g, '').replace(/:not\([^)]*\)/g, ''); if (!hov.has(base)) hov.set(base, f); }
  if (/:focus-visible|:focus-within|:focus\b/.test(k)) foc.add(k.replace(/:focus-visible|:focus-within|:focus/g, '').replace(/:not\([^)]*\)/g, '')); } } }
const missing = [...hov].filter(([b]) => b && /\b(a|button)\b|\.btn|-btn|-link|-cta|\[role=button\]|\.nav|-card\b/.test(b) && !foc.has(b)).map(([b, f]) => `${b}  (${f.replace('src/', '')})`);
console.log(JSON.stringify({ hoverSelectors: hov.size, withFocusCounterpart: [...hov].filter(([b]) => foc.has(b)).length, interactiveHoverWithoutFocusRule: missing.length, sample: missing.slice(0, 40), outlineNone: (all.match(/outline:\s*(none|0)\b/g) || []).length, focusVisibleRules: (all.match(/:focus-visible/g) || []).length, reducedMotionBlocks: (all.match(/prefers-reduced-motion/g) || []).length, globalFocusRule: /(^|[},\s])(:focus-visible|\*:focus-visible)\s*\{/.test(all) }, null, 1));
