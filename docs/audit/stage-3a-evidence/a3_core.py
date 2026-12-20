# Stage 3A core acceptance: preloader, keyboard card activation, navigation, console. usage: a3_core.py BROWSER BASE OUT.json
import sys,json,time
from playwright.sync_api import sync_playwright
BR,B,OUT=sys.argv[1],sys.argv[2],sys.argv[3]
R={}
def log(k,v): R[k]=v; print(k,json.dumps(v)[:260],flush=True)
CARDS=['/services/google-ads','/services/web-development','/services/meta-ads','/services/social-media-marketing','/services/video-production','/services/tv-commercials-digital-ads','/services/mobile-app-development','/services/google-business-profile-management']
with sync_playwright() as pw:
    br=getattr(pw,BR).launch(**({'args':['--use-gl=swiftshader','--enable-unsafe-swiftshader']} if BR=='chromium' else {}))
    # 1. preloader, motion on, fresh context
    ctx=br.new_context(viewport={'width':1440,'height':900},extra_http_headers={'X-Forwarded-Proto':'https'}); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:100])); pg.on('console',lambda m:errs.append('c:'+m.text[:100]) if m.type=='error' else None)
    t0=time.time(); pg.goto(B+'/',wait_until='commit')
    seen=False
    for _ in range(40):
        if pg.evaluate("!!document.getElementById('preloader')"): seen=True;break
        pg.wait_for_timeout(50)
    gone=None
    for i in range(160):
        if not pg.evaluate("!!document.getElementById('preloader')"): gone=round(time.time()-t0,1);break
        pg.wait_for_timeout(100)
    pg.wait_for_timeout(500)
    st=pg.evaluate("({seen:sessionStorage.getItem('hpm-seen'),cls:document.documentElement.className,scroll:document.documentElement.scrollHeight>1000,hdr:!!document.querySelector('header')})")
    log('preloader_first',dict(shown=seen,removed_after_s=gone,**st,errors=errs[:3]))
    pg.reload(wait_until='load'); pg.wait_for_timeout(800)
    log('preloader_reload_same_tab',dict(present=pg.evaluate("!!document.getElementById('preloader')"),cls=pg.evaluate("document.documentElement.className")))
    ctx.close()
    ctx=br.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce'); pg=ctx.new_page(); pg.goto(B+'/',wait_until='load'); pg.wait_for_timeout(1500)
    log('preloader_reduced_motion',dict(present=pg.evaluate("!!document.getElementById('preloader')"),cls=pg.evaluate("document.documentElement.className")))
    ctx.close()
    ctx=br.new_context(viewport={'width':1440,'height':900},java_script_enabled=False); pg=ctx.new_page(); pg.goto(B+'/',wait_until='load'); pg.wait_for_timeout(800)
    log('no_js',dict(h1=pg.locator('h1').count(),preloader_visible=pg.evaluate("(()=>{const p=document.getElementById('preloader');return !!p&&getComputedStyle(p).display!=='none'})()"),words=len(pg.inner_text('body').split())))
    ctx.close()
    # 2. cards: Space and Enter on real focus
    ctx=br.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce',extra_http_headers={'X-Forwarded-Proto':'https'}); res={}
    for r in CARDS:
        pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)[:80])); pg.goto(B+r,wait_until='load'); pg.wait_for_timeout(2500)
        btns=pg.locator('button[aria-expanded][aria-controls]:visible')
        # only the deliverable-card buttons (id ends with b<no>)
        cand=pg.locator('button.as-btn[aria-expanded], .as-card button[aria-expanded]')
        n=cand.count(); out=dict(cards=n)
        if n:
            b=cand.first; b.scroll_into_view_if_needed(); b.focus()
            def st(): return b.get_attribute('aria-expanded')
            s0=st(); pg.keyboard.press('Space'); pg.wait_for_timeout(400); s1=st(); pg.keyboard.press('Space'); pg.wait_for_timeout(400); s2=st()
            pg.keyboard.press('Enter'); pg.wait_for_timeout(400); s3=st(); pg.keyboard.press('Enter'); pg.wait_for_timeout(400); s4=st()
            out.update(space=(s0,s1,s2),enter=(s2,s3,s4),space_ok=(s0=='false' and s1=='true' and s2=='false'),enter_ok=(s3=='true' and s4=='false'),focus_kept=pg.evaluate("document.activeElement===arguments[0]" if False else "document.activeElement&&document.activeElement.hasAttribute('aria-expanded')"))
            # panel hidden when closed?
            pid=b.get_attribute('aria-controls'); out['panel_aria_hidden_or_inert_closed']=pg.evaluate("(id)=>{const p=document.getElementById(id);const cs=getComputedStyle(p);return {vis:cs.visibility,h:p.getBoundingClientRect().height,inert:p.inert,ah:p.getAttribute('aria-hidden')}}",pid)
        out['errors']=e[:2]; res[r]=out; pg.close()
    log('cards',res); ctx.close()
    # 3. navigation
    ctx=br.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce',extra_http_headers={'X-Forwarded-Proto':'https'}); pg=ctx.new_page(); pg.goto(B+'/',wait_until='load'); pg.wait_for_timeout(2500); nav={}
    for lab in ['Home','About','Services','Process','Clients','Reviews','Blogs','Contact']:
        try:
            pg.goto(B+'/',wait_until='load'); pg.wait_for_timeout(1800)
            l=pg.locator('.links > li > a',has_text=lab).first; href=l.get_attribute('href'); l.click(timeout=3000); pg.wait_for_timeout(1400)
            tgt=href if href and href.startswith('#') else None
            nav[lab]=dict(href=href,url=pg.url.replace(B,''),top=pg.evaluate("(s)=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top):null}",tgt) if tgt else None)
        except Exception as ex: nav[lab]='ERR '+str(ex)[:60]
    log('home_anchor_tops_px',nav)
    for path in ['/about','/blog','/services/seo','/this-does-not-exist']:
        pg.goto(B+path,wait_until='load'); pg.wait_for_timeout(1200); nav[path]=dict(h1=pg.locator('h1').first.inner_text()[:40],title=pg.title()[:50])
    pg.goto(B+'/services/seo',wait_until='load'); pg.wait_for_timeout(800); pg.goto(B+'/about',wait_until='load'); pg.go_back(); pg.wait_for_timeout(800); nav['back']=pg.url.replace(B,'')
    pg.go_forward(); pg.wait_for_timeout(800); nav['forward']=pg.url.replace(B,'')
    log('routes',nav); br.close()
json.dump(R,open(OUT,'w'),indent=1)
