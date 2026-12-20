# Interaction parity (before vs after): expandable deliverables cards (mouse, keyboard, ARIA), hover and focus computed styles of the shared UI whose colours were touched.
# usage: interaction_check.py BASE_URL OUT.json
import sys, json, re
from playwright.sync_api import sync_playwright
BASE, OUT = sys.argv[1], sys.argv[2]
CARD_PAGES = {'google-ads': 'AdvertisingSolutions', 'mobile-app-development': 'EcoGallery', 'video-production': 'CinemaSections', 'meta-ads': 'MetaSections',
              'social-media-marketing': 'SocialSections', 'tv-commercials-digital-ads': 'TvSections', 'web-development': 'WebSections'}
PICK = ['color', 'backgroundColor', 'borderTopColor', 'borderBottomColor', 'borderLeftColor', 'outlineStyle', 'outlineColor', 'boxShadow', 'textDecorationColor', 'opacity']
CS = "(e)=>{const c=getComputedStyle(e);return " + "{" + ",".join(f"{p}:c.{p}" for p in PICK) + "}}"
res = {}
with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for motion in ('reduce', 'no-preference'):
        ctx = br.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion=motion, extra_http_headers={'X-Forwarded-Proto': 'https'}); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:90])); pg.on('console', lambda m: errs.append(m.text[:90]) if m.type == 'error' else None)
        pg.on('response', lambda r: errs.append(f'{r.status} {r.url[-50:]}') if r.status >= 400 else None)
        for slug in CARD_PAGES:
            pg.goto(f'{BASE}/services/{slug}', wait_until='load'); pg.wait_for_timeout(3500)
            btns = pg.query_selector_all('.as-btn'); r = dict(buttons=len(btns))
            if btns:
                b = btns[0]; b.scroll_into_view_if_needed(); pg.wait_for_timeout(2500)
                st = lambda: pg.evaluate("""(b)=>{const p=document.getElementById(b.getAttribute('aria-controls')),h=document.getElementById((p.getAttribute('aria-labelledby')||'').split(' ')[0]);const a=b.closest('article');
                    return {exp:b.getAttribute('aria-expanded'),cls:a.classList.contains('is-open'),panelH:Math.round(p.getBoundingClientRect().height),panelIsRegion:p.getAttribute('role'),labelledResolves:(p.getAttribute('aria-labelledby')||'').split(' ').every(i=>!!document.getElementById(i)),headingFound:!!h,label:b.textContent.trim()}}""", b)
                r['closed'] = st(); b.click(); pg.wait_for_timeout(1400); r['afterClick'] = st(); b.click(); pg.wait_for_timeout(1400); r['afterSecondClick'] = st()
                b.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(1400); r['afterEnter'] = st(); pg.keyboard.press('Space'); pg.wait_for_timeout(1400); r['afterSpace'] = st()
                r['focusKeptOnButton'] = pg.evaluate("document.activeElement.classList.contains('as-btn')")
                # independence: opening card 1 must not open card 2
                if len(btns) > 1: b.click() if r['afterSpace']['exp'] == 'false' else None; pg.wait_for_timeout(800); r['secondCardStaysClosed'] = btns[1].get_attribute('aria-expanded') == 'false'
            res[f'{motion}:{slug}'] = r
        # hover and focus computed styles
        pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(7000); h = {}
        for name, sel in (('navLink', '.links>li:nth-child(3)>a'), ('navActive', ".links>li>a[aria-current=true]"), ('footerLink', '.ft-links a'), ('contactCard', '.ct-card'), ('contactGo', '.ct-go')):
            el = pg.query_selector(sel)
            if not el: h[name] = None; continue
            el.scroll_into_view_if_needed(); pg.wait_for_timeout(600); rest = pg.evaluate(CS, el); el.hover(); pg.wait_for_timeout(500); hov = pg.evaluate(CS, el)
            pg.mouse.move(5, 5); el.focus(); pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Tab'); pg.wait_for_timeout(300); foc = pg.evaluate(CS, el)
            h[name] = dict(rest=rest, hover=hov, focus=foc)
        res[f'{motion}:hover-home'] = h
        pg.goto(BASE + '/services/seo', wait_until='load'); pg.wait_for_timeout(4000); h2 = {}
        for name, sel in (('svNavAll', '.sv-nav-all'), ('svHeroCap', '.sv-hero-caps li')):
            el = pg.query_selector(sel)
            if not el: h2[name] = None; continue
            el.scroll_into_view_if_needed(); pg.wait_for_timeout(400); rest = pg.evaluate(CS, el); el.hover(); pg.wait_for_timeout(400); h2[name] = dict(rest=rest, hover=pg.evaluate(CS, el))
        res[f'{motion}:hover-seo'] = h2; res[f'_errors:{motion}'] = errs; ctx.close()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce', extra_http_headers={'X-Forwarded-Proto': 'https'}); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:90])); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(6000)
    btn = next((b for b in pg.query_selector_all('button[aria-label*="menu" i], .menu-btn, .nav-toggle, button[aria-controls]') if b.is_visible()), None)
    m = {}
    if btn:
        btn.click(timeout=5000); pg.wait_for_timeout(900); m = {k: pg.evaluate(CS, pg.query_selector(s)) for k, s in (('links', '.links'), ('mmAll', '.mm-all')) if pg.query_selector(s)}
    res['mobile-menu'] = m; res['_errors:mobile'] = errs; br.close()
json.dump(res, open(OUT, 'w'), indent=1)
bad = {k: v for k, v in res.items() if k.startswith('_errors') and v}; print('errors', bad)
for k, v in res.items():
    if 'closed' in v: print(k, v['buttons'], 'btns | closed', v['closed']['exp'], v['closed']['panelH'], '| click', v['afterClick']['exp'], v['afterClick']['panelH'], v['afterClick']['cls'], '| 2nd', v['afterSecondClick']['exp'], '| enter', v['afterEnter']['exp'], '| space', v['afterSpace']['exp'], '| focus kept', v['focusKeptOnButton'], '| resolves', v['afterClick']['labelledResolves'])
