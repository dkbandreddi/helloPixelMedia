import asyncio, json, time, re, collections
from playwright.async_api import async_playwright
URL="http://127.0.0.1:4173/"
INIT="""window.__c={};const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(f){const s=(new Error().stack||'').split('\\n')[2]||'?';const k=(s.match(/assets\\/([^:)]+:\\d+)/)||s.match(/([^\\/]+:\\d+):\\d+\\)?$/)||[s])[1];window.__c[k]=(window.__c[k]||0)+1;return raf.call(window,f)}"""
FR="(ms)=>new Promise(res=>{const d=[];let l=performance.now(),t=l;const f=n=>{d.push(n-l);l=n;if(n-t<ms)requestAnimationFrame(f);else res(d)};requestAnimationFrame(f)})"
def st(d):
    d=sorted(d[2:]); n=len(d); return dict(avg=round(sum(d)/n,1),p95=round(d[int(n*.95)],1),gt33=sum(1 for x in d if x>33.4),worst=round(d[-1]))
VAR={
 "baseline":"",
 "no backdrop-filter":"*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
 "aero shards canvas hidden":".aero-shards-canvas,.aero-shards{display:none!important}",
 "earth+about canvases hidden":"canvas.on,.about-canvas{display:none!important}",
 "all canvases hidden":"canvas{display:none!important}",
 "all canvases + backdrop off":"canvas{display:none!important}*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
}
async def run(b,css):
    ctx=await b.new_context(viewport={"width":1440,"height":900},device_scale_factor=2); pg=await ctx.new_page(); await pg.add_init_script(INIT)
    await pg.goto(URL); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); await pg.wait_for_timeout(2500)
    if css: await pg.add_style_tag(content=css)
    await pg.evaluate("document.documentElement.style.scrollBehavior='auto'")
    res=[]
    for k in range(2):
        await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1500)
        fr=asyncio.ensure_future(pg.evaluate(FR,7000))
        for i in range(110): await pg.mouse.wheel(0,110); await pg.wait_for_timeout(30)
        res.append(st(await fr))
    await ctx.close(); return sorted(res,key=lambda x:x['gt33'])[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        # rAF callers per section
        ctx=await b.new_context(viewport={"width":1440,"height":900},device_scale_factor=2); pg=await ctx.new_page(); await pg.add_init_script(INIT)
        await pg.goto(URL); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); await pg.wait_for_timeout(2500); await pg.evaluate("document.documentElement.style.scrollBehavior='auto'")
        for s in ['about','services','process','clients','reviews','blogs','contact','hero']: await pg.evaluate(f"document.getElementById('{s}').scrollIntoView()"); await pg.wait_for_timeout(900)
        print("rAF requests/s by call site (prod build chunk:line):")
        for s in ['hero','about','services','process','clients','reviews','blogs','contact']:
            await pg.evaluate(f"document.getElementById('{s}').scrollIntoView()"); await pg.wait_for_timeout(1200)
            await pg.evaluate("window.__c={}"); await pg.wait_for_timeout(3000); c=await pg.evaluate("window.__c")
            print(f"  {s:9}",{k:round(v/3) for k,v in sorted(c.items(),key=lambda x:-x[1]) if v>=15})
        await ctx.close()
        print("\nwheel-scroll experiment (DPR 2, prod): variant -> avg ms / p95 / frames>33ms / worst")
        for name,css in VAR.items(): print(f"  {name:30}",await run(b,css))
        await b.close()
asyncio.run(main())
