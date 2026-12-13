import asyncio,sys,json
from playwright.async_api import async_playwright
SEC=[("about","#about",".about-panel"),("services","#services",".svc-panel"),("process","#process",".proc-panel"),("clients","#clients",".clients-panel"),("reviews","#reviews",".reviews-panel"),("blogs","#blogs",".sec-head"),("contact","#contact",".closing .wrap")]
VPS=[(320,640),(375,667),(390,844),(430,932),(768,1024),(820,1180),(1024,768),(1280,800),(1440,900),(1920,1080),(1180,820),(844,390)]
async def settle(pg):
    last=-1;n=0
    for _ in range(80):
        y=await pg.evaluate("scrollY")
        if y==last: n+=1
        else: n=0; last=y
        if n>=8: break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(600)
async def link(pg,href):
    ok=await pg.evaluate(f"(()=>{{const l=document.querySelector('#nav-links a[href=\"{href}\"]');return l&&l.offsetParent!==null}})()")
    if not ok:
        await pg.click(".nav-toggle"); await pg.wait_for_timeout(300)
    await pg.click(f'#nav-links a[href="{href}"]')
async def meas(pg,sel):
    return await pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}');if(!e)return null;return Math.round(e.getBoundingClientRect().top-document.getElementById('nav').getBoundingClientRect().bottom)}})()")
async def main():
    full = len(sys.argv)>1
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        for (w,h) in VPS if full else [(1440,900),(2000,1250),(390,844)]:
            mobile=w<900
            ctx=await b.new_context(viewport={"width":w,"height":h},is_mobile=mobile,has_touch=mobile); pg=await ctx.new_page()
            await pg.goto("http://127.0.0.1:5173/"); await pg.wait_for_function("!document.getElementById('preloader')",timeout=15000); await pg.wait_for_timeout(1500)
            ref=None; rows=[]
            order=[0,1,2,3,4,5,6, 4,3,2,1,0, 2,0,4,1]   # downward, then upward, then jumpy
            for i in order:
                name,href,sel=SEC[i]
                await link(pg,href); await settle(pg)
                c=await meas(pg,sel)
                if name=="about" and ref is None: ref=c
                rows.append((name,c))
            print(w,h,"ref(about)=",ref,[f"{n}:{c}" for n,c in rows])
            await ctx.close()
        await b.close()
asyncio.run(main())
