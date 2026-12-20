"""CSP report-only verification. Serves dist/ locally; the policy is read from the GENERATED dist/.htaccess (so the real build hashes are tested) and sent as
Content-Security-Policy-Report-Only on .html responses, like the FilesMatch rule. Records every securitypolicyviolation event and console messages.
Usage: csp_verify.py <out.json> [engine ...]   engines: chromium firefox webkit (default all)."""
import sys, re, json, threading, http.server, socketserver, os
from playwright.sync_api import sync_playwright
out = sys.argv[1]; engines = sys.argv[2:] or ['chromium', 'firefox', 'webkit']
DIST = os.path.abspath('dist')
policy = re.search(r'Content-Security-Policy-Report-Only "([^"]+)"', open('dist/.htaccess').read()).group(1)
ROUTES = ['/', '/services', '/services/seo', '/services/social-media-marketing', '/services/web-development', '/services/google-ads', '/services/meta-ads', '/services/google-business-profile-management', '/services/mobile-app-development', '/services/video-production', '/services/tv-commercials-digital-ads', '/about', '/blog', '/blog/osj-aesthetic-solutions-social-media-marketing', '/blog/steel-group-corporate-video-storytelling', '/blog/future-kart-solutions-ecommerce-brand-storytelling', '/blog/why-social-media-marketing-is-important-2027', '/nope']
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        p = p.split('?')[0].split('#')[0]; f = os.path.join(DIST, p.lstrip('/'))
        if os.path.isfile(f): return f
        if os.path.isfile(f + '.html'): return f + '.html'
        return os.path.join(DIST, '404.html' if p not in ('/', '') else 'index.html')
    def end_headers(self):
        if self.path.split('?')[0].endswith('.html') or '.' not in os.path.basename(self.path.split('?')[0]): self.send_header('Content-Security-Policy' if os.environ.get('ENFORCE') else 'Content-Security-Policy-Report-Only', policy)
        super().end_headers()
    def log_message(self, *a): pass
