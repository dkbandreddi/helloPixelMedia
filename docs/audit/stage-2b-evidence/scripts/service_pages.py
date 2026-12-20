"""Service-page runtime probe (system Chrome, real GPU). For each page: top, mid, bottom states; then SPA-navigate to /about to check cleanup.
Reports rAF owners/s, live WebGL contexts, <video> elements (playing / paused / offscreen-playing), canvases, long-animation-frames."""
import sys, json
from playwright.sync_api import sync_playwright
BASE, OUT = sys.argv[1], sys.argv[2]; RM = '--reduced' in sys.argv; HW = '--hw' in sys.argv
JS = open(__file__.replace('service_pages.py', 'instrument.js')).read()
PAGES = sys.argv[sys.argv.index('--pages') + 1].split(',')
VID = """() => [...document.querySelectorAll('video')].map(v => { const r = v.getBoundingClientRect(); const on = r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; return { src: (v.currentSrc || v.src || '').split('/').pop().slice(0, 28), playing: !v.paused && !v.ended && v.readyState > 2, onscreen: on, autoplay: v.autoplay, loop: v.loop, preload: v.preload, w: Math.round(r.width) }; })"""
def rate(pg, s=3.0):
    a = pg.evaluate('window.__d.snap()'); pg.wait_for_timeout(int(s * 1000)); b = pg.evaluate('window.__d.snap()')
    own = {k.split(' ')[0] + ' ' + k.split(':')[-1] if ' ' in k else k[-34:]: [round((v - a['raf'].get(k, 0)) / s, 1), round((b['rafTime'][k] - a['rafTime'].get(k, 0)) / s, 2)] for k, v in b['raf'].items() if v - a['raf'].get(k, 0) > 0}
    gl = [c for c in b['ctx'] if c['type'].startswith('webgl') and c['conn'] and not c['lost']]
    return {'owners': own, 'raf_total': round(sum(v[0] for v in own.values()), 1), 'gl_live': len(gl), 'gl_sizes': [f"{c['w']}x{c['h']}" for c in gl], 'orphans': sum(1 for c in b['ctx'] if c['type'].startswith('webgl') and not c['conn'] and not c['lost']), 'loaf': b['loafN'] - a['loafN']}
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(**(dict(channel='chrome') if HW else dict(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])))
    for slug in PAGES:
        ctx = b.new_context(viewport={'width': 1440, 'height': 900}, **({'reduced_motion': 'reduce'} if RM else {})); pg = ctx.new_page(); pg.add_init_script(JS)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:90]))
        pg.goto(f'{BASE}/services/{slug}'); pg.wait_for_timeout(10000); r = {}
        H = pg.evaluate('document.documentElement.scrollHeight'); r['page_height'] = H
        for lab, y in (('top', 0), ('mid', H // 2), ('bottom', H)):
            pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(1800); r[lab] = rate(pg); r[lab]['videos'] = pg.evaluate(VID)
        pg.evaluate("document.querySelector('a[href=\"/about\"]')?.click()"); pg.wait_for_timeout(3500)
        r['after_nav_to_about'] = rate(pg); r['after_nav_to_about']['videos'] = pg.evaluate(VID)
        r['errors'] = errs[:2]; res[slug] = r
        print(slug, 'H', H, '| top', r['top']['raf_total'], 'gl', r['top']['gl_live'], 'vid', [(v['playing'], v['onscreen']) for v in r['top']['videos']][:6], '| mid', r['mid']['raf_total'], 'gl', r['mid']['gl_live'], '| bottom', r['bottom']['raf_total'], 'gl', r['bottom']['gl_live'], '| after-nav gl', r['after_nav_to_about']['gl_live'], 'orph', r['after_nav_to_about']['orphans'], 'vids', len(r['after_nav_to_about']['videos']), flush=True)
        ctx.close()
    b.close()
json.dump(res, open(OUT, 'w'), indent=1)
