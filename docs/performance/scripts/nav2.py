import asyncio, json
from playwright.async_api import async_playwright
U="http://127.0.0.1:4173/"; AXE="/tmp/hpm-zKp9/axe/package/axe.min.js"
HL="""()=>[...document.querySelectorAll('#nav-links a')].map(a=>+(+getComputedStyle(a,'::before').opacity).toFixed(2))"""
CLS="window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})"
async def load(b,w,h,touch=False,**kw):
    ctx=await b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,**kw); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e: errs.append(str(e)[:90])); pg.on("console",lambda m: errs.append(m.text[:90]) if m.type=="error" else None)
    await pg.add_init_script(CLS); await pg.goto("http://127.0.0.1:4173/"); await pg.wait_for_function("!document.getElementById('preloader')",timeout=25000); await pg.wait_for_timeout(1500); return pg,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        print("== widths: overflow / nav visible / highlight after a click (touch = no sticky hover) ==")
        for name,w,h,t in [("375",375,812,True),("390",390,844,True),("768",768,1024,True),("820",820,1180,True),("1024 desk",1024,768,False),("1024 touch",1024,768,True),("1440",1440,900,False),("1920",1920,1080,False),("iPad portrait",810,1080,True),("iPad landscape",1080,810,True)]:
            pg,errs=await load(b,w,h,t)
            r=await pg.evaluate("({ov:document.documentElement.scrollWidth>innerWidth,links:getComputedStyle(document.getElementById('nav-links')).display!=='none'})"); out=f"{name:15} overflowX={r['ov']!s:5} links-visible={r['links']!s:5}"
            if r['links']:
                await pg.tap('#nav-links a[href="#reviews"]') if t else await pg.click('#nav-links a[href="#reviews"]'); await pg.wait_for_timeout(2800)
                v=await pg.evaluate(HL); out+=f" lit-after-click={[i for i,x in enumerate(v) if x>.05]} (Reviews=5) cls={round(await pg.evaluate('window.__cls'),3)}"
            print(out,"errs",len(errs)); await pg.context.close()
        # mobile menu
        pg,errs=await load(b,390,844,True)
        await pg.tap('.nav-toggle'); await pg.wait_for_timeout(500); await pg.screenshot(path="n-mobile-menu.png",clip={"x":0,"y":0,"width":390,"height":520})
        print("mobile menu: ::before display:",await pg.evaluate("getComputedStyle(document.querySelector('#nav-links a'),'::before').display"),"| active bg:",await pg.evaluate("getComputedStyle(document.querySelector('#nav-links [aria-current=true]')).backgroundColor"))
        await pg.tap('#nav-links a[href="#clients"]'); await pg.wait_for_timeout(2800)
        print("mobile: menu closed:",await pg.evaluate("!document.getElementById('nav').classList.contains('is-open')"),"| active:",await pg.evaluate("document.querySelector('#nav-links [aria-current=true]')?.textContent"),"| clients gap below header:",await pg.evaluate("Math.round(document.getElementById('clients').querySelector('.clients-panel,h2').getBoundingClientRect().top-document.getElementById('nav').getBoundingClientRect().bottom)"))
        # reduced motion
        pg,errs=await load(b,1440,900,reduced_motion="reduce")
        print("reduced-motion ::before transition:",await pg.evaluate("getComputedStyle(document.querySelector('#nav-links a'),'::before').transitionDuration"))
        await pg.click('#nav-links a[href="#reviews"]'); await pg.wait_for_timeout(800); print("reduced: active",await pg.evaluate("document.querySelector('#nav-links [aria-current=true]').textContent"))
        # desktop: transition timing, clearance, about assembled, axe
        pg,errs=await load(b,1440,900)
        print("desktop ::before transition:",await pg.evaluate("getComputedStyle(document.querySelector('#nav-links a'),'::before').transitionDuration+' '+getComputedStyle(document.querySelector('#nav-links a'),'::before').transitionProperty"))
        await pg.click('#nav-links a[href="#clients"]'); await pg.wait_for_timeout(2800); print("desktop clients gap below header:",await pg.evaluate("Math.round(document.querySelector('.clients-panel').getBoundingClientRect().top-document.getElementById('nav').getBoundingClientRect().bottom)"))
        await pg.hover('#nav-links a[href="#process"]'); await pg.wait_for_timeout(500); await pg.screenshot(path="n-active-plus-hover.png",clip={"x":380,"y":14,"width":680,"height":70})
        await pg.add_script_tag(path=AXE); print("axe:",await pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+' x'+v.nodes.length))"))
        print("layout shift during session:",round(await pg.evaluate("window.__cls"),3),"errors:",errs[:3])
        await b.close()
asyncio.run(main())
