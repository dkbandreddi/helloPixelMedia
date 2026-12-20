"""Bounded memory test. usage: mem_plateau.py BASE OUT.json MODE(nav|idle|about_only) [--hw]
nav: 24 home<->about SPA round-trips; idle: same wall time on home, no navigation; about_only: 24 reloads-free about<->blog round-trips (no WebGL).
Heap and Nodes read after two forced GCs every 2 cycles."""
import sys, json
from playwright.sync_api import sync_playwright
BASE, OUT, MODE = sys.argv[1], sys.argv[2], sys.argv[3]; HW = '--hw' in sys.argv
pts = []
with sync_playwright() as p:
    b = p.chromium.launch(**(dict(channel='chrome') if HW else dict(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])))
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg); cdp.send('Performance.enable')
    def read(i):
        for _ in range(3): cdp.send('HeapProfiler.collectGarbage')
        m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
        r = {'cycle': i, 'heap_mb': round(m['JSHeapUsedSize'] / 1048576, 2), 'nodes': int(m['Nodes']), 'listeners': int(m['JSEventListeners'])}; pts.append(r); print(r, flush=True)
    go = lambda sel: pg.evaluate(f"document.querySelector('a[href=\"{sel}\"]')?.click()")
    pg.goto(BASE + ('/about' if MODE == 'about_only' else '/')); pg.wait_for_timeout(9000); read(0)
    for i in range(1, 25):
        if MODE == 'nav': go('/about'); pg.wait_for_timeout(2200); go('/'); pg.wait_for_timeout(3500)
        elif MODE == 'about_only': go('/blog'); pg.wait_for_timeout(2200); go('/about'); pg.wait_for_timeout(3500)
        else: pg.wait_for_timeout(5700)
        if i % 2 == 0: read(i)
    b.close()
json.dump(pts, open(OUT, 'w'), indent=1)
