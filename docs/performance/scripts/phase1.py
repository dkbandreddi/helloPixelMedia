import asyncio, sys, json, time, statistics as S
from playwright.async_api import async_playwright
URL=sys.argv[1]; TAG=sys.argv[2]; NRUN=int(sys.argv[3]) if len(sys.argv)>3 else 5
INIT="""window.__r=0;const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(f){window.__r++;return raf.call(window,f)};
window.__lt=0;try{new PerformanceObserver(l=>{window.__lt+=l.getEntries().length}).observe({type:'longtask',buffered:true})}catch(e){}
window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});"""
FR="(ms)=>new Promise(res=>{const d=[];let l=performance.now(),t=l;const f=n=>{d.push(n-l);l=n;if(n-t<ms)requestAnimationFrame(f);else res(d)};requestAnimationFrame(f)})"
def q(d,p): return d[min(len(d)-1,int(len(d)*p))]
def stats(d):
    d=d[2:]; s=sorted(d); n=len(s)
    return dict(n=n,fps=round(1000/(sum(s)/n),1),median=round(S.median(s),1),p95=round(q(s,.95),1),p99=round(q(s,.99),1),gt16_7=sum(1 for x in s if x>16.7+1),gt33=sum(1 for x in s if x>33.4),gt50=sum(1 for x in s if x>50),worst=round(s[-1]))
async def procs(bc):
    r=await bc.send('SystemInfo.getProcessInfo'); o={}
    for p in r['processInfo']: o[p['type']]=o.get(p['type'],0)+p['cpuTime']
    return o
async def metrics(cdp): return {x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
async def fresh(b,bc,w=1440,h=900,dsf=2):
    ctx=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=dsf); pg=await ctx.new_page(); await pg.add_init_script(INIT)
    cdp=await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
    await pg.goto(URL); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); await pg.wait_for_timeout(2500)
    await pg.evaluate("document.documentElement.style.scrollBehavior='auto'"); return ctx,pg,cdp
async def measure(pg,cdp,bc,action,ms):
    await pg.evaluate("window.__lt=0"); m0=await metrics(cdp); p0=await procs(bc); t=time.time()
    fr=asyncio.ensure_future(pg.evaluate(FR,ms)); await action(); d=await fr; w=time.time()-t
    m1=await metrics(cdp); p1=await procs(bc)
    r=stats(d); r.update(main_script_pct=round((m1['ScriptDuration']-m0['ScriptDuration'])/w*100),main_task_pct=round((m1['TaskDuration']-m0['TaskDuration'])/w*100),renderer_cpu_pct=round((p1['renderer']-p0['renderer'])/w*100),gpu_proc_cpu_pct_PROXY=round((p1['GPU']-p0['GPU'])/w*100),longtasks=await pg.evaluate("window.__lt"),heap_mb=round(m1['JSHeapUsedSize']/1048576,1))
    return r
async def wheel(pg,n,dy,gap):
    for i in range(n): await pg.mouse.wheel(0,dy); await pg.wait_for_timeout(gap)
async def main():
    out={'tag':TAG,'url':URL}
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"]); bc=await b.new_browser_cdp_session()
        # PRIMARY: standard wheel scroll, fresh page per run
        prim=[]
        for k in range(NRUN):
            ctx,pg,cdp=await fresh(b,bc)
            async def act(): await wheel(pg,110,110,30)
            await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1200)
            prim.append(await measure(pg,cdp,bc,act,7000))
            if k==0:
                out['env']=await pg.evaluate("({canvases:document.querySelectorAll('canvas').length,aero:(()=>{const c=document.querySelector('.aero-shards-canvas');return c?[c.width,c.height,c.clientWidth,c.clientHeight]:null})(),dsf:devicePixelRatio,dom:document.getElementsByTagName('*').length})")
                out['loops_idle_per_s']=None
                r0=await pg.evaluate("window.__r"); await pg.wait_for_timeout(2000); out['raf_per_s_idle']=round((await pg.evaluate("window.__r")-r0)/2)
            await ctx.close()
        out['primary_runs']=prim
        # SCENARIOS (3 runs each, fresh page)
        async def scen(name,fn,ms,pre=None,runs=3):
            res=[]
            for k in range(runs):
                ctx,pg,cdp=await fresh(b,bc)
                if pre: await pre(pg)
                await pg.wait_for_timeout(800)
                res.append(await measure(pg,cdp,bc,lambda: fn(pg),ms)); await ctx.close()
            out.setdefault('scenarios',{})[name]=res
        async def bottom(pg): await pg.evaluate("scrollTo(0,document.documentElement.scrollHeight)"); await pg.wait_for_timeout(1000)
        await scen('slow down (60px/40ms x120)',lambda pg: wheel(pg,120,60,40),6500)
        await scen('fast down (250px/16ms x50)',lambda pg: wheel(pg,50,250,16),3500)
        await scen('upward (110px/30ms x110)',lambda pg: wheel(pg,110,-110,30),7000,pre=bottom)
        async def rapid(pg):
            for i in range(80): await pg.mouse.wheel(0,300 if i%2==0 else -200); await pg.wait_for_timeout(50)
        await scen('rapid direction changes',rapid,5000)
        async def hover(pg):
            bb=await (await pg.query_selector('#nav-links a[href="#reviews"]')).bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
            await wheel(pg,110,110,30)
        await scen('scroll while hovering nav button',hover,7000)
        async def nav_auto(pg): await pg.click('#nav-links a[href="#contact"]'); await pg.wait_for_timeout(2800)
        await scen('header nav Home->Contact (GSAP)',nav_auto,3000)
        async def nav_int(pg):
            await pg.click('#nav-links a[href="#contact"]'); await pg.wait_for_timeout(500); await pg.mouse.wheel(0,-300); await pg.wait_for_timeout(1800)
        await scen('interrupted header nav',nav_int,3000)
        await b.close()
    json.dump(out,open(f'phase1/{TAG}.json','w'),indent=1)
    def med(rs,k): return S.median(r[k] for r in rs)
    print(TAG,out['env'],'raf/s idle',out['raf_per_s_idle'])
    print('PRIMARY individual runs (fps, median, p95, p99, >16.7, >33, >50, worst):'); [print('  ',[r[k] for k in ('fps','median','p95','p99','gt16_7','gt33','gt50','worst')]) for r in out['primary_runs']]
    print('median:',{k:med(out['primary_runs'],k) for k in ('fps','median','p95','p99','gt16_7','gt33','gt50','worst','renderer_cpu_pct','gpu_proc_cpu_pct_PROXY','main_script_pct','heap_mb')})
    for n,rs in out['scenarios'].items(): print(f"{n:36} gt33 per run {[r['gt33'] for r in rs]} p95 {[r['p95'] for r in rs]} worst {[r['worst'] for r in rs]}")
asyncio.run(main())
