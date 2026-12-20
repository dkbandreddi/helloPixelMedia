# What does the prerendered homepage look like before the app boots, and how much does it shift when React takes over?
# Delays the main bundle by 2.5 s to capture the pre-JS state; CLS from a PerformanceObserver; first visit (preloader) vs returning visitor (hpm-seen, preloader skipped).
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; SHOTS = sys.argv[2]; HDR = {'X-Forwarded-Proto': 'https'}
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for label, seen in [('first-visit', False), ('returning', True)]:
        for vw, vh in [(1440, 900), (390, 844)]:
            ctx = br.new_context(viewport={'width': vw, 'height': vh}, extra_http_headers=HDR); pg = ctx.new_page()
            if seen: pg.add_init_script("try{sessionStorage.setItem('hpm-seen','1')}catch(e){}")
            pg.add_init_script("window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})")
            def delay(route):
                import time; time.sleep(2.5); route.continue_()
            pg.route('**/assets/index-*.js', delay)
            pg.goto(BASE + '/', wait_until='commit'); pg.wait_for_timeout(1800)
            pre = pg.evaluate("()=>({root:document.getElementById('root').children.length, h1:document.querySelector('h1')?.textContent, preloader:!!document.getElementById('preloader'), cls:window.__cls})")
            pg.screenshot(path=f'{SHOTS}/home-prejs-{label}-{vw}.png')
            pg.wait_for_timeout(9000)
            post = pg.evaluate("()=>({h1:document.querySelector('h1')?.textContent, cls:window.__cls, preloader:!!document.getElementById('preloader'), canvases:document.querySelectorAll('canvas').length})")
            pg.screenshot(path=f'{SHOTS}/home-booted-{label}-{vw}.png')
            res[f'{label} {vw}'] = dict(before_boot=pre, after_boot=post); ctx.close()
    br.close()
print(json.dumps(res, indent=1))
