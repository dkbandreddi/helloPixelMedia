// Static prerender for the finished routes (no framework, no new dependency): serves dist/ locally, loads each published route in the installed Chrome via
// puppeteer-core (already a dev dependency) with reduced motion (so no entrance has hidden anything), and writes the rendered #root plus the page's own
// head metadata into a copy of dist/index.html. The client still boots with createRoot and replaces the markup, so nothing hydrates and nothing can mismatch.
// Also writes the 404 page, sitemap.xml, robots.txt and .htaccess from the same registry. Run after `vite build`: `npm run build:static`.
// Chrome: CHROME_PATH or the default macOS location. STAGING=1 writes a robots.txt / header that blocks indexing.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import puppeteer from 'puppeteer-core';
import { services } from '../src/data/services.js';
import { site } from '../src/data/site.js';
import { articles, BLOG, isPublished, articlePath } from '../src/data/articles.js';

const DIST = resolve('dist'), STAGING = process.env.STAGING === '1';
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webm': 'video/webm', '.mov': 'video/quicktime' };
const published = services.filter((s) => s.published);
const drafts = services.filter((s) => !s.published && s.prerender); // prerendered (hero HTML in the build) but noindex, never in the sitemap
const template = await readFile(join(DIST, 'index.html'), 'utf8');

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]); let file = join(DIST, path);
  if (!file.startsWith(DIST) || !existsSync(file) || !statSync(file).isFile() || path.endsWith('/')) file = join(DIST, 'index.html');   // a directory (dist/services) is not a file: serve the shell
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const setTag = (html, re, tag) => (re.test(html) ? html.replace(re, tag) : html.replace('</head>', `${tag}\n</head>`));

