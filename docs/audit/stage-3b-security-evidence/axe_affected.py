import sys, json
from playwright.sync_api import sync_playwright
axe = open(sys.argv[2]).read(); base = sys.argv[1]; res = {}
with sync_playwright() as pw:
    for eng in ('chromium', 'firefox', 'webkit'):
        br = getattr(pw, eng).launch(**({'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']} if eng == 'chromium' else {}))
        for vp, (w, h) in {'desktop': (1440, 900), 'mobile': (390, 844)}.items():
            for r in ('/blog/why-social-media-marketing-is-important-2027', '/blog/future-kart-solutions-ecommerce-brand-storytelling', '/services/social-media-marketing'):
                c = br.new_context(viewport={'width': w, 'height': h}); c.add_init_script("sessionStorage.setItem('hpm-seen','1')"); pg = c.new_page()
                pg.goto(base + r, wait_until='load'); pg.wait_for_timeout(2500); pg.evaluate(axe)
                v = pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length))")
                res[f'{eng} {vp} {r}'] = v; c.close()
        br.close()
json.dump(res, open(sys.argv[3], 'w'), indent=1); bad = {k: v for k, v in res.items() if v}
print(len(res), 'axe runs;', len(bad), 'with violations', bad)
