import asyncio, io
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
ONLY="(()=>{const bg=document.querySelector('.aero-bg');document.querySelectorAll('body *').forEach(e=>{if(!bg.contains(e)&&!e.contains(bg))e.style.visibility='hidden'})})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"]); pg=await (await b.new_context(viewport={"width":1440,"height":900},device_scale_factor=2)).new_page()
        await pg.goto("http://127.0.0.1:4173/"); await pg.wait_for_function("!document.getElementById('preloader')",timeout=30000); await pg.wait_for_timeout(2500)
        await pg.evaluate("document.documentElement.style.scrollBehavior='auto'"); await pg.evaluate(ONLY)
        async def sh(): return np.asarray(Image.open(io.BytesIO(await pg.screenshot(clip={"x":0,"y":0,"width":1440,"height":900}))).convert('L'),dtype=np.float32)
        a=await sh()
        for i in range(10): await pg.mouse.wheel(0,110); await pg.wait_for_timeout(30)
        c=await sh(); 
        for i in range(10): await pg.mouse.wheel(0,110); await pg.wait_for_timeout(30)
        d=await sh()
        print("shards layer changes while scrolling (mean |diff| between frames 0.5s apart):",round(float(np.abs(a-c).mean()),2),round(float(np.abs(c-d).mean()),2),"(0 would mean frozen)")
        await b.close()
        w=await p.webkit.launch(); ctx=await w.new_context(viewport={"width":1440,"height":900},device_scale_factor=2); wp=await ctx.new_page(); errs=[]
        wp.on("pageerror",lambda e: errs.append(str(e)[:80])); wp.on("console",lambda m: errs.append(m.text[:80]) if m.type=="error" else None)
        await wp.goto("http://127.0.0.1:4173/"); await wp.wait_for_function("!document.getElementById('preloader')",timeout=40000); await wp.wait_for_timeout(2500)
        print("WebKit (Playwright build): webgpu in navigator:",await wp.evaluate("'gpu' in navigator"),"| shards path:",await wp.evaluate("document.querySelector('.aero-shards-canvas')?'WebGPU canvas '+document.querySelector('.aero-shards-canvas').width+'x'+document.querySelector('.aero-shards-canvas').height:(document.querySelector('.aero-fallback-canvas')?'2D fallback':'none')"),"| overflowX:",await wp.evaluate("document.documentElement.scrollWidth>innerWidth"),"| errors:",errs[:3])
        await w.close()
asyncio.run(main())
