"""Cost of an empty rAF callback through the same wrapper (upper bound for the fallback's skipped frames), and the fallback draw cost measured directly."""
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; JS = open(__file__.replace('noop_raf.py', 'instrument.js')).read()
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--enable-precise-memory-info']); pg = b.new_page(viewport={'width': 1440, 'height': 900}); pg.add_init_script(JS)
    pg.goto(BASE + '/robots.txt'); pg.evaluate("window.__n = 0; (function t(){ window.__n++; requestAnimationFrame(t); })()"); pg.wait_for_timeout(500)
    a = pg.evaluate('window.__d.snap()'); pg.wait_for_timeout(5000); c = pg.evaluate('window.__d.snap()')
    k = [x for x in c['raf'] if 'eval' in x or 'anonymous' in x or 't ' in x or x == 'unknown'] 
    print({x[-30:]: (round((c['raf'][x] - a['raf'].get(x, 0)) / 5, 1), round((c['rafTime'][x] - a['rafTime'].get(x, 0)) / 5, 3)) for x in c['raf']})
    b.close()
