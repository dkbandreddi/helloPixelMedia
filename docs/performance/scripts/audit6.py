import asyncio, time, collections
from playwright.async_api import async_playwright
URL="http://127.0.0.1:4173/"
async def procs(bc):
    r=await bc.send('SystemInfo.getProcessInfo'); return {p['type']:p['cpuTime'] for p in r['processInfo']}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"]); bc=await b.new_browser_cdp_session()
        ctx=await b.new_context(viewport={"width":1440,"height":900},device_scale_factor=2); pg=await ctx.new_page(); cdp=await ctx.new_cdp_session(pg); await cdp.send('Network.enable')
        ev={}; 
        cdp.on('Network.requestWillBeSent',lambda e: ev.setdefault(e['requestId'],{}).update(url=e['request']['url'].split('127.0.0.1:4173')[-1],t0=e['timestamp'],type=e.get('type')))
        cdp.on('Network.loadingFinished',lambda e: ev.setdefault(e['requestId'],{}).update(t1=e['timestamp'],size=e['encodedDataLength']))
        t=time.time(); await pg.goto(URL,wait_until='commit'); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); gone=time.time()-t
        await pg.wait_for_timeout(2000)
        base=min(v['t0'] for v in ev.values() if 't0' in v)
        rows=sorted([(v['t0']-base,v.get('t1',v['t0'])-base,v.get('size',0),v['url'][:60],v.get('type')) for v in ev.values() if 't0' in v],key=lambda r:r[0])
        print("preloader gone at %.2fs; requests: %d; total KB (uncompressed on localhost): %d"%(gone,len(rows),sum(r[2] for r in rows)/1024))
        by=collections.Counter(); 
        for r in rows: by[r[4]]+=r[2]
        print("by type KB:",{k:round(v/1024) for k,v in by.most_common()})
        print("largest 12 (start s, end s, KB, url):")
        for r in sorted(rows,key=lambda r:-r[2])[:12]: print(f"  {r[0]:.2f} {r[1]:.2f} {r[2]/1024:7.0f}  {r[3]}")
        print("requests starting after 0.6s (lazy / late):",[(round(r[0],2),round(r[2]/1024),r[3][-40:]) for r in rows if r[0]>0.6][:10])
        # header logo video cost
        await pg.evaluate("document.getElementById('contact').scrollIntoView()"); await pg.wait_for_timeout(1500)
        async def cpu():
            p0=await procs(bc); t=time.time(); await pg.wait_for_timeout(4000); w=time.time()-t; p1=await procs(bc); return {k:round((p1[k]-p0[k])/w*100) for k in('renderer','GPU')}
        print("videos:",await pg.evaluate("[...document.querySelectorAll('video')].map(v=>[v.className,v.currentSrc.split('/').pop(),!v.paused,v.videoWidth+'x'+v.videoHeight])"))
        a=await cpu(); await pg.evaluate("document.querySelectorAll('video').forEach(v=>v.pause())"); await pg.wait_for_timeout(500); c=await cpu()
        print("idle CPU% at Contact: logo video playing",a,"| paused",c)
        await b.close()
asyncio.run(main())
