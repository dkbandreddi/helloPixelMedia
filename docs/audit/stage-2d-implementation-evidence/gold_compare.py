# Side-by-side of /services/seo with the current amber (#F4B740) and the brand gold (#D4B77A) applied in an isolated scratch copy only.
# usage: gold_compare.py AMBER_URL GOLD_URL OUT_DIR
import sys, os, json
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
A, G, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; SCR = sys.argv[4]; os.makedirs(OUT, exist_ok=True); os.makedirs(SCR, exist_ok=True)
SECS = [('hero', '.sv-hero'), ('reactor', '.rx'), ('benefits', '.bf'), ('journey', '.jy'), ('why', '.wy'), ('cta', '.cx')]
def shoot(pw, base, w, motion):
    br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); ctx = br.new_context(viewport={'width': w, 'height': 900}, reduced_motion=motion, extra_http_headers={'X-Forwarded-Proto': 'https'}); pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:90]))
    pg.goto(base + '/services/seo', wait_until='load'); pg.wait_for_timeout(9000 if motion == 'no-preference' else 3500); out = {}
    for name, sel in SECS:
        el = pg.query_selector(sel)
        if not el: out[name] = None; continue
        el.scroll_into_view_if_needed(); pg.wait_for_timeout(3200 if motion == 'reduce' else 4500)
        path = f'{SCR}/_{name}_{w}_{motion}_{abs(hash(base)) % 999}.png'; el.screenshot(path=path); out[name] = path
    br.close(); return out, errs
def compose(a, g, dest, label):
    ia, ig = Image.open(a).convert('RGB'), Image.open(g).convert('RGB'); h = max(ia.height, ig.height); W = ia.width + ig.width + 30; H = h + 44
    im = Image.new('RGB', (W, H), (30, 30, 30)); im.paste(ia, (0, 44)); im.paste(ig, (ia.width + 30, 44)); d = ImageDraw.Draw(im)
    d.text((8, 14), f'CURRENT amber #F4B740 | {label}', fill=(244, 183, 64)); d.text((ia.width + 38, 14), f'PROPOSED brand gold #D4B77A | {label}', fill=(212, 183, 122)); im.save(dest)
rows = {}
with sync_playwright() as pw:
    for w, motion in ((1440, 'reduce'), (390, 'reduce'), (1440, 'no-preference')):
        a, ea = shoot(pw, A, w, motion); g, eg = shoot(pw, G, w, motion)
        for name, _ in SECS:
            if a.get(name) and g.get(name): compose(a[name], g[name], f'{OUT}/seo-{name}-{w}-{motion}.png', f'{name} {w}px {motion}')
        rows[f'{w}-{motion}'] = dict(errors_amber=ea, errors_gold=eg, sections=[k for k, v in a.items() if v])
json.dump(rows, open(f'{OUT}/summary.json', 'w'), indent=1); print(rows)
