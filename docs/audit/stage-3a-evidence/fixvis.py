# usage: fixvis.py BASE OUTDIR  -> full-page homepage screenshots (reduced motion, DPR1) + accessible-name dump + focus screenshots of affected controls
import sys,os,json
from playwright.sync_api import sync_playwright
B,OUT=sys.argv[1],sys.argv[2];os.makedirs(OUT,exist_ok=True);names={}
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for w in (1440,390):
        ctx=br.new_context(viewport={'width':w,'height':900},device_scale_factor=1,reduced_motion='reduce');pg=ctx.new_page();pg.goto(B+'/',wait_until='load');pg.wait_for_timeout(3500)
        h=pg.evaluate('document.documentElement.scrollHeight');y=0
        while y<h: pg.evaluate(f'window.scrollTo(0,{y})');pg.wait_for_timeout(250);y+=700
        pg.evaluate('window.scrollTo(0,0)');pg.wait_for_timeout(1200)
        pg.screenshot(path=f'{OUT}/home-{w}.png',full_page=True)
        # affected controls: accessible names via CDP
        cdp=ctx.new_cdp_session(pg);
        sels=['.svc-card[role=button]','.rv-hit','.ct-card']
        res=[]
        for s in sels:
            for i in range(pg.locator(s).count()):
                el=pg.locator(s).nth(i).element_handle()
                node=cdp.send('DOM.describeNode',{'objectId':cdp.send('Runtime.evaluate',{'expression':'0'}).get('result',{}).get('objectId')} ) if False else None
                nm=pg.evaluate("""async(e)=>{return e.getAttribute('aria-label')||null}""",el)
                res.append((s,i,nm))
        # use aria snapshot for computed names
        snap={}
        for s in sels:
            snap[s]=[pg.locator(s).nth(i).aria_snapshot() for i in range(pg.locator(s).count())]
        names[w]=snap
        # keyboard focus screenshots of first of each
        for s,tag in (('.svc-card[role=button]','svc'),('.rv-hit','rv'),('.ct-card','ct')):
            el=pg.locator(s).first; el.scroll_into_view_if_needed(); pg.wait_for_timeout(500); el.focus(); pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Tab'); pg.wait_for_timeout(500)
            pg.screenshot(path=f'{OUT}/focus-{tag}-{w}.png')
        ctx.close()
    br.close()
json.dump(names,open(f'{OUT}/names.json','w'),indent=1);print('done')