class S(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
srv = S(('127.0.0.1', 4421), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:4421'
HOOK = "window.__v=[];document.addEventListener('securitypolicyviolation',e=>window.__v.push([e.violatedDirective,(e.blockedURI||'').slice(0,90),(e.sample||'').slice(0,60)]));"
res = {}; notes = []; errs = {}
def run(br, name, vp, w, h, fn, reduced=False, seen=True):
    if os.environ.get('ONLY') and os.environ['ONLY'] not in name: return
    c = br.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce' if reduced else 'no-preference')
    c.add_init_script(HOOK + ("sessionStorage.setItem('hpm-seen','1');" if seen else ''))
    pg = c.new_page(); msgs = []
    pg.on('console', lambda m: msgs.append((m.type, m.text[:1800])) if m.type == 'error' or 'ontent' in m.text and 'ecurity' in m.text else None)
    pg.on('pageerror', lambda e: msgs.append(('pageerror', str(e)[:160])))
    ok = True
    try: fn(pg)
    except Exception as e: ok = False; notes.append(f'{name} {vp}: step failed: {str(e)[:100]}')
    v = pg.evaluate('window.__v') if not pg.is_closed() else []
    rend = pg.evaluate("({h1: !!document.querySelector('h1'), canvas: document.querySelectorAll('canvas').length, videos: document.querySelectorAll('video').length})") if not pg.is_closed() else None
    res[f'{name}|{vp}'] = {'violations': v, 'completed': ok, 'rendered': rend}; errs[f'{name}|{vp}'] = msgs; c.close()
def scroll_through(pg):
    for y in (0.25, 0.5, 0.75, 1.0): pg.evaluate(f'scrollTo(0,document.documentElement.scrollHeight*{y})'); pg.wait_for_timeout(600)
def direct(r):
    def f(pg): pg.goto(BASE + r, wait_until='load'); pg.wait_for_timeout(2200); scroll_through(pg)
    return f
def preloader(pg): pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(6500)   # first visit: the opening plays
def gallery(pg):
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(1500); pg.evaluate("document.querySelector('#reviews')?.scrollIntoView()"); pg.wait_for_timeout(1500)
    for el in pg.query_selector_all('.rv-hit'):
        b = el.bounding_box()
        if b and 0 < b['x'] and b['x'] + b['width'] < pg.viewport_size['width'] and 0 < b['y'] < pg.viewport_size['height']: el.click(force=True, timeout=5000); break
    pg.wait_for_timeout(1200); opened = pg.evaluate("!!document.querySelector('[role=dialog], .rg-open, [class*=rv-gal], [class*=rv-lightbox]')"); pg.keyboard.press('Escape'); pg.wait_for_timeout(800)
    notes.append(f'gallery opened={opened}')
def services_menu(pg):
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('#services')?.scrollIntoView()"); pg.wait_for_timeout(1500)
    for sel in ('#services .svc-card', '#services button', '#services a'):
        e = pg.query_selector(sel)
        if e:
            try: e.click(timeout=2500); break
            except Exception: pass
    pg.wait_for_timeout(1200)
def navigate(pg):   # client-side navigation: no reload
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(1500)
    for href in ('/about', '/blog', '/services/seo', '/'):
        pg.evaluate(f"(()=>{{const a=[...document.querySelectorAll('a[href]')].find(x=>x.getAttribute('href')==='{href}');a?a.click():(history.pushState({{}},'','{href}'),dispatchEvent(new PopStateEvent('popstate')))}})()"); pg.wait_for_timeout(1200)
def social(pg):
    pg.goto(BASE + '/services/social-media-marketing', wait_until='load'); pg.wait_for_timeout(2500)
    for y in (0.1, 0.3, 0.5, 0.7, 0.9): pg.evaluate(f'scrollTo(0,document.documentElement.scrollHeight*{y})'); pg.wait_for_timeout(900)
with sync_playwright() as pw:
    for eng in engines:
        br = getattr(pw, eng).launch(**({'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']} if eng == 'chromium' else {}))
        for vp, (w, h) in {'desktop': (1440, 900), 'mobile': (390, 844)}.items():
            for r in ROUTES: run(br, f'{eng} direct {r}', vp, w, h, direct(r))
            run(br, f'{eng} preloader-first-visit', vp, w, h, preloader, seen=False)
            run(br, f'{eng} gallery', vp, w, h, gallery)
            run(br, f'{eng} services-interaction', vp, w, h, services_menu)
            run(br, f'{eng} client-side-navigation', vp, w, h, navigate)
            run(br, f'{eng} social-hero', vp, w, h, social)
            run(br, f'{eng} reduced-motion home', vp, w, h, direct('/'), reduced=True)
            run(br, f'{eng} reduced-motion social', vp, w, h, social, reduced=True)
        br.close()
srv.shutdown()
agg = {}
for k, d in res.items():
    for v in d['violations']: agg.setdefault(f"{k.split()[0]} | {v[0]} | {v[1]} | {v[2]}", set()).add(k)
errsum = {k: v for k, v in errs.items() if v}
json.dump({'policy': policy, 'runs': len(res), 'incomplete_steps': [k for k, d in res.items() if not d['completed']], 'notes': notes, 'violations': {k: len(v) for k, v in agg.items()}, 'mode': 'ENFORCED (test harness only)' if os.environ.get('ENFORCE') else 'report-only', 'no_h1_runs': [k for k, d in res.items() if d['rendered'] and not d['rendered']['h1'] and 'nope' not in k], 'rendered': {k: d['rendered'] for k, d in res.items() if 'direct /|' in k or 'social' in k}, 'console_errors': errsum}, open(out, 'w'), indent=1)
print(len(res), 'runs;', len(agg), 'distinct violations;', len([k for k, d in res.items() if not d['completed']]), 'incomplete;', len(errsum), 'runs with console errors')
for k, v in agg.items(): print(len(v), k[:220])
for n in notes[:12]: print('note', n)
for k, v in list(errsum.items())[:8]: print('err', k, v[:2])
