"""Runtime check of marquee/carousel pause behaviour: reduced motion static? hover pause? keyboard tab stops inside? pause button present?"""
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]
POS = "(sel) => { const e = document.querySelector(sel); if (!e) return null; const l = e.querySelector('.logoloop__list') || e; return Math.round(l.getBoundingClientRect().left * 10) / 10; }"
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    for rm in (False, True):
        pg = b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce' if rm else 'no-preference').new_page(); pg.goto(BASE + '/'); pg.wait_for_timeout(9000)
        r = {'reduced': rm}
        for sec in ('#clients', '#reviews'):
            pg.evaluate(f"document.querySelector('{sec}').scrollIntoView()"); pg.wait_for_timeout(1500)
            sel = f'{sec} .logoloop'
            r[sec] = {'marquee_present': pg.evaluate(f"!!document.querySelector('{sel}')"), 'pause_button_in_section': pg.evaluate(f"[...document.querySelectorAll('{sec} button')].filter(x=>/pause|stop|play/i.test(x.getAttribute('aria-label')||x.textContent)).length")}
            if r[sec]['marquee_present']:
                a = pg.evaluate(POS, sel); pg.wait_for_timeout(1500); c = pg.evaluate(POS, sel); r[sec]['moves_px_per_1.5s'] = round(c - a, 1)
                pg.hover(sel); pg.wait_for_timeout(1200); a = pg.evaluate(POS, sel); pg.wait_for_timeout(1200); c = pg.evaluate(POS, sel); r[sec]['moves_while_hovered'] = round(c - a, 1); pg.mouse.move(5, 5)
                r[sec]['focusable_in_marquee'] = pg.evaluate(f"[...document.querySelectorAll('{sel} a, {sel} button, {sel} [tabindex]')].filter(x=>x.tabIndex>=0 && !x.closest('[aria-hidden=true]')).length")
        sw = pg.evaluate("document.querySelector('#services')?.scrollIntoView()"); pg.wait_for_timeout(2500)
        r['services_pause_button'] = pg.evaluate("[...document.querySelectorAll('#services button')].filter(x=>/automatic swapping/i.test(x.getAttribute('aria-label')||'')).map(x=>[x.getAttribute('aria-label'), x.getAttribute('aria-pressed')])")
        print(json.dumps(r), flush=True)
    b.close()
