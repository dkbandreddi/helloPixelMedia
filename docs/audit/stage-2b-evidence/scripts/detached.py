"""Which DOM is retained after N SPA round-trips? Lists detached elements by tag.class using Runtime.queryObjects.
usage: detached.py BASE N MODE(home_about|none)"""
import sys, json
from collections import Counter
from playwright.sync_api import sync_playwright
BASE, N = sys.argv[1], int(sys.argv[2])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
    def detached():
        cdp.send('HeapProfiler.collectGarbage'); cdp.send('HeapProfiler.collectGarbage')
        proto = cdp.send('Runtime.evaluate', {'expression': 'Element.prototype'})['result']['objectId']
        objs = cdp.send('Runtime.queryObjects', {'prototypeObjectId': proto})['objects']['objectId']
        r = cdp.send('Runtime.callFunctionOn', {'objectId': objs, 'functionDeclaration': """function(){ const c = {}; let n = 0, tot = this.length; for (const e of this) { let ic; try { ic = e.isConnected; } catch (x) { continue; } if (!ic) { n++; const k = e.tagName + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''); c[k] = (c[k] || 0) + 1; } } return JSON.stringify({ total: tot, detached: n, top: Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 12) }); }""", 'returnByValue': True})
        if 'value' not in r['result']: print(r); raise SystemExit
        return json.loads(r['result']['value'])
    pg.goto(BASE + '/'); pg.wait_for_timeout(10000); print('start', detached())
    for i in range(N):
        pg.evaluate("document.querySelector('a[href=\"/about\"]')?.click()"); pg.wait_for_timeout(2500)
        pg.evaluate("document.querySelector('a[href=\"/\"]')?.click()"); pg.wait_for_timeout(4000)
    print('after', N, detached())
    b.close()
