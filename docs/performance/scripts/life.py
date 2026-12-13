import asyncio, io, json, time
import numpy as np
from PIL import Image
from scipy import ndimage
from playwright.async_api import async_playwright
B="http://127.0.0.1:4190/"; A="http://127.0.0.1:4191/"
DIMS="(()=>{const c=document.querySelector('.aero-shards-canvas');return c?[c.width,c.height,c.clientWidth,c.clientHeight]:(document.querySelector('.aero-fallback-canvas')?'FALLBACK 2D canvas':null)})()"
async def load(b,url,w,h,dsf,touch=False,reduced=False,nogpu=False):
    ctx=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=dsf,has_touch=touch,is_mobile=touch,reduced_motion="reduce" if reduced else "no-preference")
    pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:80])); pg.on("console",lambda m: errs.append(m.text[:80]) if m.type=="error" else None)
    if nogpu: await pg.add_init_script("delete Navigator.prototype.gpu")
    await pg.goto(url); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); await pg.wait_for_timeout(2500); return ctx,pg,errs
def only_bg(): return "(()=>{const bg=document.querySelector('.aero-bg');document.querySelectorAll('body *').forEach(e=>{if(!bg.contains(e)&&!e.contains(bg))e.style.visibility='hidden'});document.querySelector('.aero-scrim')&&0})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        print("== shards canvas size [bufferW,bufferH,cssW,cssH] before -> after ==")
        for name,w,h,dsf,t in [("desktop DPR1",1440,900,1,False),("desktop DPR2",1440,900,2,False),("1920 DPR2",1920,1080,2,False),("2560 DPR2",2560,1300,2,False),("1280 DPR2",1280,800,2,False),("1024 DPR2",1024,768,2,False),("mobile 320 DPR2",320,640,2,True),("375 DPR3",375,812,3,True),("390 DPR3",390,844,3,True),("430 DPR3",430,932,3,True),("iPad 768 DPR2 portrait",768,1024,2,True),("iPad 820 DPR2 portrait",820,1180,2,True),("iPad 1024 DPR2 landscape",1024,768,2,True)]:
            r=[]
            for u in (B,A):
                ctx,pg,errs=await load(b,u,w,h,dsf,t); r.append((await pg.evaluate(DIMS),len(errs))); await ctx.close()
            print(f"  {name:26} {r[0][0]} -> {r[1][0]}  errs {r[0][1]}/{r[1][1]}")
        print("== resize / orientation on the AFTER build ==")
        ctx,pg,errs=await load(b,A,1440,900,2)
        for w,h in ((1000,700),(1700,950),(820,1180),(1180,820)):
            await pg.set_viewport_size({"width":w,"height":h}); await pg.wait_for_timeout(900); print(f"  viewport {w}x{h} ->",await pg.evaluate(DIMS))
        await ctx.close()
        print("== WebGPU unavailable (fallback), before / after ==")
        for n,u in (("before",B),("after",A)):
            ctx,pg,errs=await load(b,u,1440,900,2,nogpu=True); print(" ",n,await pg.evaluate(DIMS),"errs",errs[:2],"aero-bg fallback class:",await pg.evaluate("document.querySelector('.aero-bg').classList.contains('is-fallback')")); await ctx.close()
        print("== hidden tab (simulated) GPU-process CPU, after build ==")
        bc=await b.new_browser_cdp_session()
        async def procs():
            r=await bc.send('SystemInfo.getProcessInfo'); return {x['type']:x['cpuTime'] for x in r['processInfo']}
        ctx,pg,errs=await load(b,A,1440,900,2)
        async def cpu():
            p0=await procs(); t=time.time(); await pg.wait_for_timeout(3000); w=time.time()-t; p1=await procs(); return round((p1['GPU']-p0['GPU'])/w*100)
        v=await cpu(); await pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(800); h=await cpu()
        await pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(800); r=await cpu()
        print(f"  GPU-process CPU% (proxy): visible {v} | hidden {h} | resumed {r}"); await ctx.close()
        print("== visual: shards layer only, reduced-motion (static frame), before vs after ==")
        shots={}
        for name,w,h,dsf,t in [("desktop DPR1",1440,900,1,False),("desktop DPR2",1440,900,2,False),("mobile 390 DPR2",390,844,2,True),("mobile 390 DPR3",390,844,3,True),("iPad portrait 820",820,1180,2,True),("iPad landscape 1180",1180,820,2,True)]:
            im=[]
            for u in (B,A):
                ctx,pg,_=await load(b,u,w,h,dsf,t,reduced=True); await pg.evaluate(only_bg()); await pg.wait_for_timeout(300); im.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')); await ctx.close()
            a0,a1=[np.asarray(i,dtype=np.float32) for i in im]; g0,g1=[x.mean(2) for x in (a0,a1)]
            lap=lambda g: float(ndimage.laplace(g).var())
            print(f"  {name:22} mean|diff|={np.abs(a0-a1).mean():.2f}/255  mean RGB before={a0.mean((0,1)).round(1).tolist()} after={a1.mean((0,1)).round(1).tolist()}  edge-sharpness(Laplacian var) before={lap(g0):.1f} after={lap(g1):.1f} ({lap(g1)/lap(g0)*100:.0f}%)")
            shots[name]=im
        for k in ("desktop DPR2","desktop DPR1"):
            bf,af=shots[k]; W,H=bf.size; cw,ch=W//3,H//3; box=(W//2-cw//2,H//2-ch//2,W//2+cw//2,H//2+ch//2)
            M=Image.new('RGB',(cw*2+10,ch),(255,255,255)); M.paste(bf.crop(box),(0,0)); M.paste(af.crop(box),(cw+10,0)); M.save(f"phase1/visual-{k.replace(' ','_')}-before_left-after_right.png")
        # full page hero at DPR2 for text readability
        for n,u in (("before",B),("after",A)):
            ctx,pg,_=await load(b,u,1440,900,2,reduced=True); await pg.screenshot(path=f"phase1/hero-{n}.png"); await ctx.close()
        await b.close()
asyncio.run(main())
