import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal"])
        ctx=await b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,device_scale_factor=2); t=await ctx.new_page()
        await t.goto("http://127.0.0.1:4173/"); await t.wait_for_function("!document.getElementById('preloader')",timeout=20000); await t.wait_for_timeout(2000)
        await t.evaluate("document.querySelector('.hero .btn.ghost').addEventListener('click',e=>e.preventDefault())")
        for sel in ('.nav-toggle','.hero .btn.ghost'):
            await t.tap(sel); await t.wait_for_timeout(300)
            c1=await t.evaluate("document.querySelectorAll('canvas.px-cv').length")
            if sel=='.nav-toggle': await t.screenshot(path="b-touch.png",clip={"x":0,"y":0,"width":390,"height":120})
            await t.wait_for_timeout(1500); print(sel,"canvas 300ms after tap:",c1,"| 1.8s after:",await t.evaluate("document.querySelectorAll('canvas.px-cv').length"))
        # swipe (scroll) must not trigger
        await t.evaluate("window.scrollTo(0,0)")
        cdp=await ctx.new_cdp_session(t)
        await cdp.send('Input.synthesizeScrollGesture',{'x':200,'y':600,'yDistance':-300,'gestureSourceType':'touch'}); await t.wait_for_timeout(300)
        print("canvas after a swipe-scroll:",await t.evaluate("document.querySelectorAll('canvas.px-cv').length"))
        await b.close()
asyncio.run(main())
