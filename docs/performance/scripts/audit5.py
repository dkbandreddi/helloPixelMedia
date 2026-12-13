import asyncio
from playwright.async_api import async_playwright
FR="(ms)=>new Promise(res=>{const d=[];let l=performance.now(),t=l;const f=n=>{d.push(n-l);l=n;if(n-t<ms)requestAnimationFrame(f);else res(d)};requestAnimationFrame(f)})"
def st(d):
    d=sorted(d[2:]); n=len(d); return (round(sum(d)/n,1),round(d[int(n*.95)],1),sum(1 for x in d if x>33.4),round(d[-1]))
async def procs(bc):
    r=await bc.send('SystemInfo.getProcessInfo'); return {p['type']:p['cpuTime'] for p in r['processInfo']}
async def run(b,bc,url):
    ctx=await b.new_context(viewport={"width":1440,"height":900},device_scale_factor=2); pg=await ctx.new_page()
    errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:80]))
    await pg.goto(url); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); await pg.wait_for_timeout(2500)
    await pg.evaluate("document.documentElement.style.scrollBehavior='auto'"); out=[]
    import time
    # idle GPU cost at hero
    p0=await procs(bc); t=time.time(); await pg.wait_for_timeout(3000); w=time.time()-t; p1=await procs(bc); idle_gpu=round((p1['GPU']-p0['GPU'])/w*100)
    for k in range(3):
        await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1500); fr=asyncio.ensure_future(pg.evaluate(FR,7000))
        for i in range(110): await pg.mouse.wheel(0,110); await pg.wait_for_timeout(30)
        out.append(st(await fr))
    await ctx.close(); return idle_gpu,sorted(out,key=lambda x:x[2]),errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"]); bc=await b.new_browser_cdp_session()
        print("variant (scratch build)  | idle GPU CPU% at hero | 3 wheel runs (avg ms, p95, frames>33ms, worst)")
        for n,port in (("current (dpr1.5,count1000)",4173),("dpr 1.0",4180),("count 500",4181),("dpr 1.0 + count 500",4182),("pause shards while scrolling",4183)):
            g,o,e=await run(b,bc,f"http://127.0.0.1:{port}/"); print(f"{n:30}| {g:3}% | {o} {e or ''}")
        await b.close()
asyncio.run(main())
