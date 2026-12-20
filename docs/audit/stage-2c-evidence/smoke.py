# Production-build smoke test: every route, several widths: console/page errors, failed requests, horizontal overflow, H1, prerender flag cleared, plus no-WebGPU and WebKit passes.
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; OUT = sys.argv[2]; HDR = {'X-Forwarded-Proto': 'https'}
slugs = ['seo','social-media-marketing','web-development','google-ads','meta-ads','google-business-profile-management','mobile-app-development','video-production','tv-commercials-digital-ads']
art = ['osj-aesthetic-solutions-social-media-marketing','steel-group-corporate-video-storytelling','future-kart-solutions-ecommerce-brand-storytelling','why-social-media-marketing-is-important-2027']
key = ['/', '/services', '/services/seo', '/services/social-media-marketing', '/blog', '/about']
rest = [f'/services/{s}' for s in slugs if f'/services/{s}' not in key] + [f'/blog/{a}' for a in art]
plan = [(r, w) for r in key for w in (320, 390, 768, 1024, 1440, 1920)] + [(r, w) for r in rest for w in (390, 1440)] + [('/nope', 390), ('/nope', 1440)]
JS = "()=>({overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth, h1:document.querySelectorAll('h1').length, prerenderFlag:!!document.querySelector('#root[data-prerender]'), words:document.getElementById('root').innerText.split(/\\s+/).filter(Boolean).length, vids:[...document.querySelectorAll('video')].map(v=>v.currentSrc.split('/').pop())})"
def run(pw, engine, args, plan, kw=None, init=None, tag=''):
    br = getattr(pw, engine).launch(args=args) if args else getattr(pw, engine).launch(); rows = []
    for path, w in plan:
        ctx = br.new_context(viewport={'width': w, 'height': 900 if w > 500 else 844}, extra_http_headers=HDR, reduced_motion='reduce', **(kw or {})); pg = ctx.new_page(); errs = []; bad = []
        if init: pg.add_init_script(init)
        pg.on('pageerror', lambda e: errs.append(str(e)[:120])); pg.on('console', lambda m: errs.append(m.text[:120]) if m.type == 'error' and '404' not in m.text else None)
        pg.on('response', lambda r: bad.append(f'{r.status} {r.url.split("//")[-1].split("/", 1)[-1][:60]}') if r.status >= 400 and path != '/nope' else None)
        try: pg.goto(BASE + path, wait_until='load', timeout=40000); pg.wait_for_timeout(2500); r = pg.evaluate(JS)
        except Exception as e: r = dict(error=str(e)[:100])
        rows.append(dict(tag=tag, path=path, width=w, errors=errs[:3], failed=bad[:3], **r)); ctx.close()
    br.close(); return rows
res = []
with sync_playwright() as p:
    res += run(p, 'chromium', ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], plan, tag='chromium')
    res += run(p, 'chromium', ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], [('/', 1440), ('/', 390), ('/services/seo', 1440), ('/services', 390)], init='try{Object.defineProperty(navigator,"gpu",{value:undefined})}catch(e){}', tag='no-webgpu')
    res += run(p, 'webkit', None, [('/', 1440), ('/', 390), ('/services', 1440), ('/services/seo', 390), ('/blog', 390), ('/about', 1440)], tag='webkit')
json.dump(res, open(OUT, 'w'), indent=1)
bad = [r for r in res if r.get('errors') or r.get('failed') or r.get('error') or (r.get('overflow') or 0) > 1 or (r['path'] != '/nope' and r.get('h1') != 1) or r.get('prerenderFlag')]
print('loads', len(res), '| with a problem', len(bad))
for r in bad: print(r)
