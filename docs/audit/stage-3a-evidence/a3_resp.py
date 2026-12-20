import json,sys
from playwright.sync_api import sync_playwright
B='http://localhost:4301'
R=['/','/services','/services/seo','/services/social-media-marketing','/services/web-development','/services/google-ads','/services/meta-ads','/services/google-business-profile-management','/services/mobile-app-development','/services/video-production','/services/tv-commercials-digital-ads','/about','/blog','/blog/osj-aesthetic-solutions-social-media-marketing','/blog/steel-group-corporate-video-storytelling','/blog/future-kart-solutions-ecommerce-brand-storytelling','/blog/why-social-media-marketing-is-important-2027']
W=[320,390,768,1024,1440,1920]; over={}; errs={}
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for w in W:
        ctx=br.new_context(viewport={'width':w,'height':900},reduced_motion='reduce',extra_http_headers={'X-Forwarded-Proto':'https'})
        for r in R:
            pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)[:80])); pg.on('console',lambda m:e.append('c:'+m.text[:80]) if m.type=='error' else None)
            pg.goto(B+r,wait_until='load'); pg.wait_for_timeout(1800)
            h=pg.evaluate("document.documentElement.scrollHeight"); y=0
            while y<h: pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(60); y+=900
            d=pg.evaluate("(()=>{const de=document.documentElement;const vw=de.clientWidth;const bad=[...document.body.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>vw+1&&getComputedStyle(e).position!=='fixed'&&!e.closest('[aria-hidden=true],canvas,svg')}).slice(0,3).map(e=>e.tagName+'.'+String(e.className).slice(0,30));return {sw:de.scrollWidth,vw,bad}})()")
            if d['sw']>d['vw']+1: over[f'{w}{r}']=d
            if e: errs[f'{w}{r}']=e[:2]
            pg.close()
        ctx.close()
    br.close()
print('overflow cases',len(over)); [print(k,v) for k,v in list(over.items())[:12]]; print('errors',errs)
json.dump(dict(over=over,errs=errs),open('a3-resp.json','w'),indent=1)
