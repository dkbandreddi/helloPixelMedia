# Animation-enabled homepage comparison: pre-Stage-2C build (scratch copy of commit 339163f, plain shell) vs the Stage 2C.2 build.
# First visit vs returning visitor, desktop vs mobile. Software GL (SwiftShader): timings are slow and only comparable between the two builds, not real-device numbers.
import sys, json, time, os
from playwright.sync_api import sync_playwright
OUT, SHOTS = sys.argv[1], sys.argv[2]; os.makedirs(SHOTS, exist_ok=True)
BUILDS = {'before': ('http://127.0.0.1:4191', {}), 'after': ('http://127.0.0.1:8089', {'X-Forwarded-Proto': 'https'})}
SAMPLE = """()=>{const h=document.querySelector('h1');const cs=h&&getComputedStyle(h);const v=document.querySelector('header video, nav video, .logo video');const pl=document.getElementById('preloader');
 return {pl: !!pl && getComputedStyle(pl).display!=='none', h1: h?h.textContent.trim().slice(0,40):null, h1Opacity: cs?+cs.opacity:null, canvases: document.querySelectorAll('canvas').length, logoT: v?+v.currentTime.toFixed(2):null,
  prerenderFlag: !!document.querySelector('#root[data-prerender]'), rootKids: document.getElementById('root').children.length, h1Count: document.querySelectorAll('h1').length, ld: document.querySelectorAll('script[type="application/ld+json"]').length}}"""
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for build, (base, hdr) in [(b, v) for b, v in BUILDS.items() if len(sys.argv) < 4 or b == sys.argv[3]]:
        for visitor in ('first', 'returning'):
            for vw, vh, tag in ((1440, 900, 'd'), (390, 844, 'm')):
                key = f'{build}-{visitor}-{tag}'; t0 = time.time(); errs = []; bad = []
                ctx = br.new_context(viewport={'width': vw, 'height': vh}, extra_http_headers=hdr, has_touch=(tag == 'm')); pg = ctx.new_page()
                if visitor == 'returning': pg.add_init_script("try{sessionStorage.setItem('hpm-seen','1')}catch(e){}")
                pg.on('pageerror', lambda e: errs.append(str(e)[:100])); pg.on('console', lambda m: errs.append(m.text[:100]) if m.type == 'error' else None)
                pg.on('response', lambda r: bad.append(f'{r.status} {r.url.split("//")[-1][:70]}') if r.status >= 400 else None)
                pg.goto(base + '/', wait_until='commit'); tl = {}
                for t in (0.4, 1.5, 4.0):
                    pg.wait_for_timeout(max(0, int((t - (time.time() - t0)) * 1000))); tl[f't{t}'] = pg.evaluate(SAMPLE); pg.screenshot(path=f'{SHOTS}/{key}-t{t}.png')
                gone = None
                while time.time() - t0 < 50:                       # preloader completion
                    if not pg.evaluate("()=>{const p=document.getElementById('preloader');return !!p&&getComputedStyle(p).display!=='none'}"): gone = round(time.time() - t0, 1); break
                    pg.wait_for_timeout(250)
                pg.wait_for_timeout(2500); tl['settled'] = pg.evaluate(SAMPLE); pg.screenshot(path=f'{SHOTS}/{key}-settled.png')
                pg.wait_for_timeout(1500); tl['logoT2'] = pg.evaluate(SAMPLE)['logoT']
                shots = []
                for y in (vh * 1, vh * 2.4, vh * 4):                # scroll-triggered sections
                    for i in range(8): pg.mouse.wheel(0, (y - pg.evaluate('scrollY')) / 8); pg.wait_for_timeout(90)
                    pg.wait_for_timeout(1400); pg.screenshot(path=f'{SHOTS}/{key}-scroll{int(y)}.png'); shots.append(int(y))
                pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(600)
                nav = {}
                try:
                    pg.locator('a[href="/about"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(3500); nav['about'] = dict(url=pg.url.replace(base, ''), **pg.evaluate(SAMPLE))
                    pg.locator('a[href="/"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(7000); nav['back'] = dict(url=pg.url.replace(base, ''), **pg.evaluate(SAMPLE)); pg.screenshot(path=f'{SHOTS}/{key}-back.png')
                except Exception as e: nav['error'] = str(e)[:100]
                res[key] = dict(timeline=tl, preloader_gone_s=gone, nav=nav, errors=errs[:4], failed=bad[:4], elapsed=round(time.time() - t0)); ctx.close()
                json.dump(res, open(OUT, 'w'), indent=1); print(key, 'preloader gone', gone, 'errs', len(errs), 'failed', len(bad), flush=True)
    br.close()
