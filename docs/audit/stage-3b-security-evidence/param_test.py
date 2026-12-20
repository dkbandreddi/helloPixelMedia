"""Development-only test parameters: production (vite preview of dist/, 4431) must ignore them; the dev server (5173) must still honour them.
Compares the social hero canvas size and window.__smh3 with and without parameters, in three engines."""
import sys, json
from playwright.sync_api import sync_playwright
R = '/services/social-media-marketing'; Q = '?dpr=2&scr=2048&phoneyaw=1.2&hero=three&living=off&mips=off&atlases=1'
def probe(br, base, q):
    c = br.new_context(viewport={'width': 1440, 'height': 900}); c.add_init_script("sessionStorage.setItem('hpm-seen','1')"); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:100])); pg.on('console', lambda m: errs.append(m.text[:100]) if m.type == 'error' else None)
    pg.goto(base + R + q, wait_until='load'); pg.wait_for_timeout(3500)
    pg.evaluate('scrollTo(0,document.documentElement.scrollHeight*0.5)'); pg.wait_for_timeout(1500)
    r = pg.evaluate("(()=>{const c=document.querySelector('.smh3 canvas');return {canvas:c?[c.width,c.height]:null,smh3:typeof window.__smh3,is3d:!!document.querySelector('.smh3.is-3d')}})()"); r['errors'] = errs; c.close(); return r
out = {}
with sync_playwright() as pw:
    for eng in ('chromium', 'firefox', 'webkit'):
        br = getattr(pw, eng).launch(**({'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']} if eng == 'chromium' else {}))
        out[eng] = {'prod_plain': probe(br, 'http://127.0.0.1:4431', ''), 'prod_params': probe(br, 'http://127.0.0.1:4431', Q), 'dev_plain': probe(br, 'http://127.0.0.1:5173', ''), 'dev_params': probe(br, 'http://127.0.0.1:5173', Q)}
        br.close()
json.dump(out, open(sys.argv[1], 'w'), indent=1)
for e, v in out.items():
    print(e, 'prod identical with/without params:', {k: v['prod_plain'][k] for k in ('canvas', 'smh3', 'is3d')} == {k: v['prod_params'][k] for k in ('canvas', 'smh3', 'is3d')}, '| prod', v['prod_params'], '| dev plain', v['dev_plain']['canvas'], 'dev params', v['dev_params']['canvas'], v['dev_params']['smh3'])
