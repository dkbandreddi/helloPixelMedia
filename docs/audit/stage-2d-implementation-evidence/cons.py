import sys,json
from playwright.sync_api import sync_playwright
B=sys.argv[1]
R=['/','/services','/services/seo','/services/social-media-marketing','/services/web-development','/services/google-ads','/services/meta-ads','/services/google-business-profile-management','/services/mobile-app-development','/services/video-production','/services/tv-commercials-digital-ads','/about','/blog','/blog/osj-aesthetic-solutions-social-media-marketing','/blog/steel-group-corporate-video-storytelling','/blog/future-kart-solutions-ecommerce-brand-storytelling','/blog/why-social-media-marketing-is-important-2027']
res={}
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);ctx=br.new_context(viewport={'width':1440,'height':900},extra_http_headers={'X-Forwarded-Proto':'https'})
    for r in R:
        pg=ctx.new_page();e=[];pg.on('pageerror',lambda x:e.append('pageerror:'+str(x)[:100]));pg.on('console',lambda m:e.append('console:'+m.text[:100]) if m.type in('error',) else None)
        pg.on('requestfailed',lambda q:e.append('reqfail:'+q.url[-60:]));pg.on('response',lambda q:e.append(f'{q.status}:'+q.url[-60:]) if q.status>=400 else None)
        pg.goto(B+r,wait_until='load');pg.wait_for_timeout(5000);pg.mouse.wheel(0,3000);pg.wait_for_timeout(1500)
        res[r]=dict(h1=pg.locator('h1').count(),errors=e);pg.close()
    br.close()
json.dump(res,open(sys.argv[2],'w'),indent=1)
print(sum(len(v['errors']) for v in res.values()),'errors;',[ (k,v['errors'][:2]) for k,v in res.items() if v['errors']][:6],'h1!=1:',[k for k,v in res.items() if v['h1']!=1])
