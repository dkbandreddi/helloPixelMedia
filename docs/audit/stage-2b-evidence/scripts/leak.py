"""Leak slope: N SPA round-trips (home<->about) and M modal cycles. GC forced before each reading.
usage: leak.py BASE OUT.json"""
import sys, json
from collections import Counter
from playwright.sync_api import sync_playwright
BASE, OUT = sys.argv[1], sys.argv[2]
JS = open(__file__.replace('leak.py', 'instrument.js')).read()
res = {'roundtrips': [], 'modal': []}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'])
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page(); pg.add_init_script(JS)
    cdp = ctx.new_cdp_session(pg); cdp.send('Performance.enable')
    def read(tag):
        cdp.send('HeapProfiler.collectGarbage'); cdp.send('HeapProfiler.collectGarbage')
        m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
        s = pg.evaluate('window.__d.snap()')
        ev = cdp.send('Runtime.evaluate', {'expression': 'window'})['result']['objectId']; ed = cdp.send('Runtime.evaluate', {'expression': 'document'})['result']['objectId']
        cw = Counter(l['type'] for l in cdp.send('DOMDebugger.getEventListeners', {'objectId': ev})['listeners']); cd = Counter(l['type'] for l in cdp.send('DOMDebugger.getEventListeners', {'objectId': ed})['listeners'])
        gl = [c for c in s['ctx'] if c['type'].startswith('webgl')]
        r = {'tag': tag, 'heap_mb': round(m['JSHeapUsedSize'] / 1048576, 2), 'nodes': int(m['Nodes']), 'js_listeners': int(m['JSEventListeners']), 'win_resize': cw['resize'], 'win_blur': cw['blur'], 'win_pointermove': cw['pointermove'], 'doc_visibility': cd['visibilitychange'],
             'io_live': s['io'], 'ro_live': s['ro'], 'gl_total_created': len(gl), 'gl_connected': sum(1 for c in gl if c['conn'] and not c['lost']), 'gl_orphaned_not_lost': sum(1 for c in gl if not c['conn'] and not c['lost']), 'shader_links': s['links']}
        print(json.dumps(r), flush=True); return r
    pg.goto(BASE + '/'); pg.wait_for_timeout(10000); res['roundtrips'].append(read('start'))
    for i in range(1, 11):
        pg.evaluate("document.querySelector('a[href=\"/about\"]')?.click()"); pg.wait_for_timeout(2500)
        pg.evaluate("document.querySelector('a[href=\"/\"]')?.click()"); pg.wait_for_timeout(4000)
        if i in (1, 2, 5, 10): res['roundtrips'].append(read(f'roundtrip_{i}'))
    pg.evaluate("document.querySelector('#services')?.scrollIntoView()"); pg.wait_for_timeout(1500); res['modal'].append(read('modal_start'))
    btn = pg.locator('button[aria-label^="Open large preview"]').first
    for i in range(1, 16):
        btn.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(1700); pg.keyboard.press('Escape'); pg.wait_for_timeout(1400)
        if i in (1, 5, 10, 15): res['modal'].append(read(f'modal_cycle_{i}'))
    b.close()
json.dump(res, open(OUT, 'w'), indent=1)
