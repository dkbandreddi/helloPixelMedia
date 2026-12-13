import asyncio, re
from playwright.async_api import async_playwright
URL="http://127.0.0.1:4173/"
FR="(ms)=>new Promise(res=>{const d=[];let l=performance.now(),t=l;const f=n=>{d.push(n-l);l=n;if(n-t<ms)requestAnimationFrame(f);else res(d)};requestAnimationFrame(f)})"
def st(d):
    d=sorted(d[2:]); n=len(d); return (round(sum(d)/n,1),round(d[int(n*.95)],1),sum(1 for x in d if x>33.4),round(d[-1]))
VAR=[("baseline DPR2","",2,False),("baseline DPR1","",1,False),
 ("DPR2: .aero-shards display:none","div.aero-shards,.aero-shards{display:none!important}",2,False),
 ("DPR2: canvas display:none only",".aero-shards-canvas{display:none!important}",2,False),
 ("DPR2: .aero-scrim display:none",".aero-scrim{display:none!important}",2,False),
 ("DPR2: Aero chunk blocked (2D fallback)","",2,True)]
async def run(b,css,dsf,block):
    ctx=await b.new_context(viewport={"width":1440,"height":900},device_scale_factor=dsf); pg=await ctx.new_page()
    if block: await pg.route(re.compile(r".*/AeroShards-.*\.js"),lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); await pg.wait_for_timeout(2500)
    if css: await pg.add_style_tag(content=css)
    await pg.evaluate("document.documentElement.style.scrollBehavior='auto'"); out=[]
    for k in range(3):
        await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1500); fr=asyncio.ensure_future(pg.evaluate(FR,7000))
        for i in range(110): await pg.mouse.wheel(0,110); await pg.wait_for_timeout(30)
        out.append(st(await fr))
    await ctx.close(); return sorted(out,key=lambda x:x[2])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        print("variant -> three runs of (avg ms, p95, frames>33ms, worst ms), sorted by jank")
        for n,css,d,bl in VAR: print(f"{n:42}",await run(b,css,d,bl))
        await b.close()
asyncio.run(main())
