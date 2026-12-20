// Stage 2D.1: design-token usage statistics over src/**/*.css. Read-only. node css_stats.mjs > css-stats.json
import { readFileSync, readdirSync, statSync } from 'node:fs'; import { join, extname } from 'node:path';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const all = walk('src'); const css = all.filter(f => extname(f) === '.css'); const js = all.filter(f => ['.js', '.jsx'].includes(extname(f)));
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '');
const text = Object.fromEntries(css.map(f => [f, strip(readFileSync(f, 'utf8'))]));
const jsText = js.map(f => readFileSync(f, 'utf8')).join('\n');
const tally = (m, k) => { m[k] = (m[k] || 0) + 1; };
const out = { files: css.length };
// custom properties
const defs = {}, uses = {};
for (const [f, t] of Object.entries(text)) {
  for (const m of t.matchAll(/(--[\w-]+)\s*:/g)) (defs[m[1]] ??= new Set()).add(f);
  for (const m of t.matchAll(/var\(\s*(--[\w-]+)/g)) tally(uses, m[1]);
}
for (const m of jsText.matchAll(/(--[\w-]+)/g)) tally(uses, m[1] + '@js');
const jsUse = n => (uses[n + '@js'] || 0);
out.customProps = { defined: Object.keys(defs).length,
  definedNeverReadInCss: Object.keys(defs).filter(n => !uses[n]).map(n => ({ n, jsMention: jsUse(n) })).filter(x => true),
  usedButNeverDefined: Object.keys(uses).filter(n => !n.endsWith('@js') && !defs[n]).map(n => ({ n, uses: uses[n], jsMention: jsUse(n) })) };
// !important
const imp = {}; for (const [f, t] of Object.entries(text)) { const c = (t.match(/!important/g) || []).length; if (c) imp[f] = c; }
out.important = { total: Object.values(imp).reduce((a, b) => a + b, 0), byFile: imp };
// media queries
const mq = {}; for (const t of Object.values(text)) for (const m of t.matchAll(/@media\s*([^{]+)\{/g)) tally(mq, m[1].trim().replace(/\s+/g, ' '));
out.media = Object.entries(mq).sort((a, b) => b[1] - a[1]).slice(0, 40);
const bp = {}; for (const t of Object.values(text)) for (const m of t.matchAll(/\((?:min|max)-width:\s*([\d.]+)(px|em|rem)\)/g)) tally(bp, m[1] + m[2]);
out.widthBreakpoints = Object.entries(bp).sort((a, b) => b[1] - a[1]);
// property value distributions
const prop = (names) => { const m = {}; for (const t of Object.values(text)) for (const d of t.matchAll(new RegExp(`(?:^|[;{\\s])(${names}):\\s*([^;}]+)`, 'g'))) tally(m, d[2].trim().replace(/\s+/g, ' ')); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
out.fontWeight = prop('font-weight'); out.lineHeight = prop('line-height').slice(0, 25); out.letterSpacing = prop('letter-spacing').slice(0, 25);
out.fontFamily = prop('font-family').slice(0, 25); out.zIndex = prop('z-index'); out.radius = prop('border-radius').slice(0, 40);
out.easing = prop('transition-timing-function|animation-timing-function'); 
const dur = {}; for (const t of Object.values(text)) for (const m of t.matchAll(/(?:transition|animation)[\w-]*:\s*[^;}]*?(\.?\d*\.?\d+m?s)\b/g)) tally(dur, m[1]); out.durations = Object.entries(dur).sort((a, b) => b[1] - a[1]).slice(0, 25);
const ease = {}; for (const t of Object.values(text)) for (const m of t.matchAll(/cubic-bezier\([^)]+\)|\bease(?:-in-out|-in|-out)?\b|\blinear\b/g)) tally(ease, m[0].replace(/\s+/g, '')); out.easeAny = Object.entries(ease).sort((a, b) => b[1] - a[1]).slice(0, 20);
const fs = {}; for (const t of Object.values(text)) for (const m of t.matchAll(/font-size:\s*([^;}]+)/g)) tally(fs, m[1].trim()); 
out.fontSizeDistinct = Object.keys(fs).length; out.fontSizeTop = Object.entries(fs).sort((a, b) => b[1] - a[1]).slice(0, 30);
out.fontSizeTokenised = Object.entries(fs).filter(([k]) => /var\(--h-/.test(k)).reduce((a, [, n]) => a + n, 0);
out.fontSizeTotal = Object.values(fs).reduce((a, b) => a + b, 0);
// spacing: px values in spacing properties, off the 4px grid
const sp = {}, spFile = {}; let spTotal = 0, spOff = 0;
for (const [f, t] of Object.entries(text)) for (const d of t.matchAll(/(?:^|[;{\s])((?:padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left)(?:-[a-z]+)?):\s*([^;}]+)/g)) {
  if (/^(top|right|bottom|left)$/.test(d[1])) continue;
  for (const px of d[2].matchAll(/(-?\d*\.?\d+)px/g)) { const n = Math.abs(+px[1]); if (n === 0) continue; spTotal++; if (n % 4 !== 0 && n !== 2 && n !== 1) { spOff++; tally(sp, n + 'px'); tally(spFile, f); } }
}
out.spacing = { pxValues: spTotal, offFourGrid_excl_1_2: spOff, offValues: Object.entries(sp).sort((a, b) => b[1] - a[1]).slice(0, 15), byFile: Object.entries(spFile).sort((a, b) => b[1] - a[1]).slice(0, 12), tokenised: Object.values(text).join('').match(/(?:padding|margin|gap)[\w-]*:[^;}]*var\(--/g)?.length || 0, clampOrCalc: Object.values(text).join('').match(/(?:padding|margin|gap)[\w-]*:[^;}]*(?:clamp|calc|min|max)\(/g)?.length || 0 };
// shadows, gradients
out.shadowDistinct = new Set(Object.values(text).join('').match(/box-shadow:[^;}]+/g)).size; out.shadowTotal = (Object.values(text).join('').match(/box-shadow:/g) || []).length;
out.gradients = (Object.values(text).join('').match(/(?:linear|radial|conic)-gradient\(/g) || []).length;
// container widths
const cw = {}; for (const t of Object.values(text)) for (const m of t.matchAll(/max-width:\s*(min\([^;}]+\)|[\d.]+(?:px|rem|ch)|var\(--[\w-]+\))/g)) tally(cw, m[1]); out.maxWidths = Object.entries(cw).sort((a, b) => b[1] - a[1]).slice(0, 25);
// selectors defined in several files
// simple top-level selector scan by splitting on braces (no nested-group regex)
const sel = {}; for (const [f, t] of Object.entries(text)) { const parts = t.split('{'); for (let i = 0; i < parts.length - 1; i++) { const head = parts[i].split(/[};]/).pop().trim(); if (!head || head.startsWith('@') || /^[\d.]+%|^(from|to)$/.test(head)) continue; for (const one of head.split(',')) { const k = one.trim().replace(/\s+/g, ' '); if (/^[.#][\w-]+$/.test(k)) (sel[k] ??= new Set()).add(f); } } }
out.simpleSelectorInSeveralFiles = Object.entries(sel).filter(([, s]) => s.size > 1).map(([k, s]) => [k, [...s]]).slice(0, 60);
out.cssBytes = css.reduce((a, f) => a + statSync(f).size, 0);
console.log(JSON.stringify(out, null, 1));
