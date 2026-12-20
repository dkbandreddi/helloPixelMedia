# Header logo media per engine with motion enabled: Chromium should pick the WebM, WebKit the MOV; both must return 200.
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; HDR = {'X-Forwarded-Proto': 'https'}; out = {}
with sync_playwright() as p:
    for eng in ('chromium', 'webkit'):
        br = getattr(p, eng).launch(); ctx = br.new_context(viewport={'width': 1440, 'height': 900}, extra_http_headers=HDR); pg = ctx.new_page(); seen = []
        pg.add_init_script("try{sessionStorage.setItem('hpm-seen','1')}catch(e){}")
        pg.on('response', lambda r, s=seen: s.append((r.status, r.url.split('/')[-1])) if 'hpm-animated-logo' in r.url else None)
        pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(4000)
        out[eng] = dict(requests=seen, currentSrc=pg.evaluate("[...document.querySelectorAll('video')].map(v=>v.currentSrc.split('/').pop())"), prerenderFlagCleared=pg.evaluate("!document.querySelector('#root[data-prerender]')"))
        br.close()
print(json.dumps(out))
