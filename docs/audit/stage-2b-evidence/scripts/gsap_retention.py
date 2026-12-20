"""Count GSAP timelines / ScrollTriggers across SPA round-trips (unminified scratch build with window.__gsap patched)."""
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]
Q = """() => { const g = window.__gsap, ST = g.core.globals().ScrollTrigger; const kids = g.globalTimeline.getChildren(true, true, true);
  const det = kids.filter(t => { try { const tg = t.targets && t.targets(); return tg && tg.length && tg.every(x => x && x.nodeType === 1 && !x.isConnected); } catch (e) { return false; } }).length;
  return { tweens_total: kids.length, tweens_all_targets_detached: det, scrolltriggers: ST ? ST.getAll().length : 'n/a', st_detached_trigger: ST ? ST.getAll().filter(s => s.trigger && s.trigger.nodeType === 1 && !s.trigger.isConnected).length : 'n/a' }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_context(viewport={'width': 1440, 'height': 900}).new_page()
    pg.goto(BASE + '/'); pg.wait_for_timeout(10000); print('start', pg.evaluate(Q))
    for i in range(1, 6):
        pg.evaluate("document.querySelector('a[href=\"/about\"]')?.click()"); pg.wait_for_timeout(2500)
        pg.evaluate("document.querySelector('a[href=\"/\"]')?.click()"); pg.wait_for_timeout(4000)
        print('roundtrip', i, pg.evaluate(Q))
    b.close()
