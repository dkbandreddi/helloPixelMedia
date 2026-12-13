import asyncio, sys, json, time
from playwright.async_api import async_playwright
URL=sys.argv[1]; TAG=sys.argv[2]; SECTIONS=len(sys.argv)>3
INIT="""window.__r=0;const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(f){window.__r++;return raf.call(window,f)};
window.__lt=0;try{new PerformanceObserver(l=>{window.__lt+=l.getEntries().length}).observe({type:'longtask',buffered:true})}catch(e){}"""
FR="(ms)=>new Promise(res=>{const d=[];let l=performance.now(),t=l;const f=n=>{d.push(n-l);l=n;if(n-t<ms)requestAnimationFrame(f);else res(d)};requestAnimationFrame(f)})"
def st(d):
    d=sorted(d[2:]); n=len(d); return dict(n=n,avg=round(sum(d)/n,1),p95=round(d[int(n*.95)],1),p99=round(d[min(n-1,int(n*.99))],1),max=round(d[-1],1),gt20=sum(1 for x in d if x>20),gt33=sum(1 for x in d if x>33.4))
async def procs(bc):
    r=await bc.send('SystemInfo.getProcessInfo'); o={}
    for p in r['processInfo']: o[p['type']]=o.get(p['type'],0)+p['cpuTime']
    return o
async def metrics(cdp): return {x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"]); bc=await b.new_browser_cdp_session()
        ctx=await b.new_context(viewport={"width":1440,"height":900},device_scale_factor=2); pg=await ctx.new_page(); await pg.add_init_script(INIT)
        cdp=await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
        await pg.goto(URL); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); await pg.wait_for_timeout(2500)
        await pg.evaluate("document.documentElement.style.scrollBehavior='auto'")
        if SECTIONS:
            print("section      rAF/s  renderer%  GPU%  script%  canvases(in view, device px)")
            # warm: visit all once so lazy scenes are mounted (worst case after a long session)
            for s in ['about','services','process','clients','reviews','blogs','contact','hero']:
                await pg.evaluate(f"document.getElementById('{s}').scrollIntoView()"); await pg.wait_for_timeout(1200)
            for s in ['hero','about','services','process','clients','reviews','blogs','contact']:
                await pg.evaluate(f"document.getElementById('{s}').scrollIntoView()"); await pg.wait_for_timeout(1500)
                r0=await pg.evaluate("window.__r"); p0=await procs(bc); m0=await metrics(cdp); t=time.time(); await pg.wait_for_timeout(3000); w=time.time()-t
                r1=await pg.evaluate("window.__r"); p1=await procs(bc); m1=await metrics(cdp)
                cv=await pg.evaluate("[...document.querySelectorAll('canvas')].filter(c=>{const r=c.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>0}).map(c=>c.width+'x'+c.height)")
                print(f"{s:11} {round((r1-r0)/w):6} {round((p1['renderer']-p0['renderer'])/w*100):9} {round((p1['GPU']-p0['GPU'])/w*100):5} {round((m1['ScriptDuration']-m0['ScriptDuration'])/w*100):7}  {cv}")
        # real wheel scroll (compositor-driven), 3 runs
        runs=[]
        for k in range(3):
            await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1500); lt0=await pg.evaluate("window.__lt"); p0=await procs(bc); t=time.time()
            fr=asyncio.ensure_future(pg.evaluate(FR,7000))
            for i in range(110): await pg.mouse.wheel(0,110); await pg.wait_for_timeout(30)
            d=await fr; w=time.time()-t; p1=await procs(bc)
            runs.append((st(d),await pg.evaluate("window.__lt")-lt0,round((p1['renderer']-p0['renderer'])/w*100),round((p1['GPU']-p0['GPU'])/w*100)))
        runs.sort(key=lambda x:x[0]['p95']); r=runs[1]; print(TAG,"wheel scroll (median run): frames",r[0],"| longtasks(>50ms):",r[1],"| renderer CPU%",r[2],"GPU CPU%",r[3])
        await b.close()
asyncio.run(main())
