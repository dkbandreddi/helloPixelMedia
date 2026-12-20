# Records every same-origin URL requested while visiting all routes with scroll + interactions, in several browser modes.
# usage: crawl_requests.py BASE OUT.json
import sys,json,re
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
B,OUT=sys.argv[1],sys.argv[2]
ROUTES=['/','/services','/services/seo','/services/social-media-marketing','/services/web-development','/services/google-ads','/services/meta-ads','/services/google-business-profile-management','/services/mobile-app-development','/services/video-production','/services/tv-commercials-digital-ads','/about','/blog','/blog/osj-aesthetic-solutions-social-media-marketing','/blog/steel-group-corporate-video-storytelling','/blog/future-kart-solutions-ecommerce-brand-storytelling','/blog/why-social-media-marketing-is-important-2027','/nope']
MODES=[('chromium','desktop',dict(viewport={'width':1440,'height':900}),False,[]),
       ('chromium','mobile',dict(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True),False,[]),
       ('chromium','reduced',dict(viewport={'width':1440,'height':900},reduced_motion='reduce'),False,[]),
       ('chromium','nowebgl',dict(viewport={'width':1440,'height':900}),False,['--disable-3d-apis','--disable-gpu']),
       ('webkit','desktop',dict(viewport={'width':1440,'height':900}),False,[]),
       ('firefox','desktop',dict(viewport={'width':1440,'height':900}),False,[])]
res={}
def interact(pg,r):
    for sel in ['.nav-toggle','.sv-nav-toggle']:
        try:
            if pg.locator(sel).first.is_visible(): pg.locator(sel).first.click(timeout=800); pg.wait_for_timeout(400); pg.keyboard.press('Escape')
        except Exception: pass
    for sel in ['.svc-card[role=button]','.rv-hit','button.ct-card','.as-btn','.bl-share button']:
        try:
            el=pg.locator(sel).first
            if el.count():
                el.scroll_into_view_if_needed(timeout=1500); pg.wait_for_timeout(300); el.click(timeout=1500); pg.wait_for_timeout(900); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        except Exception: pass
with sync_playwright() as pw:
    for eng,name,opts,_,args in MODES:
        key=f'{eng}-{name}'; seen={}
        br=getattr(pw,eng).launch(**({'args':['--use-gl=swiftshader','--enable-unsafe-swiftshader']+args} if eng=='chromium' else {}))
        ctx=br.new_context(extra_http_headers={'X-Forwarded-Proto':'https'},**opts)
        ctx.on('response',lambda s:seen.__setitem__(urlparse(s.url).path,[s.status,int(s.headers.get('content-length',0) or 0)]) if urlparse(s.url).netloc==urlparse(B).netloc else None)
        ext=set(); ctx.on('request',lambda q:ext.add(urlparse(q.url).netloc) if urlparse(q.url).netloc!=urlparse(B).netloc else None)
        for r in ROUTES:
            pg=ctx.new_page()
            try:
                pg.goto(B+r,wait_until='load'); pg.wait_for_timeout(3500)
                h=pg.evaluate('document.documentElement.scrollHeight');y=0
                while y<h: pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(120); y+=600
                interact(pg,r); pg.hover('body',position={'x':10,'y':10}) if False else None
            except Exception as e: print(key,r,'ERR',str(e)[:60])
            pg.close()
        res[key]=dict(urls=seen,external=sorted(ext)); print(key,len(seen),'urls; external',sorted(ext),flush=True); br.close()
json.dump(res,open(OUT,'w'),indent=1)
