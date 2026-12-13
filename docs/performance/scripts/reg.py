import asyncio, json
from playwright.async_api import async_playwright
U="http://127.0.0.1:4173/"
AXE="/tmp/hpm-zKp9/axe/package/axe.min.js"
async def load(b,w,h,touch=False,**kw):
    ctx=await b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,**kw); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e: errs.append(str(e)[:90])); pg.on("console",lambda m: errs.append(m.text[:90]) if m.type=="error" else None)
    await pg.add_init_script("window.__r=0;const r=window.requestAnimationFrame;window.requestAnimationFrame=function(f){window.__r++;return r.call(window,f)}")
    await pg.goto(U); await pg.wait_for_function("!document.getElementById('preloader')",timeout=25000); await pg.wait_for_timeout(1500); return pg,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        print("== mode matrix (pointer-fine desktops: mouse; touch: has_touch+is_mobile) ==")
        cases=[("desk",w,900,False) for w in (320,375,390,414,430,768,820,1024,1280,1440,1920)]+[("desk",2560,1300,False)]+[("touch",w,h,True) for w,h in ((320,640),(375,812),(390,844),(414,896),(430,932),(768,1024),(820,1180),(1024,768),(810,1080),(1080,810),(1194,834))]
        for kind,w,h,t in cases:
            pg,errs=await load(b,w,h,t)
            r=await pg.evaluate("({mode:document.getElementById('about').dataset.motion||'scroll',hover:matchMedia('(hover:hover) and (pointer:fine)').matches,aboutVh:+(document.getElementById('about').offsetHeight/innerHeight).toFixed(2),overflow:document.documentElement.scrollWidth>innerWidth})")
            print(f"{kind:5}{w:>5}x{h:<5} mode={r['mode']:6} fine-hover={r['hover']!s:5} about/vh={r['aboutVh']:<5} overflowX={r['overflow']} errs={len(errs)}")
            await pg.context.close()
        # regressions at 1440
        pg,errs=await load(b,1440,900); R={}
        seen=[]; await pg.click('#nav-links a[href="#clients"]')
        for i in range(28): seen.append(await pg.evaluate("document.querySelector('#nav-links [aria-current=true]')?.textContent")); await pg.wait_for_timeout(100)
        R['home->clients active sequence']=sorted(set(seen),key=seen.index)
        await pg.wait_for_timeout(1200)
        R['clients gap below header px']=await pg.evaluate("Math.round(document.getElementById('clients').querySelector('h2,.sec-head,.eyebrow')?.getBoundingClientRect().top-document.getElementById('nav').getBoundingClientRect().bottom)")
        for sec in ('services','blogs'):
            await pg.click(f'#nav-links a[href="#{sec}"]'); await pg.wait_for_timeout(2800)
            btn=f'#{sec} .svc-controls>button[aria-label^="Open large"]'
            await pg.click(btn); await pg.wait_for_timeout(1500)
            R[sec+' gallery open']=await pg.evaluate("[...document.querySelectorAll('.svc-modal')].some(m=>getComputedStyle(m).visibility!=='hidden'&&getComputedStyle(m).display!=='none'&&m.getAttribute('aria-hidden')!=='true')")
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1200)
            R[sec+' gallery closed']=await pg.evaluate("![...document.querySelectorAll('.svc-modal')].some(m=>m.getAttribute('aria-hidden')==='false')")
        # About pause when offscreen / hidden tab
        await pg.click('#nav-links a[href="#hero"]'); await pg.wait_for_timeout(2500)
        async def rate():
            c=await pg.evaluate("window.__r"); await pg.wait_for_timeout(1500); return round(((await pg.evaluate("window.__r"))-c)/1.5)
        off=await rate()
        await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(2800); on=await rate()
        await pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(300); hid=await rate()
        await pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(300); back=await rate()
        R['rAF/s: hero(about offscreen) / about visible / tab hidden(simulated) / resumed']=[off,on,hid,back]
        # a11y
        for name,hash_ in (('top','#hero'),('about','#about'),('services','#services')):
            await pg.click(f'#nav-links a[href="{hash_}"]'); await pg.wait_for_timeout(2600)
            await pg.add_script_tag(path=AXE)
            ax=await pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+' ('+v.impact+') x'+v.nodes.length))")
            R['axe '+name]=ax
        R['errors']=errs[:5]
        print(json.dumps(R,indent=1)); await b.close()
asyncio.run(main())
