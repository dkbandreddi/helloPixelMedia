# usage: shoot.py BASE_URL OUT_DIR [motion]; full-page screenshots, fixed viewport/DPR, scrolled through to trigger lazy content
import sys,os
from playwright.sync_api import sync_playwright
B,OUT=sys.argv[1],sys.argv[2]; motion=sys.argv[3] if len(sys.argv)>3 else 'reduce'; os.makedirs(OUT,exist_ok=True)
R={'home':'/','about':'/about','blog':'/blog','article':'/blog/steel-group-corporate-video-storytelling','seo':'/services/seo','meta':'/services/meta-ads','video':'/services/video-production','mobile':'/services/mobile-app-development'}
errs={}
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for w in (1440,390):
        ctx=br.new_context(viewport={'width':w,'height':900},device_scale_factor=1,reduced_motion=motion,extra_http_headers={'X-Forwarded-Proto':'https'}); 
        for k,r in R.items():
            pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)[:100])); pg.on('console',lambda m:e.append('console:'+m.text[:100]) if m.type=='error' else None)
            pg.on('requestfailed',lambda q:e.append('reqfail:'+q.url[-60:]))
            pg.goto(B+r,wait_until='load'); pg.wait_for_timeout(3500)
            h=pg.evaluate('document.documentElement.scrollHeight'); y=0
            while y<h: pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(250); y+=700; h=pg.evaluate('document.documentElement.scrollHeight')
            pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(1500)
            pg.add_style_tag(content='*{caret-color:transparent!important}')
            pg.screenshot(path=f'{OUT}/{k}-{w}.png',full_page=True); errs[f'{k}-{w}']=e; pg.close()
        ctx.close()
    br.close()
import json; json.dump(errs,open(f'{OUT}/errors.json','w'),indent=1); print(OUT,'done',{k:len(v) for k,v in errs.items() if v})
