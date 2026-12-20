# Anchors with no accessible name (no text, aria-label, title or img alt) and non-descriptive link text, on the rendered pages.
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; HDR = {'X-Forwarded-Proto': 'https'}
JS = """() => { const bad=[], vague=[]; for (const a of document.querySelectorAll('a[href]')) {
  const t=(a.textContent||'').trim(), n=t||a.getAttribute('aria-label')||a.getAttribute('title')||[...a.querySelectorAll('img')].map(i=>i.alt).join('').trim()||a.querySelector('svg title')?.textContent;
  if(!n) bad.push(a.getAttribute('href')); else if(/^(click here|read more|learn more|more|here|view more|view|explore|know more)$/i.test(n.trim())) vague.push(n.trim()+' -> '+a.getAttribute('href')); }
  return {bad, vague}; }"""
out = {}
with sync_playwright() as p:
    br = p.chromium.launch()
    for path in ['/', '/about', '/services', '/blog', '/services/seo', '/services/google-ads', '/blog/why-social-media-marketing-is-important-2027']:
        ctx = br.new_context(viewport={'width': 1440, 'height': 900}, extra_http_headers=HDR, reduced_motion='reduce'); pg = ctx.new_page(); pg.goto(BASE + path, wait_until='load'); pg.wait_for_timeout(2000)
        out[path] = pg.evaluate(JS); ctx.close()
    br.close()
json.dump(out, open(sys.argv[2], 'w'), indent=1)
for k, v in out.items(): print(k, 'no-name:', v['bad'][:6], '| vague:', v['vague'][:6])
