import asyncio, sys, json
from playwright.async_api import async_playwright
label=sys.argv[1]; url=sys.argv[2] if len(sys.argv)>2 else "http://127.0.0.1:4173/"
INIT="""
window.__l={add:0,rm:0,raf:0};
const a=EventTarget.prototype.addEventListener,r=EventTarget.prototype.removeEventListener;
EventTarget.prototype.addEventListener=function(...x){window.__l.add++;return a.apply(this,x)};
EventTarget.prototype.removeEventListener=function(...x){window.__l.rm++;return r.apply(this,x)};
const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(f){window.__l.raf++;return raf.call(window,f)};
"""
SAMPLE="""(ms)=>new Promise(res=>{const d=[];let l=performance.now(),t0=l;const f=n=>{d.push(n-l);l=n;if(n-t0<ms)requestAnimationFrame(f);else res(d)};requestAnimationFrame(f)})"""
async def stats(pg,ms):
    d=await pg.evaluate(SAMPLE,ms); d=d[2:]
    return dict(fps=round(1000/(sum(d)/len(d)),1),avg_ms=round(sum(d)/len(d),2),p95_ms=round(sorted(d)[int(len(d)*.95)],1),long_gt50=sum(1 for x in d if x>50))
async def snap(pg):
    return await pg.evaluate("({dom:document.getElementsByTagName('*').length,canvas:document.querySelectorAll('canvas').length,listeners:window.__l.add-window.__l.rm})")
async def heap(pg,cdp):
    await cdp.send('HeapProfiler.collectGarbage'); m=await cdp.send('Performance.getMetrics')
    return round(next(x['value'] for x in m['metrics'] if x['name']=='JSHeapUsedSize')/1048576,2)
async def main():
    out={}
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        ctx=await b.new_context(viewport={"width":1440,"height":900}); pg=await ctx.new_page(); await pg.add_init_script(INIT)
        errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:100])); pg.on("console",lambda m: errs.append(m.text[:100]) if m.type=="error" else None)
        cdp=await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
        await pg.goto(url); await pg.wait_for_function("!document.getElementById('preloader')",timeout=20000); await pg.wait_for_timeout(2500)
        out['hero_idle']=await stats(pg,3000); out['hero_snap']=await snap(pg)
        # rAF requests per second while idle at the hero = active loops (60/s per loop)
        c0=await pg.evaluate("window.__l.raf"); await pg.wait_for_timeout(2000); out['raf_per_s_hero']=round((await pg.evaluate("window.__l.raf")-c0)/2)
        await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(4500)
        out['about_idle']=await stats(pg,5000); out['about_snap']=await snap(pg)
        c0=await pg.evaluate("window.__l.raf"); await pg.wait_for_timeout(2000); out['raf_per_s_about']=round((await pg.evaluate("window.__l.raf")-c0)/2)
        # button stress: 40 hover/leave cycles over nav links + cta
        out['heap_before_mb']=await heap(pg,cdp); s0=await snap(pg)
        links=['#nav-links a[href="#hero"]','#nav-links a[href="#services"]','#nav-links a[href="#reviews"]','.nav-cta','#nav-links a[href="#contact"]']
        for i in range(40):
            h=await pg.query_selector(links[i%5]); bb=await h.bounding_box()
            await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2,steps=2); await pg.wait_for_timeout(60)
        out['hover_during']=await stats(pg,1500)
        await pg.mouse.move(700,600); await pg.wait_for_timeout(1500)
        out['heap_after_mb']=await heap(pg,cdp); s1=await snap(pg); out['stress_dom_delta']=s1['dom']-s0['dom']; out['stress_listener_delta']=s1['listeners']-s0['listeners']
        # navigation cycles
        for i in range(8):
            await pg.click('#nav-links a[href="#%s"]'%['clients','about','reviews','about'][i%4]); await pg.wait_for_timeout(2300)
        out['after_nav_snap']=await snap(pg); out['heap_after_nav_mb']=await heap(pg,cdp)
        out['errors']=errs[:5]
        await b.close()
    print(label,json.dumps(out,indent=1)); open(f"/tmp/hpm-zKp9/perf-{label}.json","w").write(json.dumps(out))
asyncio.run(main())
