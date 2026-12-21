"""Chromium against the local Apache HTTPS staging vhost (real served headers, ENFORCED CSP). Records CSP violations, console errors, failed requests, H1, and the robots/canonical state AFTER the client app has booted (it must stay noindex, no canonical).
Usage: staging_browser_check.py <out.json>   (Apache from nested_apache_test.sh must be running; self-signed cert accepted; host mapped with --host-resolver-rules)"""
import sys, json
from playwright.sync_api import sync_playwright
ROUTES = ['/', '/services', '/services/seo', '/services/social-media-marketing', '/services/web-development', '/services/google-ads', '/services/meta-ads', '/services/google-business-profile-management', '/services/mobile-app-development', '/services/video-production', '/services/tv-commercials-digital-ads', '/about', '/blog', '/blog/osj-aesthetic-solutions-social-media-marketing', '/blog/steel-group-corporate-video-storytelling', '/blog/future-kart-solutions-ecommerce-brand-storytelling', '/blog/why-social-media-marketing-is-important-2027', '/nope']
HOOK = "window.__v=[];document.addEventListener('securitypolicyviolation',e=>window.__v.push([e.violatedDirective,e.blockedURI.slice(0,80)]));sessionStorage.setItem('hpm-seen','1')"
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--host-resolver-rules=MAP staging.hellopixelmedia.com 127.0.0.1:8443', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for vp, (w, h) in {'desktop': (1440, 900), 'mobile': (390, 844)}.items():
        for r in ROUTES:
            c = b.new_context(viewport={'width': w, 'height': h}, ignore_https_errors=True); c.add_init_script(HOOK); pg = c.new_page()
            cons, failed = [], []
            pg.on('console', lambda m: cons.append(m.text[:140]) if m.type == 'error' else None)
            pg.on('requestfailed', lambda q: failed.append(q.url[-70:]))
            pg.on('response', lambda q: failed.append(f'{q.status} {q.url[-70:]}') if q.status >= 400 and not q.url.endswith('/nope') else None)
            resp = pg.goto('https://staging.hellopixelmedia.com' + r, wait_until='load'); pg.wait_for_timeout(2500)
            for y in (0.5, 1.0): pg.evaluate(f'scrollTo(0,document.documentElement.scrollHeight*{y})'); pg.wait_for_timeout(500)
            st = pg.evaluate("({v:window.__v,h1:document.querySelectorAll('h1').length,robots:document.querySelector('meta[name=robots]')?.content||null,canon:!!document.querySelector('link[rel=canonical]'),sw:document.documentElement.scrollWidth>innerWidth})")
            res[f'{vp} {r}'] = {'status': resp.status, 'xrobots': resp.headers.get('x-robots-tag'), 'enforced_csp': 'content-security-policy' in resp.headers, **st, 'console': cons, 'failed': failed}
            c.close()
    b.close()
json.dump(res, open(sys.argv[1], 'w'), indent=1)
bad = {k: v for k, v in res.items() if v['v'] or v['console'] or v['failed'] or v['canon'] or v['robots'] != 'noindex' or v['xrobots'] != 'noindex, nofollow' or not v['enforced_csp'] or v['sw'] or (v['h1'] != 1 and not k.endswith('/nope')) or (v['status'] != 200 and not k.endswith('/nope')) or (k.endswith('/nope') and v['status'] != 404)}
print(len(res), 'page loads;', len(bad), 'with a problem'); [print(k, json.dumps(v)[:300]) for k, v in list(bad.items())[:8]]
