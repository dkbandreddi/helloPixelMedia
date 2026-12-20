"""When does the LaserFlow context get created, how long does its shader link take, and is it idle after prewarm?"""
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]
JS = open(__file__.replace('laser_prewarm.py', 'instrument.js')).read()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_context(viewport={'width': 1440, 'height': 900}).new_page(); pg.add_init_script(JS)
    reqs = []; pg.on('response', lambda r: reqs.append((r.url.split('/')[-1], r.headers.get('content-length'))) if 'LaserFlow' in r.url or 'PixelCard' in r.url else None)
    pg.goto(BASE + '/'); pg.wait_for_timeout(10000)
    lz = lambda: [c for c in pg.evaluate('window.__d.snap()')['ctx'] if 'LaserFlow' in c['o'] or 'laser' in c['o'].lower()]
    s0 = pg.evaluate('window.__d.snap()'); print('at hero: laser contexts', [(c['w'], c['h']) for c in lz()], 'links', s0['links'], 'ms', s0['linkMs'], 'laser chunk requests', reqs)
    ys = pg.evaluate("Math.round(document.querySelector('#services').getBoundingClientRect().top + scrollY)")
    pg.evaluate(f'window.scrollTo(0,{ys-1200})'); pg.wait_for_timeout(4000)
    s1 = pg.evaluate('window.__d.snap()'); print('after scrolling to within 1200px above services: laser contexts', [(c['w'], c['h']) for c in lz()], 'links', s1['links'], 'link ms', s1['linkMs'], 'chunks', reqs)
    a = pg.evaluate('window.__d.snap()'); pg.wait_for_timeout(3000); c = pg.evaluate('window.__d.snap()')
    print('laser raf/s while armed+closed:', {k[-40:]: round((v - a['raf'].get(k, 0)) / 3, 1) for k, v in c['raf'].items() if 'Laser' in k})
    b.close()
