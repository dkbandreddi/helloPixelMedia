# Computed-style snapshot of every element under <body> on each route (reduced motion, so settled), for before/after comparison.
# usage: style_snapshot.py BASE_URL OUT.json [routes-limit]
import sys, json
from playwright.sync_api import sync_playwright
BASE, OUT = sys.argv[1], sys.argv[2]
ROUTES = ['/', '/about', '/services', '/blog', '/services/seo', '/services/social-media-marketing', '/services/web-development', '/services/google-ads', '/services/meta-ads',
          '/services/google-business-profile-management', '/services/mobile-app-development', '/services/video-production', '/services/tv-commercials-digital-ads',
          '/blog/osj-aesthetic-solutions-social-media-marketing', '/blog/steel-group-corporate-video-storytelling', '/blog/future-kart-solutions-ecommerce-brand-storytelling',
          '/blog/why-social-media-marketing-is-important-2027']
PROPS = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'borderRadius', 'boxShadow', 'width', 'height', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
         'marginTop', 'marginBottom', 'gap', 'fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight', 'textTransform', 'opacity', 'display', 'position', 'outlineStyle', 'fill', 'stroke', 'zIndex', 'maxWidth']
JS = """(props)=>{const out={},seen={};const els=document.body.querySelectorAll('*');
 for(const e of els){ if(e.closest('canvas')||['SCRIPT','STYLE','NOSCRIPT','CANVAS','TITLE'].includes(e.tagName)) continue;
  const sig=e.tagName.toLowerCase()+'.'+(e.getAttribute('class')||'').toString().replace(/\\s+/g,'.').slice(0,60); seen[sig]=(seen[sig]||0)+1;
  const cs=getComputedStyle(e); const r=e.getBoundingClientRect(); const rec=[]; for(const p of props) rec.push(cs[p]); rec.push(Math.round(r.width*10)/10, Math.round(r.height*10)/10); out[sig+'#'+seen[sig]]=rec; }
 return out}"""
res = {}
with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for w in (1440, 390):
        ctx = br.new_context(viewport={'width': w, 'height': 900}, reduced_motion='reduce', extra_http_headers={'X-Forwarded-Proto': 'https'}); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:100])); pg.on('response', lambda r: errs.append(f'{r.status} {r.url[-60:]}') if r.status >= 400 else None)
        for r in ROUTES:
            pg.goto(BASE + r, wait_until='load'); pg.wait_for_timeout(2800)
            pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(1200); pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(500)
            res[f'{r}@{w}'] = pg.evaluate(JS, PROPS)
        res[f'_errors@{w}'] = errs; ctx.close()
    br.close()
res['_props'] = PROPS + ['rectW', 'rectH']
json.dump(res, open(OUT, 'w'))
print({k: len(v) for k, v in res.items() if not k.startswith('_')})
print('errors', {k: v[:5] for k, v in res.items() if k.startswith('_errors')})
