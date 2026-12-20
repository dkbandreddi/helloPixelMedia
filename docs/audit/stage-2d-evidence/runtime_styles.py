# Bounded runtime check of shared UI: computed styles of buttons, H1/H2, footer/nav links on a few routes (1440 and 390). Reduced motion so entrances are settled.
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; OUT = sys.argv[2]
ROUTES = ['/', '/about', '/blog', '/services/seo', '/services/meta-ads', '/services/video-production', '/services/mobile-app-development']
JS = """()=>{
 const cs=(e,p)=>getComputedStyle(e)[p];
 const pick=e=>e?{cls:e.className.toString().slice(0,40),size:cs(e,'fontSize'),weight:cs(e,'fontWeight'),family:cs(e,'fontFamily').split(',')[0].replace(/"/g,''),lh:cs(e,'lineHeight'),ls:cs(e,'letterSpacing'),radius:cs(e,'borderRadius'),pad:cs(e,'padding'),tt:cs(e,'textTransform'),h:Math.round(e.getBoundingClientRect().height)}:null;
 const q=s=>[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width>0);
 return {h1:pick(q('h1')[0]),h2:pick(q('h2')[0]),btnPri:q('.btn.pri').slice(0,2).map(pick),btnGhost:q('.btn.ghost').slice(0,1).map(pick),
  navLink:pick(q('.nav a')[0]),footLink:pick(q('footer a')[0]),eyebrow:pick(q('.sv-eyebrow,.eyebrow,.kicker')[0]),
  overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}"""
rows = {}
with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for w in (1440, 390):
        ctx = br.new_context(viewport={'width': w, 'height': 900}, reduced_motion='reduce', extra_http_headers={'X-Forwarded-Proto': 'https'}); pg = ctx.new_page()
        for r in ROUTES:
            pg.goto(BASE + r, wait_until='load'); pg.wait_for_timeout(2500); rows[f'{r}@{w}'] = pg.evaluate(JS)
        ctx.close()
    br.close()
json.dump(rows, open(OUT, 'w'), indent=1)
def s(p): return None if not p else f"{p['family']} {p['size']}/{p['weight']} lh {p['lh']} ls {p['ls']}"
for k, v in rows.items(): print(k, '| h1', s(v['h1']), '| btn', [ (b['size'],b['radius'][:8],b['pad'],b['h']) for b in v['btnPri'][:1]], '| overflow', v['overflow'])
