// Checks the raw prerendered HTML (no JavaScript executed) against the approved content module. Run after `npm run build:static`.
import { readFile } from 'node:fs/promises';
import { SEO_CONTENT } from '../src/data/seo-content.js';
import { services } from '../src/data/services.js';

const html = await readFile('dist/services/seo.html', 'utf8');
const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ');
const norm = (t) => t.replace(/\s+/g, ' ').trim();
const SKIP = new Set(['deferred', 'scene', 'meta']);
let total = 0; const missing = [];
(function walk(v, path) {
  if (typeof v === 'string') { if (v.length > 3 && !/^[a-z-]+$/.test(v) && !/^\//.test(v) && !v.startsWith('#')) { total++; if (!text.includes(norm(v))) missing.push(`${path}: ${v.slice(0, 70)}`); } return; }
  if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!SKIP.has(k)) walk(x, `${path}.${k}`);
})(SEO_CONTENT, 'SEO_CONTENT');
const s = services.find((x) => x.published);
const count = (re) => (html.match(re) || []).length;
const checks = {
  'strings checked / missing': `${total} / ${missing.length}`,
  'h1': count(/<h1[ >]/g), 'h2': count(/<h2[ >]/g),
  'FAQ items': count(/class="fq-item/g), 'orbit modules (buttons)': count(/class="rx-mod/g),
  'title': /<title>([^<]*)<\/title>/.exec(html)?.[1], 'canonical': /rel="canonical" href="([^"]*)"/.exec(html)?.[1],
  'meta description matches registry': html.includes(`content="${s.metaDescription.replace(/&/g, '&amp;')}"`) || html.includes(s.metaDescription),
  'robots noindex': /name="robots"/.test(html), 'JSON-LD blocks': count(/application\/ld\+json/g), 'Related Services links': count(/class="rs-card|class="rs-go/g),
  'canvas elements': count(/<canvas/g), 'lang': /<html lang="([^"]*)"/.exec(html)?.[1],
};
console.log(checks); if (missing.length) console.log('MISSING:\n' + missing.join('\n'));
