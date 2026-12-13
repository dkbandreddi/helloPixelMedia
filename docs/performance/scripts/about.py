import asyncio, io, time, json
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
U="http://127.0.0.1:4173/"
async def shot(pg):
    el=await pg.query_selector('.about-sculpture'); b=await el.screenshot()
    return np.asarray(Image.open(io.BytesIO(b)).convert('L').resize((240,120)),dtype=np.float32)
def corr(a,b):
    a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/(np.sqrt((a*a).sum()*(b*b).sum())+1e-6))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        pg=await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); errs=[]
        pg.on("pageerror",lambda e: errs.append(str(e)[:100])); pg.on("console",lambda m: errs.append(m.text[:100]) if m.type=="error" else None)
        await pg.goto(U); await pg.wait_for_function("!document.getElementById('preloader')",timeout=20000); await pg.wait_for_timeout(1500)
        await pg.add_style_tag(content="canvas:not(.about-canvas){visibility:hidden!important}.about-surface,.about-spot{display:none!important}.about-panel{background:#000!important;border-color:transparent!important;box-shadow:none!important}.about-sculpture{background:#000}.about-panel::before,.about-panel::after{display:none!important}")
        print("mode:",await pg.evaluate("document.getElementById('about').dataset.motion"),"about height/vh:",await pg.evaluate("document.getElementById('about').offsetHeight/innerHeight"))
        # reference: header nav -> About, wait for arrival; this must be the assembled hold
        t0=time.time(); await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(1800)
        ref=await shot(pg)
        series=[]
        for i in range(8):
            series.append((round(time.time()-t0,1),round(corr(ref,await shot(pg)),2))); await pg.wait_for_timeout(300)
        print("after header nav (every ~0.3s):",series)
        # scroll while assembled: should not change particles (compare same element)
        await pg.mouse.move(100,500); await pg.mouse.wheel(0,250); await pg.wait_for_timeout(700); c1=corr(ref,await shot(pg))
        await pg.mouse.wheel(0,-250); await pg.wait_for_timeout(700); c2=corr(ref,await shot(pg))
        print("corr after scroll down/up while holding:",round(c1,2),round(c2,2))
        # free-run 38s (3+ cycles) sampling every 1s
        await pg.evaluate("document.getElementById('about').scrollIntoView({behavior:'instant'})"); await pg.wait_for_timeout(500)
        s=[]; t0=time.time()
        while time.time()-t0<38:
            s.append((round(time.time()-t0,1),round(corr(ref,await shot(pg)),2)))
        import itertools
        print("free-run samples:",len(s)); 
        # transitions: print runs of assembled(>0.8)/dispersed(<0.35)/between
        lab=lambda c:'A' if c>0.8 else ('D' if c<0.35 else '~')
        runs=[(k,round(next(t for t,c in s if True),1)) for k,_ in []]
        out=[];cur=None
        for t,c in s:
            l=lab(c)
            if l!=cur: out.append((l,t)); cur=l
        print("phase starts (A=assembled,D=dispersed,~=moving):",out)
        print("min/max corr:",min(c for _,c in s),max(c for _,c in s))
        # from Reviews
        await pg.click('#nav-links a[href="#reviews"]'); await pg.wait_for_timeout(2800)
        await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(2600)
        print("from Reviews, corr at arrival+:",[round(corr(ref,await shot(pg)),2) for _ in range(3)])
        # repeat nav
        await pg.click('#nav-links a[href="#hero"]'); await pg.wait_for_timeout(2500)
        await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(2600)
        print("repeat nav corr:",round(corr(ref,await shot(pg)),2))
        # cursor repulsion: move over logo and compare
        bb=await (await pg.query_selector('.about-sculpture')).bounding_box()
        base=await shot(pg); await pg.mouse.move(bb['x']+bb['width']*.75,bb['y']+bb['height']*.55,steps=5); await pg.wait_for_timeout(900)
        print("cursor changes image (corr to no-cursor):",round(corr(base,await shot(pg)),3))
        await pg.screenshot(path="about-hold.png")
        print("errors:",errs[:5])
        await b.close()
asyncio.run(main())
