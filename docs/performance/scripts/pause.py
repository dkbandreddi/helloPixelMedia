import asyncio, io
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
async def shot(pg):
    el=await pg.query_selector('.about-sculpture'); return np.asarray(Image.open(io.BytesIO(await el.screenshot())).convert('L'),dtype=np.int16)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"]); pg=await (await b.new_context(viewport={"width":1440,"height":900})).new_page()
        await pg.goto("http://127.0.0.1:4173/"); await pg.wait_for_function("!document.getElementById('preloader')",timeout=20000); await pg.wait_for_timeout(1000)
        await pg.add_style_tag(content="canvas:not(.about-canvas){visibility:hidden!important}.about-surface,.about-spot{display:none!important}.about-panel{background:#000!important}")
        await pg.click('#nav-links a[href="#about"]'); await pg.wait_for_timeout(2200)
        async def moving():
            a=await shot(pg); await pg.wait_for_timeout(700); c=await shot(pg); return int(np.abs(a-c).sum())
        print("running, pixel change over 0.7s:",await moving())
        await pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(300)
        print("tab hidden (simulated):",await moving())
        await pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(300)
        print("resumed:",await moving())
        await pg.click('#nav-links a[href="#clients"]'); await pg.wait_for_timeout(2800)
        print("clients panel gap below header:",await pg.evaluate("Math.round(document.querySelector('.clients-panel').getBoundingClientRect().top-document.getElementById('nav').getBoundingClientRect().bottom)"))
        await b.close()
asyncio.run(main())
