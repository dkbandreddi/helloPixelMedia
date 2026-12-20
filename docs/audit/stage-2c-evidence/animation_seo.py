# Is the primary content in the DOM for a crawler-like renderer: JS on, WebGL/GPU disabled, no scrolling, no pointer, motion NOT reduced (default).
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; HDR = {'X-Forwarded-Proto': 'https'}
JS = """() => { const root=document.getElementById('root'); const all=root.innerText.split(/\\s+/).filter(Boolean).length; const tc=root.textContent.split(/\\s+/).filter(Boolean).length;
 let hidden=0, zero=0; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let n; while(n=w.nextNode()){ const t=n.textContent.trim(); if(!t) continue; const el=n.parentElement; const cs=getComputedStyle(el);
   let e=el,op=1,hid=false; while(e&&e!==root){const c=getComputedStyle(e); op*=parseFloat(c.opacity); if(c.display==='none'||c.visibility==='hidden') hid=true; e=e.parentElement;} const wc=t.split(/\\s+/).length; if(hid) hidden+=wc; else if(op<0.05) zero+=wc; }
 return {h1:[...document.querySelectorAll('h1')].map(h=>h.textContent.trim().slice(0,80)), h2:document.querySelectorAll('h2').length, textContentWords:tc, innerTextWords:all, wordsDisplayNoneOrHidden:hidden, wordsOpacityZero:zero, preloaderPresent:!!document.getElementById('preloader'), htmlClass:document.documentElement.className, canvases:document.querySelectorAll('canvas').length}; }"""
out = {}
with sync_playwright() as p:
    for label, args, kw in [('default', [], {}), ('no-webgl-no-gpu', ['--disable-gpu', '--disable-webgl', '--disable-webgl2', '--disable-3d-apis'], {}), ('no-webgl+reduced-motion', ['--disable-gpu', '--disable-webgl', '--disable-webgl2', '--disable-3d-apis'], {'reduced_motion': 'reduce'})]:
        br = p.chromium.launch(args=args)
        for path in ['/', '/services', '/services/seo', '/services/google-ads', '/blog/why-social-media-marketing-is-important-2027']:
            ctx = br.new_context(viewport={'width': 1024, 'height': 768}, extra_http_headers=HDR, **kw); pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:100]))
            pg.goto(BASE + path, wait_until='load'); r = {}
            for t in (1500, 6000):
                pg.wait_for_timeout(t if t == 1500 else t - 1500); r[f't{t}'] = pg.evaluate(JS)
            r['pageerrors'] = errs[:3]; out[f'{label} {path}'] = r; ctx.close()
        br.close()
json.dump(out, open(sys.argv[2], 'w'), indent=1)
for k, v in out.items():
    a, b = v['t1500'], v['t6000']; print(f"{k:<70} t1.5s words={a['innerTextWords']:>5} preloader={a['preloaderPresent']!s:<5} | t6s words={b['innerTextWords']:>5} hidden={b['wordsDisplayNoneOrHidden']:>4} opacity0={b['wordsOpacityZero']:>4} h1={b['h1'][:1]} canvases={b['canvases']} errs={len(v['pageerrors'])}")
