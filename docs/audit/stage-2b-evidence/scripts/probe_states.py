"""Targeted probes on the UNMINIFIED scratch build (window.__gsap patched into the scratch bundle only).
usage: probe_states.py BASE OUT.json"""
import sys, json
from playwright.sync_api import sync_playwright
BASE, OUT = sys.argv[1], sys.argv[2]
JS = open(__file__.replace('probe_states.py', 'instrument.js')).read()
GS = """() => { const g = window.__gsap; if (!g) return 'no gsap'; const out = [];
  g.globalTimeline.getChildren(true, true, true).forEach(t => { if (!t.isActive || t.isActive()) { const tg = (t.targets && t.targets()[0]); const d = tg && (tg.className?.baseVal ?? tg.className ?? tg.nodeName ?? typeof tg);
    out.push((t.vars && t.vars.repeat) ? 'repeat:' + t.vars.repeat : 'once') && out.push('  ' + (d ? String(d).slice(0, 60) : 'proxy/obj') + ' dur=' + (t.duration && t.duration().toFixed(2))); } });
  return { ticker_listeners: g.ticker._listeners ? g.ticker._listeners.length : 'n/a', active: out.slice(0, 30), total_children: g.globalTimeline.getChildren(true, true, true).length }; }"""
def snap(pg, WIN=3.0):
    a = pg.evaluate('window.__d.snap()'); pg.wait_for_timeout(int(WIN * 1000)); b = pg.evaluate('window.__d.snap()')
    return {k: round((v - a['raf'].get(k, 0)) / WIN, 1) for k, v in b['raf'].items() if v - a['raf'].get(k, 0) > 0}
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = br.new_context(viewport={'width': 1440, 'height': 900}).new_page(); pg.add_init_script(JS)
    pg.goto(BASE + '/'); pg.wait_for_timeout(10000)
    H = pg.evaluate('innerHeight')
    def at(label, y):
        pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(1500); r = snap(pg)
        rects = pg.evaluate("""() => { const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; };
          const cs = [...document.querySelectorAll('canvas')].filter(c => c.isConnected).map(c => [c.className.slice(0, 24) || c.parentElement.className.slice(0, 24), c.width + 'x' + c.height, Math.round(c.getBoundingClientRect().top), Math.round(c.getBoundingClientRect().bottom)]);
          return { hero: q('#hero') || q('.hero'), about: q('#about'), services: q('#services'), process: q('#process'), contact: q('#contact'), canvases: cs.filter(c => c[1] !== '1x1' && !c[1].startsWith('34x')) }; }""")
        res[label] = {'y': y, 'owners_per_s': r, 'rects': rects}; print(label, y, {k.split(' ')[0] + ' ' + k.split(':')[-1] if ' ' in k else k[-30:]: v for k, v in r.items()}, flush=True)
    top = lambda s: pg.evaluate(f"Math.round(document.querySelector('{s}').getBoundingClientRect().top + scrollY)")
    at('hero_top', 0)
    ya, ys, yp, yc = top('#about'), top('#services'), top('#process'), top('#contact')
    for lab, y in (('about_top', ya), ('about_mid', ya + int(H * 0.6)), ('about_end', ys - H), ('services_top', ys), ('services_mid', ys + int(H * 0.7)), ('process_top', yp), ('process_mid', yp + int(H * 0.6)), ('contact_top', yc)):
        at(lab, y)
    pg.evaluate('window.scrollTo(0, document.body.scrollHeight)'); pg.wait_for_timeout(2500)
    res['gsap_at_bottom'] = pg.evaluate(GS); print('gsap bottom', json.dumps(res['gsap_at_bottom'])[:600])
    pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(2500); res['gsap_at_top'] = pg.evaluate(GS)
    # background tab: open a second page and bring it to front
    pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(500)
    pg2 = pg.context.new_page(); pg2.goto('about:blank'); pg2.bring_to_front(); pg2.wait_for_timeout(1500)
    res['bg_tab'] = {'hidden': pg.evaluate('document.hidden'), 'visibilityState': pg.evaluate('document.visibilityState'), 'owners_per_s': snap(pg)}
    print('bg', res['bg_tab'])
    br.close()
json.dump(res, open(OUT, 'w'), indent=1)
