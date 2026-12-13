import asyncio, json
from playwright.async_api import async_playwright
U="http://127.0.0.1:4173/"
CNT="document.querySelectorAll('canvas.px-cv').length"
async def go(b,**kw):
    ctx=await b.new_context(viewport={"width":1440,"height":900},**kw); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e: errs.append(str(e)[:100])); pg.on("console",lambda m: errs.append(m.text[:100]) if m.type=="error" else None)
    await pg.add_init_script("window.__r=0;const r=window.requestAnimationFrame;window.requestAnimationFrame=function(f){window.__r++;return r.call(window,f)}")
    await pg.goto(U); await pg.wait_for_function("!document.getElementById('preloader')",timeout=20000); await pg.wait_for_timeout(1800); return pg,errs
async def rafrate(pg):
    c=await pg.evaluate("window.__r"); await pg.wait_for_timeout(1000); return (await pg.evaluate("window.__r"))-c
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        pg,errs=await go(b); R={}
        # idle: no px canvas anywhere
        R['idle_px_canvases']=await pg.evaluate(CNT)
        # Home (selected) hover
        await pg.hover('#nav-links a[href="#hero"]'); await pg.wait_for_timeout(500)
        R['home_hover_canvas']=await pg.evaluate("!!document.querySelector('#nav-links a[href=\"#hero\"] canvas.px-cv')")
        await pg.screenshot(path="b-home.png",clip={"x":380,"y":14,"width":680,"height":70})
        # Reviews hover: capsule + pixels; Home keeps aria-current
        await pg.hover('#nav-links a[href="#reviews"]'); await pg.wait_for_timeout(600)
        R['reviews']=await pg.evaluate("({cv:!!document.querySelector('#nav-links a[href=\"#reviews\"] canvas.px-cv'),homeCanvas:!!document.querySelector('#nav-links a[href=\"#hero\"] canvas.px-cv'),current:document.querySelector('#nav-links [aria-current=true]').textContent})")
        await pg.screenshot(path="b-reviews.png",clip={"x":380,"y":14,"width":680,"height":70})
        R['raf_while_hover']=await rafrate(pg)
        await pg.mouse.move(700,500); await pg.wait_for_timeout(900)
        R['after_leave']=dict(canvases=await pg.evaluate(CNT),raf=await rafrate(pg))
        # hero CTAs
        for sel,name in (('.hero .btn.ghost','ghost'),):
            await pg.hover(sel); await pg.wait_for_timeout(650)
            bb=await (await pg.query_selector(sel)).bounding_box()
            await pg.screenshot(path=f"b-{name}.png",clip={"x":bb['x']-16,"y":bb['y']-14,"width":bb['width']+32,"height":bb['height']+28})
            R[name+'_canvas_inside']=await pg.evaluate("(s)=>{const b=document.querySelector(s),c=b.querySelector('canvas.px-cv');if(!c)return null;const a=b.getBoundingClientRect(),d=c.getBoundingClientRect();return [Math.round(d.left-a.left),Math.round(d.top-a.top),Math.round(a.right-d.right),Math.round(a.bottom-d.bottom)]}",sel)
        # rapid hover/leave stress
        links=['#nav-links a[href="#hero"]','#nav-links a[href="#about"]','#nav-links a[href="#services"]','.hero .btn.ghost']
        for i in range(60):
            bb=await (await pg.query_selector(links[i%len(links)])).bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2,steps=1); await pg.wait_for_timeout(25)
        await pg.mouse.move(700,600); await pg.wait_for_timeout(1200)
        R['after_stress']=dict(canvases=await pg.evaluate(CNT),raf=await rafrate(pg))
        # click does not delay: click About -> scroll starts within 300ms
        await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(250)
        R['scroll_started_250ms']=await pg.evaluate("scrollY>20")
        await pg.wait_for_timeout(2500)
        # services controls (small circles) + keyboard focus
        await pg.click('#nav-links a[href="#services"]'); await pg.wait_for_timeout(2600)
        sel='#services .svc-controls>button'
        await pg.hover(sel); await pg.wait_for_timeout(600)
        bb=await (await pg.query_selector(sel)).bounding_box(); await pg.screenshot(path="b-ctrl.png",clip={"x":bb['x']-30,"y":bb['y']-20,"width":bb['width']+170,"height":bb['height']+40})
        await pg.mouse.move(10,500); await pg.wait_for_timeout(700)
        await pg.focus('#services .svc-controls>button'); await pg.keyboard.press('Tab'); await pg.keyboard.press('Shift+Tab'); await pg.wait_for_timeout(500)
        R['keyboard_focus_canvas']=await pg.evaluate("!!document.activeElement.querySelector('canvas.px-cv')")
        R['focus_ring_outline']=await pg.evaluate("getComputedStyle(document.activeElement).outlineStyle")
        await pg.evaluate("document.activeElement.blur()"); await pg.wait_for_timeout(700); R['after_blur']=await pg.evaluate(CNT)
        # disabled
        await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(500)
        await pg.evaluate("const a=document.querySelector('.hero .btn.ghost');a.setAttribute('aria-disabled','true')"); await pg.hover('.hero .btn.ghost'); await pg.wait_for_timeout(500)
        R['disabled_canvas']=await pg.evaluate("!!document.querySelector('.hero .btn.ghost canvas.px-cv')")
        await pg.evaluate("document.querySelector('.hero .btn.ghost').removeAttribute('aria-disabled')")
        # tab hidden releases
        await pg.hover('.hero .btn.ghost'); await pg.wait_for_timeout(400)
        R['errors']=errs[:5]
        print(json.dumps(R,indent=1))
        # touch
        tp,terrs=await go(b,has_touch=True,is_mobile=True,viewport={"width":390,"height":844}) if False else (None,None)
        await b.close()
        ctx=await (await p.chromium.launch(args=["--use-angle=metal"])).new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,device_scale_factor=2)
        t=await ctx.new_page(); await t.goto(U); await t.wait_for_function("!document.getElementById('preloader')",timeout=20000); await t.wait_for_timeout(2000)
        await t.tap('.hero .btn.ghost'); await t.wait_for_timeout(250)
        c1=await t.evaluate("document.querySelectorAll('canvas.px-cv').length"); await t.wait_for_timeout(1600)
        print("touch: canvas right after tap",c1,"| 1.8s later",await t.evaluate("document.querySelectorAll('canvas.px-cv').length"),"| hover persists?",await t.evaluate("document.querySelector('.hero .btn.ghost').matches(':hover')"))
        # reduced motion
        rc=await (await (await p.chromium.launch(args=["--use-angle=metal"])).new_context(viewport={"width":1440,"height":900},reduced_motion="reduce")).new_page(); await rc.add_init_script("window.__r=0;const r=window.requestAnimationFrame;window.requestAnimationFrame=function(f){window.__r++;return r.call(window,f)}")
        await rc.goto(U); await rc.wait_for_function("!document.getElementById('preloader')",timeout=20000); await rc.wait_for_timeout(1500)
        await rc.hover('.hero .btn.ghost'); await rc.wait_for_timeout(500); a=await rc.evaluate("window.__r"); await rc.wait_for_timeout(1000)
        print("reduced: canvas on hover",await rc.evaluate("!!document.querySelector('.hero .btn.ghost canvas.px-cv')"),"raf requests in 1s (other site loops included)",await rc.evaluate("window.__r")-a)
        await rc.screenshot(path="b-reduced.png",clip={"x":60,"y":500,"width":520,"height":120})
        await rc.mouse.move(700,700); await rc.wait_for_timeout(200); print("reduced: canvas after leave",await rc.evaluate("document.querySelectorAll('canvas.px-cv').length"))
asyncio.run(main())
