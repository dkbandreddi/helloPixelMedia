"""Simulated hidden tab: override document.hidden and dispatch visibilitychange (tests the app's own handlers; real browsers additionally stop rAF in background tabs)."""
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; JS = open(__file__.replace('hidden_sim.py', 'instrument.js')).read()
def rate(pg, s=3.0):
    a = pg.evaluate('window.__d.snap()'); pg.wait_for_timeout(int(s * 1000)); b = pg.evaluate('window.__d.snap()')
    return {k.split(' ')[0] + ' ' + k.split(':')[-1] if ' ' in k else k[-28:]: round((v - a['raf'].get(k, 0)) / s, 1) for k, v in b['raf'].items() if v - a['raf'].get(k, 0) > 0}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_context(viewport={'width': 1440, 'height': 900}).new_page(); pg.add_init_script(JS)
    pg.goto(BASE + '/'); pg.wait_for_timeout(10000)
    for label, scroll in (('hero', 0), ('process', None), ('contact', 'end')):
        if scroll is None: pg.evaluate("document.querySelector('#process').scrollIntoView(); scrollBy(0,500)")
        elif scroll == 'end': pg.evaluate('scrollTo(0, document.body.scrollHeight)')
        else: pg.evaluate('scrollTo(0,0)')
        pg.wait_for_timeout(1500); vis = rate(pg)
        pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(800); hid = rate(pg)
        pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false}); document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(800); back = rate(pg)
        print(label, '\n  visible:', vis, '\n  hidden :', hid, '\n  resumed:', back, flush=True)
    b.close()
