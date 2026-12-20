"""Stage 2B.1 runtime baseline. usage: measure.py BASE OUT.json [--instrument 0|1]
Scenarios run in one fresh context per config; states sampled for WIN seconds each."""
import sys, json, time
from playwright.sync_api import sync_playwright
BASE, OUT = sys.argv[1], sys.argv[2]
INSTR = '--instrument' not in sys.argv or sys.argv[sys.argv.index('--instrument') + 1] == '1'
ONLY = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
WIN = 4.0
JS = open(__file__.replace('measure.py', 'instrument.js')).read()
HW = '--hw' in sys.argv  # --hw: system Chrome (real GPU via Metal) instead of the software-GL Chromium
ARGS = ['--enable-precise-memory-info'] if HW else ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info']
def sec(d, a, b):
    out = {}
    for k, v in b['raf'].items():
        n = v - a['raf'].get(k, 0)
        if n: out[k] = [round(n / WIN, 1), round((b['rafTime'][k] - a['rafTime'].get(k, 0)) / WIN, 2)]
    return out
def run(p, cfg, name):
    b = p.chromium.launch(args=ARGS, **(dict(channel='chrome') if HW else {}))
    ctx = b.new_context(**cfg)
    pg = ctx.new_page()
    if INSTR: pg.add_init_script(JS)
    if '--nogpu' in sys.argv: pg.add_init_script('delete Navigator.prototype.gpu;')
    cdp = ctx.new_cdp_session(pg); cdp.send('Performance.enable')
    bcdp = b.new_browser_cdp_session()
    def procs():
        out = {}
        for q in bcdp.send('SystemInfo.getProcessInfo')['processInfo']: out[q['type']] = out.get(q['type'], 0) + q['cpuTime']
        return out
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:100]))
    def metrics():
        return {m['name']: m['value'] for m in cdp.send('Performance.getMetrics')['metrics']}
    res = {}
    def sample(label):
        pg.wait_for_timeout(1200)
        try: cdp.send('HeapProfiler.collectGarbage')
        except Exception: pass
        p0 = procs(); m0 = metrics(); s0 = pg.evaluate('window.__d && window.__d.snap()') if INSTR else None
        t0 = time.time(); pg.wait_for_timeout(int(WIN * 1000)); dt = time.time() - t0
        p1 = procs(); m1 = metrics(); s1 = pg.evaluate('window.__d && window.__d.snap()') if INSTR else None
        r = {'cpu_task_pct': round((m1['TaskDuration'] - m0['TaskDuration']) / dt * 100, 1), 'script_pct': round((m1['ScriptDuration'] - m0['ScriptDuration']) / dt * 100, 1),
             'layout_pct': round((m1['LayoutDuration'] - m0['LayoutDuration']) / dt * 100, 1), 'heap_mb': round(m1['JSHeapUsedSize'] / 1048576, 1),
             'proc_cpu_pct': {k: round((p1.get(k, 0) - p0.get(k, 0)) / dt * 100, 1) for k in p1 if k in ('browser', 'renderer', 'GPU')},
             'nodes': int(m1['Nodes']), 'listeners': int(m1['JSEventListeners']), 'recalc_per_s': round((m1['RecalcStyleCount'] - m0['RecalcStyleCount']) / dt, 1), 'layouts_per_s': round((m1['LayoutCount'] - m0['LayoutCount']) / dt, 1)}
        if INSTR:
            r['raf_total_per_s'] = round(sum(sec(0, s0, s1)[k][0] for k in sec(0, s0, s1)), 1)
            r['owners'] = sec(0, s0, s1)
            r['longtasks'] = s1['lt'] - s0['lt']; r['loaf_count'] = s1['loafN'] - s0['loafN']; r['loaf_ms'] = s1['loafSum'] - s0['loafSum']; r['loaf_max_total'] = s1['loafMax']; r['react_commits_per_s'] = round((s1['commits'] - s0['commits']) / WIN, 2); r['mutations_per_s'] = round((s1['mut'] - s0['mut']) / WIN, 1); r['shader_links_total'] = s1['links']; r['shader_link_ms_total'] = s1['linkMs']; r['io'] = s1['io']; r['ro'] = s1['ro']
            live = [c for c in s1['ctx'] if c['conn'] and not c['lost']]
            r['ctx_live'] = [f"{c['type']} {c['w']}x{c['h']} {c['o'].split('/')[-1]}" for c in live]
            r['webgpu_canvases'] = sum(1 for c in s1['ctx'] if c['type'] == 'webgpu' and c['conn'])
            r['gl_connected'] = sum(1 for c in s1['ctx'] if c['type'].startswith('webgl') and c['conn'] and not c['lost'])
            r['gl_orphaned_not_lost'] = sum(1 for c in s1['ctx'] if c['type'].startswith('webgl') and not c['conn'] and not c['lost'])
            r['gl_lost'] = sum(1 for c in s1['ctx'] if c['type'].startswith('webgl') and c['lost'])
            r['canvases_tracked'] = len(s1['ctx'])
            try:
                ev = cdp.send('Runtime.evaluate', {'expression': 'window'})['result']['objectId']; ed = cdp.send('Runtime.evaluate', {'expression': 'document'})['result']['objectId']
                from collections import Counter
                cw = Counter(l['type'] for l in cdp.send('DOMDebugger.getEventListeners', {'objectId': ev})['listeners']); cd = Counter(l['type'] for l in cdp.send('DOMDebugger.getEventListeners', {'objectId': ed})['listeners'])
                r['live_listeners'] = {'window': {k: v for k, v in cw.items() if k in ('resize', 'scroll', 'blur', 'pointermove', 'visibilitychange')}, 'document': {k: v for k, v in cd.items() if k in ('visibilitychange', 'scroll', 'pointermove', 'keydown')}}
            except Exception as e: r['live_listeners'] = str(e)[:80]
            
        res[label] = r
        print(name, label, json.dumps({k: r[k] for k in ('raf_total_per_s', 'cpu_task_pct', 'heap_mb', 'gl_connected', 'webgpu_canvases', 'proc_cpu_pct', 'loaf_count') if k in r}), flush=True)
    def scroll_to(sel_or_y):
        if isinstance(sel_or_y, str): pg.evaluate(f"document.querySelector('{sel_or_y}')?.scrollIntoView({{block:'start'}})")
        else: pg.evaluate(f'window.scrollTo(0,{sel_or_y})')
        pg.wait_for_timeout(800)
    pg.goto(BASE + '/'); pg.wait_for_timeout(10000)
    if want('hero'): sample('hero')
    if want('about'): scroll_to('#about'); sample('about')
    if want('services'): scroll_to('#services'); sample('services')
    if want('modal'):
        btn = pg.locator('button[aria-label^="Open large preview"]').first
        if btn.count():
            btn.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(2500); sample('modal_open')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(2000); sample('modal_closed')
            for i in range(5):
                btn.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(1800); pg.keyboard.press('Escape'); pg.wait_for_timeout(1500)
            sample('after_5_modal_cycles')
        else: res['modal_note'] = 'opener not found'
    if want('bottom'): pg.evaluate('window.scrollTo(0, document.body.scrollHeight)'); pg.wait_for_timeout(800); sample('bottom')
    if want('nav'):
        pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(500)
        for i in range(3):
            pg.goto(BASE + '/about'); pg.wait_for_timeout(4000); pg.goto(BASE + '/'); pg.wait_for_timeout(9000)
        sample('home_after_3_roundtrips_fullloads')
        # client-side navigation (no reload)
        pg.evaluate("document.querySelector('a[href=\"/about\"]')?.click()"); pg.wait_for_timeout(3000); sample('about_route_spa')
        pg.evaluate("document.querySelector('a[href=\"/\"]')?.click()"); pg.wait_for_timeout(5000); sample('home_after_spa_return')
        for i in range(2):
            pg.evaluate("document.querySelector('a[href=\"/about\"]')?.click()"); pg.wait_for_timeout(2500)
            pg.evaluate("document.querySelector('a[href=\"/\"]')?.click()"); pg.wait_for_timeout(4000)
        sample('home_after_3_spa_roundtrips')
    res['errors'] = errs[:3]; res['cfg'] = {k: v for k, v in cfg.items()}
    b.close(); return res
def want(k): return ONLY is None or k in ONLY
CFGS = {
  'desktop': dict(viewport={'width': 1440, 'height': 900}),
  'mobile': dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True),
  'reduced': dict(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'),
}
sel = sys.argv[sys.argv.index('--cfg') + 1].split(',') if '--cfg' in sys.argv else list(CFGS)
out = {}
with sync_playwright() as p:
    for n in sel: out[n] = run(p, CFGS[n], n)
json.dump(out, open(OUT, 'w'), indent=1)