function page(html, { title, description, path, noindex, ld, root, css = [], ogType = 'website', hideUntilBoot = false, keepCanonical = false }) {
  const url = site.url + path;
  html = html.replace(/<title>.*?<\/title>/s, `<title>${esc(title)}</title>`);
  html = setTag(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}">`);
  html = noindex && !keepCanonical ? html.replace(/<link rel="canonical"[^>]*>\n?/, '') : setTag(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}">`); // same rule as usePage: no canonical while a page is noindex
  html = setTag(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}">`);
  html = setTag(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}">`);
  html = setTag(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}">`);
  html = setTag(html, /<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${ogType}">`);
  html = setTag(html, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}">`);
  html = html.replace(/<script type="application\/ld\+json"[^>]*>.*?<\/script>\n?/s, '');
  if (ld) html = html.replace('</head>', `<script type="application/ld+json" data-page-ld>${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`); // data-page-ld: usePage adopts this block instead of appending a duplicate
  // the route's own (lazy) stylesheets, so the markup is styled even before the script has loaded the chunks
  css.filter((h) => !html.includes(h)).forEach((h) => { html = html.replace('</head>', `<link rel="stylesheet" href="${h}">\n</head>`); });
  if (noindex) html = html.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
  if (hideUntilBoot) html = html.replace('</head>', '<style>#root[data-prerender]{visibility:hidden}</style>\n<noscript><style>#root[data-prerender]{visibility:visible}</style></noscript>\n</head>'); // the markup is for crawlers and no-JS readers; the app clears the flag once it has mounted (RootLayout)
  return root == null ? html : html.replace('<div id="root"></div>', `<div id="root"${hideUntilBoot ? ' data-prerender' : ''}>${root}</div>`);
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const out = [];
for (const s of [...published, ...drafts]) {
  const pg = await browser.newPage(); await pg.setViewport({ width: 1440, height: 900 });
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.goto(origin + s.canonicalPath, { waitUntil: 'load' });
  await pg.waitForFunction((pub, sol, web, soc, met, app, gbp, cine, tvc) => (document.querySelectorAll('section.svs').length >= 8 && document.querySelectorAll('.fq-item').length >= 1) || (!pub && document.querySelector('#sv-h1') && (!soc || (document.querySelector('.smh3-fin') && document.querySelectorAll('.sx-card').length >= 7 && document.querySelectorAll('.fq-item').length >= 10 && document.querySelector('#attention-gateway .ca-btn'))) && (!cine || (document.querySelectorAll('.cv-frame').length >= 3 && document.querySelectorAll('.cv-svc').length >= 8 && document.querySelectorAll('.fq-item').length >= 15 && document.querySelector('#final-frame .ca-btn'))) && (!tvc || (document.querySelectorAll('.tv-slot').length >= 6 && document.querySelectorAll('.cv-svc').length >= 8 && document.querySelectorAll('.fq-item').length >= 15 && document.querySelector('#broadcast-gateway .ca-btn'))) && (!gbp || (document.querySelectorAll('.gb-b').length >= 11 && document.querySelectorAll('.mb-svc').length >= 8 && document.querySelectorAll('.fq-item').length >= 15 && document.querySelector('#discovery-gateway .ca-btn'))) && (!app || (document.querySelectorAll('.ap-plate').length >= 6 && document.querySelectorAll('.mb-svc').length >= 8 && document.querySelectorAll('.fq-item').length >= 15 && document.querySelector('#launch-gateway .ca-btn'))) && (!met || (document.querySelectorAll('.mh-in').length >= 10 && document.querySelectorAll('.ma-svc').length >= 8 && document.querySelectorAll('.fq-item').length >= 12 && document.querySelector('#conversion-gateway .ca-btn'))) && (!web || document.querySelectorAll('.wx-card').length >= 7 && document.querySelectorAll('.fq-item').length >= 12 && document.querySelector('#creation-gateway .ca-btn')) && (!sol || (document.querySelectorAll('.as-card').length >= 4 && document.querySelectorAll('.pa-card').length >= 6 && document.querySelectorAll('.pl-m').length >= 7 && document.querySelectorAll('.fq-item').length >= 10 && document.querySelector('#campaign-activation .ca-btn')))), { timeout: 60000 }, s.published, Boolean(s.hero?.solutions), Boolean(s.hero?.gallery), Boolean(s.hero?.social), Boolean(s.hero?.ma), Boolean(s.hero?.app), Boolean(s.hero?.gbp), Boolean(s.hero?.cine), Boolean(s.hero?.tvc));
  await pg.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 1500));
  const snap = await pg.evaluate(() => {
    const root = document.getElementById('root').cloneNode(true);
    root.querySelectorAll('canvas,.rx-tags,.svs-glow,.svs-ring,.smh-world,.mh-scene,.ap-scene,.gb-scene,.gb-closing svg,.cv-scene,.tv-scene').forEach((n) => n.remove());   // decorative, drawn by the client
    root.querySelectorAll('.sv-visual--scene > *').forEach((n) => n.remove());                  // the hero scene is a CSS-3D stage that only makes sense animated; the figure keeps its role and alt text
    root.querySelectorAll('[style]').forEach((n) => { n.removeAttribute('style'); });          // transient inline state from animations (positions, opacity)
    return { css: [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')), root: root.innerHTML, ld: document.head.querySelector('script[data-page-ld]')?.textContent };
  });
  await pg.close();
  const file = join(DIST, 'services', `${s.slug}.html`); await mkdir(join(DIST, 'services'), { recursive: true });
  await writeFile(file, page(template, { title: s.seoTitle, description: s.metaDescription, path: s.canonicalPath, noindex: !s.published, ld: snap.ld ? JSON.parse(snap.ld) : null, root: snap.root, css: snap.css.map((h) => new URL(h, origin).pathname) }));
  out.push(`${s.canonicalPath} -> services/${s.slug}.html (${snap.root.length} chars)`);
}
// /about (draft): prerendered with its real copy for no-JS readers and crawlers, but noindex and not in the sitemap until the page is approved
{
  const pg = await browser.newPage(); await pg.setViewport({ width: 1440, height: 900 });
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.goto(origin + '/about', { waitUntil: 'load' });
  await pg.waitForFunction(() => document.querySelector('#ab-h1') && document.querySelectorAll('.vr').length === 2 && document.querySelectorAll('.ab-card').length === 3, { timeout: 60000 });
  await pg.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 1000));
  const snap = await pg.evaluate(() => {
    const root = document.getElementById('root').cloneNode(true);
    root.querySelectorAll('canvas,.svs-glow,.svs-ring').forEach((n) => n.remove());
    root.querySelectorAll('[style]').forEach((n) => { n.removeAttribute('style'); });
    return { css: [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')), root: root.innerHTML };
  });
  await pg.close();
  await writeFile(join(DIST, 'about.html'), page(template, { title: 'About Hello Pixel Media | Creative Digital Agency', description: 'Meet the people behind Hello Pixel Media, a creative digital agency combining design, technology, strategy and digital craftsmanship.', path: '/about', noindex: true, ld: null, root: snap.root, css: snap.css.map((h) => new URL(h, origin).pathname) }));
  out.push(`/about -> about.html (${snap.root.length} chars)`);
}
// /blog and /blog/<slug> (Blogs): prerendered with the full article text for no-JS readers and crawlers. Drafts are noindex and out of the sitemap; a published article is indexable.
const blogPages = [{ path: BLOG.path, file: 'blog.html', title: BLOG.seoTitle, description: BLOG.metaDescription, noindex: !articles.some(isPublished), gate: '.bl-sec' },
  ...articles.map((a) => ({ path: articlePath(a), file: `blog/${a.slug}.html`, title: a.seoTitle, description: a.metaDescription, noindex: !isPublished(a), og: 'article', gate: '.bl-prose h2' }))];
for (const b of blogPages) {
  const pg = await browser.newPage(); await pg.setViewport({ width: 1440, height: 900 });
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.goto(origin + b.path, { waitUntil: 'load' });
  await pg.waitForSelector(b.gate, { timeout: 60000 });
  await pg.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 800));
  const snap = await pg.evaluate(() => {
    const root = document.getElementById('root').cloneNode(true);
    root.querySelectorAll('canvas,.bl-progress').forEach((n) => n.remove());
    root.querySelectorAll('[style]').forEach((n) => { n.removeAttribute('style'); });
    return { css: [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')), root: root.innerHTML, ld: document.head.querySelector('script[data-page-ld]')?.textContent };
  });
  await pg.close();
  await mkdir(join(DIST, 'blog'), { recursive: true });
  await writeFile(join(DIST, b.file), page(template, { title: b.title, description: b.description, path: b.path, noindex: b.noindex, ld: snap.ld ? JSON.parse(snap.ld) : null, root: snap.root, css: snap.css.map((h) => new URL(h, origin).pathname), ogType: b.og }));
  out.push(`${b.path} -> ${b.file} (${snap.root.length} chars)`);
}
// /services (overview) and / (homepage): title, description and JSON-LD are read from the page itself, so the metadata has a single source (the route's usePage call).
const shellPages = [
  { path: '/services', file: 'services.html', noindex: true, keepCanonical: true, gate: () => document.querySelectorAll('.sv-list li').length >= 9, drop: 'canvas,.svs-glow,.svs-ring' },
  { path: '/', file: 'index.html', hide: true, gate: () => document.querySelector('h1') && document.querySelector('#contact') && document.querySelectorAll('.pixel-card,.pc-card,section').length >= 6, drop: 'canvas' },   // last: the other pages above were built from the shell
];
for (const b of shellPages) {
  const pg = await browser.newPage(); await pg.setViewport({ width: 1440, height: 900 });
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.goto(origin + b.path, { waitUntil: 'load' });
  await pg.waitForFunction(b.gate, { timeout: 60000 });
  await pg.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 2000));
  const snap = await pg.evaluate((drop) => {
    const root = document.getElementById('root').cloneNode(true);
    root.querySelectorAll(drop).forEach((n) => n.remove());
    // the masked headline is a JS-built texture reveal: without its SVG clips it paints as a bare tile. Snapshot it unmeasured, so its own CSS fail-safe shows the plain text.
    root.querySelectorAll('.masked-heading').forEach((h) => { h.removeAttribute('data-ready'); h.classList.remove('is-live'); h.querySelectorAll('.masked-heading__reveal,.masked-heading__defs').forEach((n) => n.remove()); });
    root.querySelectorAll('[style]').forEach((n) => { n.removeAttribute('style'); });
    const m = (sel, a) => document.head.querySelector(sel)?.getAttribute(a) ?? null;
    return { css: [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')), root: root.innerHTML, title: document.title, description: m('meta[name=description]', 'content'), ld: document.head.querySelector('script[data-page-ld]')?.textContent };
  }, b.drop);
  await pg.close();
  await writeFile(join(DIST, b.file), page(template, { title: snap.title, description: snap.description, path: b.path, noindex: Boolean(b.noindex), keepCanonical: Boolean(b.keepCanonical), ld: snap.ld ? JSON.parse(snap.ld) : null, root: snap.root, css: snap.css.map((h) => new URL(h, origin).pathname), hideUntilBoot: Boolean(b.hide) }));
  out.push(`${b.path} -> ${b.file} (${snap.root.length} chars)`);
}
await browser.close(); server.close();

await writeFile(join(DIST, '404.html'), page(template, { title: 'Page not found | Hello Pixel Media', description: 'This page does not exist.', path: '/404', noindex: true }));
const urls = ['/', ...published.map((s) => s.canonicalPath), ...(articles.some(isPublished) ? [BLOG.path] : []), ...articles.filter(isPublished).map(articlePath)]; // lastmod omitted on purpose: no invented dates
await writeFile(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.url}${u === '/' ? '/' : u}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile(join(DIST, 'robots.txt'), STAGING ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
const open = services.filter((s) => !s.published && !s.prerender).map((s) => s.slug).join('|');
// Content-Security-Policy-Report-Only, generated from the FINAL pages: every inline <script> (JSON-LD is data, not executed) and <style> block is hashed here, so the policy cannot go stale.
// Not enforced: report-only until verified on the real host. style-src-attr 'unsafe-inline' is needed for the style="" attributes in the prerendered markup and React inline styles; it does not allow script.
const htmlFiles = (await readdir(DIST, { recursive: true })).filter((f) => f.endsWith('.html'));
const sha = (s) => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;
const inlineScripts = new Set(), inlineStyles = new Set();
for (const f of htmlFiles) {
  const h = await readFile(join(DIST, f), 'utf8');
  for (const m of h.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) if (!/application\/ld\+json/.test(m[1])) inlineScripts.add(sha(m[2]));
  for (const m of h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) inlineStyles.add(sha(m[1]));
}
const CSP = ["default-src 'none'", `script-src 'self' ${[...inlineScripts].join(' ')}`, `style-src 'self' ${[...inlineStyles].join(' ')}`, "style-src-attr 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'", "media-src 'self'", "connect-src 'self'", "manifest-src 'self'", "worker-src 'none'", "frame-src 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"].join('; ');
await writeFile(join(DIST, '.htaccess'), `# Generated by scripts/prerender.mjs from the route registry. Review on Hostinger before use; do not overwrite an existing WordPress .htaccess.
# Security headers: tested on a local Apache 2.4 only; NOT yet verified on the production host (LiteSpeed or otherwise).
Options -MultiViews -Indexes
DirectorySlash Off
ErrorDocument 404 /404.html
${STAGING ? 'Header set X-Robots-Tag "noindex, nofollow"\n' : ''}<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
# HTTPS
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
# real files (assets, prerendered pages, sitemap, robots) are served as they are
RewriteCond %{REQUEST_FILENAME} -f
RewriteRule ^ - [L]
# prerendered pages
${published.map((s) => `RewriteRule ^services/${s.slug}/?$ /services/${s.slug}.html [L]`).join('\n')}
${drafts.map((s) => `RewriteRule ^services/${s.slug}/?$ /services/${s.slug}.html [L,E=HPM_NOINDEX:1]`).join('\n')}
# About Us (draft: prerendered, noindex)
RewriteRule ^about/?$ /about.html [L,E=HPM_NOINDEX:1]
# Blogs (blog): drafts are prerendered and noindex; a published article drops the flag
${articles.some(isPublished) ? 'RewriteRule ^blog/?$ /blog.html [L]' : 'RewriteRule ^blog/?$ /blog.html [L,E=HPM_NOINDEX:1]'}
${articles.map((a) => `RewriteRule ^blog/${a.slug}/?$ /blog/${a.slug}.html [L${isPublished(a) ? '' : ',E=HPM_NOINDEX:1'}]`).join('\n')}
${open ? `# unfinished service pages: the SPA shell, kept out of the index\nRewriteRule ^services/(${open})/?$ /index.html [L,E=HPM_NOINDEX:1]\n` : ''}# Services overview (prerendered, noindex while it is a Phase 1 page)
RewriteRule ^services/?$ /services.html [L,E=HPM_NOINDEX:1]
# anything else: a genuine 404 (served from /404.html)
</IfModule>
<IfModule mod_headers.c>
# "always" so error responses (the 404 page) carry them too; "set" replaces, so no header is duplicated
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "DENY"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=()"
# CSP is report-only (not enforced), on HTML documents only. frame-ancestors is ignored in report-only mode; X-Frame-Options covers framing.
<FilesMatch "\\.html$">
Header always set Content-Security-Policy-Report-Only "${CSP}"
</FilesMatch>
# a rewrite inside .htaccess is an internal redirect, so Apache exposes the variable as REDIRECT_HPM_NOINDEX (verified on Apache 2.4); the plain name is kept for hosts that do not prefix it
Header set X-Robots-Tag "noindex" env=REDIRECT_HPM_NOINDEX
Header set X-Robots-Tag "noindex" env=HPM_NOINDEX
</IfModule>
`);
console.log(out.join('\n'));
