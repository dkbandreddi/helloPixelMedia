"""Tracks every HTMLMediaElement (attached or not) via play()/pause() patching, to see JS-created videos used as WebGL textures."""
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; PAGES = sys.argv[2].split(',')
INIT = """(() => { const S = window.__media = new Set(); const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { S.add(this); return pl.call(this); };
  const ce = document.createElement.bind(document); document.createElement = (t, ...a) => { const e = ce(t, ...a); if (String(t).toLowerCase() === 'video') S.add(e); return e; }; })();"""
Q = "() => [...window.__media].map(v => ({ src: (v.currentSrc||v.src||'').split('/').pop().slice(0,30), playing: !v.paused && !v.ended, attached: v.isConnected, t: +v.currentTime.toFixed(1) }))"
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    for slug in PAGES:
        pg = b.new_context(viewport={'width': 1440, 'height': 900}).new_page(); pg.add_init_script(INIT); pg.goto(f'{BASE}/services/{slug}'); pg.wait_for_timeout(9000)
        H = pg.evaluate('document.documentElement.scrollHeight'); out = {}
        for lab, y in (('top', 0), ('mid', H // 2), ('bottom', H)):
            pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(2500); m = pg.evaluate(Q); out[lab] = f"{sum(v['playing'] for v in m)}/{len(m)} playing"
        pg.evaluate("document.querySelector('a[href=\"/about\"]')?.click()"); pg.wait_for_timeout(3500); m = pg.evaluate(Q); out['after_nav'] = f"{sum(v['playing'] for v in m)}/{len(m)} playing"
        print(slug, out, flush=True)
    b.close()
