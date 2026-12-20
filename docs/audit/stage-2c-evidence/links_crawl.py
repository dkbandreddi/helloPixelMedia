# Crawls rendered pages (JS on, reduced motion), collects every <a href>, <img>, JSON-LD and heading, then checks internal targets over HTTP.
import sys, json, re, http.client, urllib.parse
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; OUT = sys.argv[2]; HDR = {'X-Forwarded-Proto': 'https'}; u = urllib.parse.urlparse(BASE)
slugs = ['seo','social-media-marketing','web-development','google-ads','meta-ads','google-business-profile-management','mobile-app-development','video-production','tv-commercials-digital-ads']
art = ['osj-aesthetic-solutions-social-media-marketing','steel-group-corporate-video-storytelling','future-kart-solutions-ecommerce-brand-storytelling','why-social-media-marketing-is-important-2027']
routes = ['/','/about','/services','/blog'] + [f'/services/{s}' for s in slugs] + [f'/blog/{a}' for a in art]
def status(path):
    c = http.client.HTTPConnection(u.hostname, u.port, timeout=15); c.request('GET', path, headers=HDR); r = c.getresponse(); r.read(); s = r.status; c.close(); return s
JS = """() => ({
 links:[...document.querySelectorAll('a[href]')].map(a=>({href:a.getAttribute('href'),text:(a.innerText||a.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,50),label:a.getAttribute('aria-label'),inNav:!!a.closest('nav'),inFooter:!!a.closest('footer')})),
 imgs:[...document.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),alt:i.getAttribute('alt'),w:i.getAttribute('width'),h:i.getAttribute('height'),lazy:i.loading})),
 videos:document.querySelectorAll('video').length, canvases:document.querySelectorAll('canvas').length, landmarks:{main:document.querySelectorAll('main').length,nav:document.querySelectorAll('nav').length,header:document.querySelectorAll('header').length,footer:document.querySelectorAll('footer').length},
 lang:document.documentElement.lang, h:[...document.querySelectorAll('h1,h2,h3,h4')].map(x=>+x.tagName[1])})"""
res = {}; reqfail = {}
with sync_playwright() as p:
    br = p.chromium.launch()
    for path in routes:
        ctx = br.new_context(viewport={'width':1440,'height':900}, extra_http_headers=HDR, reduced_motion='reduce'); pg = ctx.new_page(); fails = []
        pg.on('response', lambda r, f=fails: f.append((r.status, r.url.replace(BASE, ''))) if r.status >= 400 else None)
        pg.goto(BASE + path, wait_until='load'); pg.wait_for_timeout(2500)
        for y in range(0, 12000, 1500): pg.mouse.wheel(0, 1500); pg.wait_for_timeout(120)   # trigger lazy images
        res[path] = pg.evaluate(JS); reqfail[path] = fails; ctx.close()
    br.close()
internal = {}
for path, d in res.items():
    for l in d['links']:
        h = l['href']
        if h.startswith('http') and u.hostname not in h and 'hellopixelmedia.com' not in h: continue
        h2 = re.sub(r'^https?://[^/]+', '', h) if h.startswith('http') else h
        if h2.startswith(('mailto:', 'tel:', 'javascript:')) : continue
        internal.setdefault(h2.split('#')[0] or '(same page anchor)', set()).add(path)
checked = {k: (status(k) if k.startswith('/') else None) for k in internal}
summary = dict(
  inbound={k: len(v) for k, v in internal.items()}, status=checked,
  external=sorted({l['href'] for d in res.values() for l in d['links'] if l['href'].startswith('http') and 'hellopixelmedia.com' not in l['href']}),
  failed_requests=reqfail,
  imgs_missing_alt={k: [i['src'] for i in d['imgs'] if i['alt'] is None] for k, d in res.items()},
  imgs_empty_alt={k: len([i for i in d['imgs'] if i['alt'] == '']) for k, d in res.items()},
  imgs_total={k: len(d['imgs']) for k, d in res.items()},
  imgs_no_dims={k: len([i for i in d['imgs'] if not (i['w'] and i['h'])]) for k, d in res.items()},
  generic_link_text={k: [l['text'] for l in d['links'] if re.fullmatch(r'(?i)(click here|read more|learn more|more|here|view|view more)?', l['text'] or '') and not l['label']][:8] for k, d in res.items()},
  landmarks={k: d['landmarks'] for k, d in res.items()}, lang={k: d['lang'] for k, d in res.items()},
  heading_skips={k: [f'{a}->{b}' for a, b in zip(d['h'], d['h'][1:]) if b - a > 1][:6] for k, d in res.items()},
  media={k: dict(video=d['videos'], canvas=d['canvases']) for k, d in res.items()})
json.dump(dict(summary=summary, pages={k: {kk: vv for kk, vv in d.items() if kk != 'links'} | {'link_count': len(d['links'])} for k, d in res.items()}), open(OUT, 'w'), indent=1)
print(json.dumps({k: summary[k] for k in ['inbound', 'status', 'external', 'failed_requests', 'landmarks', 'heading_skips', 'imgs_missing_alt', 'imgs_total', 'imgs_no_dims', 'generic_link_text']}, indent=0)[:6000])
