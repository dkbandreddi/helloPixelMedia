"""Stage 3A.3 targeted verification against `npm run preview` (http://127.0.0.1:4173). Usage: verify.py <outdir> <axe.min.js>"""
import sys, json
from playwright.sync_api import sync_playwright
OUT, AXE = sys.argv[1], open(sys.argv[2]).read(); BASE = 'http://127.0.0.1:4173/'
SEC = {'hero': '#hero', 'about': '#about', 'services': '#services', 'clients': '#clients', 'blogs': '#blogs', 'footer': 'footer', 'contact': '#contact'}
SEEN = "sessionStorage.setItem('hpm-seen','1')"
res = {}
def load(br, w, h, reduced=False, perms=None):
    c = br.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce' if reduced else 'no-preference', has_touch=w < 700, permissions=perms)
    c.add_init_script(SEEN); pg = c.new_page(); log = {'console': [], 'failed': [], 'pageerror': []}
    pg.on('console', lambda m: log['console'].append(m.text[:160]) if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: log['failed'].append(r.url[-80:]))
    pg.on('response', lambda r: log['failed'].append(f'{r.status} {r.url[-80:]}') if r.status >= 400 else None)
    pg.on('pageerror', lambda e: log['pageerror'].append(str(e)[:160]))
    pg.goto(BASE, wait_until='load'); pg.wait_for_timeout(2500)
    for _ in range(45):
        pg.evaluate('scrollBy(0,innerHeight*0.7)'); pg.wait_for_timeout(180)
    return c, pg, log
def goto(pg, sel):
    pg.evaluate(f"document.querySelector('{sel}').scrollIntoView({{block:'start'}})"); pg.wait_for_timeout(2600)

with sync_playwright() as pw:
    # A. responsive + overflow + console, chromium; shots at 1440 and 390
    br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for w, h in [(320, 700), (390, 844), (768, 1024), (1024, 768), (1440, 900), (1920, 1080)]:
        c, pg, log = load(br, w, h)
        ov = pg.evaluate('[document.documentElement.scrollWidth, innerWidth]')
        clip = {}
        for n, s in SEC.items():
            clip[n] = pg.evaluate(f"(()=>{{const e=document.querySelector('{s}');return [...e.querySelectorAll('h1,h2,p,.lede')].filter(x=>x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflow!='visible').length}})()")
            if w in (1440, 390):
                goto(pg, s); pg.screenshot(path=f'{OUT}/shots/{n}-{w}.png')
        if w in (1440, 390):
            pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(1200); pg.screenshot(path=f'{OUT}/shots/fullpage-{w}.png', full_page=True)
        res[f'resp {w}'] = {'scrollW/innerW': ov, 'overflow': ov[0] > ov[1], 'clipped_text_nodes': clip, **{k: v for k, v in log.items() if v}}
        c.close()
    # D. reduced motion
    c, pg, log = load(br, 1440, 900, reduced=True); goto(pg, '#clients'); pg.screenshot(path=f'{OUT}/shots/clients-reduced-1440.png')
    n = pg.evaluate("document.querySelectorAll('#clients .clients-grid li').length"); res['reduced clients grid items'] = n
    res['reduced overflow'] = pg.evaluate('document.documentElement.scrollWidth>innerWidth'); res['reduced log'] = {k: v for k, v in log.items() if v}; c.close(); br.close()
    # B + C per engine
    for eng in ('chromium', 'firefox', 'webkit'):
        br = getattr(pw, eng).launch(**({'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']} if eng == 'chromium' else {}))
        r = {}
        for vp, (w, h) in {'desktop': (1440, 900), 'mobile': (390, 844)}.items():
            c, pg, log = load(br, w, h, perms=['clipboard-read', 'clipboard-write'] if eng == 'chromium' else None)
            goto(pg, '#contact')
            a = pg.locator('#contact a[data-id=email]'); k = {}
            k['href'] = a.get_attribute('href'); k['accessible_text'] = a.inner_text().replace('\n', ' | ')
            k['sr_extra'] = a.locator('.sr-only').inner_text()
            k['nested_interactive'] = a.locator('a,button,input,select,textarea,[tabindex]').count()
            a.scroll_into_view_if_needed(); pg.wait_for_timeout(500); bx = a.bounding_box(); cx, cy = bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2
            k['hit_target_in_card'] = pg.evaluate(f"!!document.elementFromPoint({cx},{cy})?.closest('a[data-id=email]')")
            pg.evaluate("window.__ev=[];document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('a[data-id=email]'))window.__ev.push(e.defaultPrevented)},true)")
            urls = []; pg.on('framenavigated', lambda f: urls.append(f.url))
            a.click(); pg.wait_for_timeout(600)
            k['mouse_click_events_defaultPrevented'] = pg.evaluate('window.__ev'); k['url_after_click_same'] = pg.url == BASE; k['framenavigated'] = urls
            # keyboard: focus then Enter
            pg.evaluate('window.__ev=[]'); a.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)
            k['keyboard_enter_events'] = pg.evaluate('window.__ev'); k['focus_visible_outline'] = pg.evaluate("(()=>{const e=document.querySelector('#contact a[data-id=email]');e.blur();return 0})()")
            pg.keyboard.press('Tab'); pg.keyboard.press('Shift+Tab')
            fv = pg.evaluate("(()=>{const e=document.activeElement;return [e.dataset.id||e.tagName, e.matches(':focus-visible'), getComputedStyle(e).outlineStyle, getComputedStyle(e).outlineWidth]})()"); k['focus_after_tab'] = fv
            if vp == 'mobile':
                a.tap(); pg.wait_for_timeout(500); k['touch_tap_url_same'] = pg.url == BASE
            # copy fallback: success
            b = pg.locator('.ct-copy'); k['copy_button_name'] = b.inner_text(); k['copy_in_button_in_anchor'] = pg.evaluate("!!document.querySelector('.ct-copy').closest('a,button:not(.ct-copy)')")
            b.scroll_into_view_if_needed(); b.click(); pg.wait_for_timeout(400)
            k['copy_success_msg'] = pg.locator('.ct-copy-msg').inner_text()
            if eng == 'chromium': k['clipboard_content'] = pg.evaluate('navigator.clipboard.readText()')
            # keyboard activation of copy
            b.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); k['copy_via_keyboard_msg'] = pg.locator('.ct-copy-msg').inner_text()
            # failure path
            pg.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('denied'))},configurable:true})")
            b.click(); pg.wait_for_timeout(400)
            k['copy_failure_msg'] = pg.locator('.ct-copy-msg').inner_text(); k['selection_on_failure'] = pg.evaluate('getSelection().toString()')
            k['status_role'] = pg.locator('.ct-copy-msg').get_attribute('role'); k['console_errors'] = log['console'] + log['pageerror']; k['failed_requests'] = log['failed']
            # axe on whole homepage (affected sections included)
            pg.evaluate(AXE)
            k['axe'] = pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length+':'+v.nodes[0].target.join(' ')))")
            if eng == 'chromium' and vp == 'desktop':
                b.scroll_into_view_if_needed(); b.click(); pg.evaluate("window.scrollBy(0,0)"); pg.wait_for_timeout(300)
            r[vp] = k; c.close()
        res[f'email {eng}'] = r; br.close()
json.dump(res, open(f'{OUT}/verify.json', 'w'), indent=1); print(json.dumps(res, indent=1)[:9000])
