"""Serve dist/ locally with a Content-Security-Policy-Report-Only header and record every violation in Chromium (desktop + mobile) over all routes.
Usage: csp_report_only_test.py <policy-file> <out.json>. Passive and local only; nothing is enforced."""
import sys, json, threading, http.server, socketserver, os, mimetypes
from playwright.sync_api import sync_playwright
policy = open(sys.argv[1]).read().strip(); out = sys.argv[2]
DIST = os.path.abspath('dist')
ROUTES = ['/', '/services', '/services/seo', '/services/social-media-marketing', '/services/web-development', '/services/google-ads', '/services/meta-ads', '/services/google-business-profile-management', '/services/mobile-app-development', '/services/video-production', '/services/tv-commercials-digital-ads', '/about', '/blog', '/blog/osj-aesthetic-solutions-social-media-marketing', '/blog/steel-group-corporate-video-storytelling', '/blog/future-kart-solutions-ecommerce-brand-storytelling', '/blog/why-social-media-marketing-is-important-2027']
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        p = p.split('?')[0].split('#')[0]; f = os.path.join(DIST, p.lstrip('/'))
        if os.path.isfile(f): return f
        if os.path.isfile(f + '.html'): return f + '.html'
        return os.path.join(DIST, 'index.html')
    def end_headers(self):
        self.send_header('Content-Security-Policy-Report-Only', policy); super().end_headers()
    def log_message(self, *a): pass
class S(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
srv = S(('127.0.0.1', 4421), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
HOOK = "window.__v=[];document.addEventListener('securitypolicyviolation',e=>window.__v.push([e.violatedDirective,e.blockedURI.slice(0,90),(e.sample||'').slice(0,60)]));sessionStorage.setItem('hpm-seen','1')"
res = {}
with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for vp, (w, h) in {'desktop': (1440, 900), 'mobile': (390, 844)}.items():
        for r in ROUTES:
            c = br.new_context(viewport={'width': w, 'height': h}); c.add_init_script(HOOK); pg = c.new_page()
            pg.goto('http://127.0.0.1:4421' + r, wait_until='load'); pg.wait_for_timeout(2500)
            for y in (0.3, 0.6, 1.0):
                pg.evaluate(f'scrollTo(0,document.documentElement.scrollHeight*{y})'); pg.wait_for_timeout(700)
            v = pg.evaluate('window.__v'); res[f'{vp} {r}'] = v
            c.close()
    br.close()
srv.shutdown()
agg = {}
for k, v in res.items():
    for d, u, s in v: agg.setdefault(f'{d} | {u} | {s}', []).append(k)
json.dump({'policy': policy, 'routes': len(res), 'violations': {k: len(v) for k, v in agg.items()}}, open(out, 'w'), indent=1)
print(len(res), 'page loads;', len(agg), 'distinct violations'); [print(len(v), k[:200]) for k, v in agg.items()]
