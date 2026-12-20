# Targeted Firefox smoke test (motion enabled, not the full matrix): errors, failed requests, overflow, H1, prerender flag, WebGL availability, preloader completion.
import sys, json, time
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; OUT = sys.argv[2]; HDR = {'X-Forwarded-Proto': 'https'}; rows = []
with sync_playwright() as p:
    br = p.firefox.launch()
    for path, w in [('/', 1440), ('/', 390), ('/services', 1440), ('/services/seo', 1440), ('/services/seo', 390), ('/blog', 390), ('/nope', 1440)]:
        ctx = br.new_context(viewport={'width': w, 'height': 900 if w > 500 else 844}, extra_http_headers=HDR); pg = ctx.new_page(); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:110])); pg.on('console', lambda m: errs.append(m.text[:110]) if m.type == 'error' and '404' not in m.text else None)
        pg.on('response', lambda r: bad.append(f'{r.status} {r.url.split("//")[-1][:60]}') if r.status >= 400 and path != '/nope' else None)
        t0 = time.time(); pg.goto(BASE + path, wait_until='load'); gone = None
        while time.time() - t0 < 30:
            if pg.evaluate("()=>{const p=document.getElementById('preloader');return !p||getComputedStyle(p).display==='none'}"): gone = round(time.time() - t0, 1); break
            pg.wait_for_timeout(300)
        pg.wait_for_timeout(2500)
        r = pg.evaluate("()=>({overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,h1:document.querySelectorAll('h1').length,flag:!!document.querySelector('#root[data-prerender]'),canvases:document.querySelectorAll('canvas').length,webgl2:!!document.createElement('canvas').getContext('webgl2'),ld:document.querySelectorAll('script[type=\"application/ld+json\"]').length,robots:document.querySelector('meta[name=robots]')?.content||null})")
        pg.screenshot(path=f'{sys.argv[3]}/ff-{path.strip("/").replace("/", "-") or "home"}-{w}.png')
        rows.append(dict(path=path, width=w, preloader_gone_s=gone, errors=errs[:3], failed=bad[:3], **r)); ctx.close()
    br.close()
json.dump(rows, open(OUT, 'w'), indent=1)
for r in rows: print(r)
