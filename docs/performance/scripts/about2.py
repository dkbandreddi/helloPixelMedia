import asyncio, io, time
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
async def shot(pg):
    el=await pg.query_selector('.about-sculpture'); return Image.open(io.BytesIO(await el.screenshot())).convert('RGB')
def g(im): return np.asarray(im.convert('L').resize((240,120)),dtype=np.float32)
def corr(a,b):
    a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/(np.sqrt((a*a).sum()*(b*b).sum())+1e-6))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        pg=await (await b.new_context(viewport={"width":1440,"height":900})).new_page()
        await pg.goto("http://127.0.0.1:4173/"); await pg.wait_for_function("!document.getElementById('preloader')",timeout=20000); await pg.wait_for_timeout(1000)
        await pg.add_style_tag(content="canvas:not(.about-canvas){visibility:hidden!important}.about-surface,.about-spot{display:none!important}.about-panel{background:#000!important;border-color:transparent!important;box-shadow:none!important}.about-sculpture{background:#000}.about-panel::before,.about-panel::after{display:none!important}")
        await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(1800); ref=g(await shot(pg))
        # scrolling during the run: the 12s period must hold
        s=[]; t0=time.time(); nxt=0; dirn=1
        while time.time()-t0<30:
            if time.time()-t0>nxt: await pg.mouse.wheel(0,300*dirn); dirn*=-1; nxt+=1.0
            s.append((round(time.time()-t0,1),round(corr(ref,g(await shot(pg))),2)))
        out=[];cur=None
        for t,c in s:
            l='A' if c>0.8 else ('D' if c<0.35 else '~')
            if l!=cur: out.append((l,t)); cur=l
        print("with constant scrolling, phase starts:",out)
        # montage over one cycle
        await pg.evaluate("scrollTo(0,0)"); await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(1500)
        frames=[]; t0=time.time()
        for k in range(8):
            frames.append(await shot(pg)); await pg.wait_for_timeout(max(0,1500*(k+1)-(time.time()-t0)*1000))
        w,h=frames[0].size; M=Image.new('RGB',(w*2//2,h*4//2*1)); 
        W=w//2;H=h//2; M=Image.new('RGB',(W*4,H*2))
        for i,f in enumerate(frames): M.paste(f.resize((W,H)),((i%4)*W,(i//4)*H))
        M.save("about-montage.png"); print("saved")
        await b.close()
asyncio.run(main())
