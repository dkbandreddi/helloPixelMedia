import asyncio, sys, json, statistics as S, time
from playwright.async_api import async_playwright
URL=sys.argv[1]; TAG=sys.argv[2]
INIT="""
window.__r=0;const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(f){window.__r++;return raf.call(window,f)};
window.__lcp=0;new PerformanceObserver(l=>{const e=l.getEntries();window.__lcp=e[e.length-1].startTime}).observe({type:'largest-contentful-paint',buffered:true});
window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});
"""
SCROLL="""(speed)=>new Promise(res=>{
 const ids=['hero','about','services','process','clients','reviews','blogs','contact'];
 const max=document.documentElement.scrollHeight-innerHeight; const fr=[];let y=0,last=performance.now();
 document.documentElement.style.scrollBehavior='auto';
 const sec=()=>{const c=innerHeight*.45;for(const id of ids){const e=document.getElementById(id);if(!e)continue;const r=e.getBoundingClientRect();if(r.top<=c&&r.bottom>c)return id}return 'gap'};
 const f=n=>{const dt=n-last;last=n;fr.push([dt,sec()]);y+=speed*dt/1000;window.scrollTo(0,Math.min(y,max));if(y<max)requestAnimationFrame(f);else res({fr,max})};requestAnimationFrame(f)})"""
def st(d):
    d=sorted(d); n=len(d)
    return dict(n=n,avg=round(sum(d)/n,1),p95=round(d[int(n*.95)],1),p99=round(d[min(n-1,int(n*.99))],1),max=round(d[-1],1),gt20=sum(1 for x in d if x>20),gt33=sum(1 for x in d if x>33.4),gt50=sum(1 for x in d if x>50))
async def procs(bc):
    r=await bc.send('SystemInfo.getProcessInfo'); o={}
    for p in r['processInfo']: o[p['type']]=o.get(p['type'],0)+p['cpuTime']
    return o
async def metrics(cdp):
    m=await cdp.send('Performance.getMetrics'); return {x['name']:x['value'] for x in m['metrics']}
async def main():
    out={}
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        bc=await b.new_browser_cdp_session()
        for throttle in (1,4):
            ctx=await b.new_context(viewport={"width":1440,"height":900}); pg=await ctx.new_page(); await pg.add_init_script(INIT)
            cdp=await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('Network.enable')
            reqs=[]; fin={}
            cdp.on('Network.requestWillBeSent',lambda e: reqs.append(e['requestId'])); cdp.on('Network.loadingFinished',lambda e: fin.__setitem__(e['requestId'],e['encodedDataLength']))
            if throttle>1: await cdp.send('Emulation.setCPUThrottlingRate',{'rate':throttle})
            t0=time.time(); await pg.goto(URL,wait_until='commit'); await pg.wait_for_function("!document.getElementById('preloader')",timeout=90000); load_s=time.time()-t0
            await pg.wait_for_timeout(1500)
            nav=await pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0],f=performance.getEntriesByName('first-contentful-paint')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),fcp:Math.round(f?f.startTime:0),lcp:Math.round(window.__lcp)}})()")
            m0=await metrics(cdp)
            L=dict(preloader_gone_s=round(load_s,2),requests=len(reqs),transfer_kb=round(sum(fin.values())/1024),**nav,dom=await pg.evaluate("document.getElementsByTagName('*').length"),canvases=await pg.evaluate("document.querySelectorAll('canvas').length"),heap_mb=round(m0['JSHeapUsedSize']/1048576,1))
            # scroll (warm: first pass lazy-loads, second pass measured)
            await pg.evaluate(SCROLL,6000); await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1500)
            runs=[]
            for k in range(3):
                await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1200)
                m1=await metrics(cdp); p1=await procs(bc); w0=time.time()
                r=await pg.evaluate(SCROLL,1800); wall=time.time()-w0
                m2=await metrics(cdp); p2=await procs(bc)
                fr=r['fr'][2:]; per={}
                for dt,s in fr: per.setdefault(s,[]).append(dt)
                runs.append(dict(all=st([x for x,_ in fr]),per={s:st(v) for s,v in per.items() if len(v)>8},wall=wall,
                   main_thread={k:round((m2[k]-m1[k])/wall*100) for k in ('TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration')},
                   cpu_pct={k:round((p2.get(k,0)-p1.get(k,0))/wall*100) for k in ('renderer','gpu','browser')}))
            runs.sort(key=lambda x:x['all']['p95']); med=runs[1]
            out[f'cpu{throttle}x']=dict(load=L,scroll_median_run=med,cls=round(await pg.evaluate('window.__cls'),3))
            await ctx.close()
        await b.close()
    json.dump(out,open(f'audit-{TAG}.json','w'))
    for k,v in out.items():
        print('=====',TAG,k); print('load:',v['load']); a=v['scroll_median_run']; print('scroll all:',a['all']); print('main thread % of wall:',a['main_thread'],'| process CPU %:',a['cpu_pct'],'| CLS',v['cls'])
        print('per section p95/gt33:',{s:(x['p95'],x['gt33']) for s,x in a['per'].items()})
asyncio.run(main())
