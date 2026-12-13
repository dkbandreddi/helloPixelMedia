import asyncio, collections
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"]); ctx=await b.new_context(viewport={"width":1440,"height":900},device_scale_factor=2); pg=await ctx.new_page()
        sizes=collections.Counter(); n=collections.Counter()
        async def on(r):
            try:
                u=r.url.split('4173')[-1]; d='/'.join(u.split('/')[:3]) if u.count('/')>1 else u; sizes[d]+=len(await r.body()); n[d]+=1
            except Exception: pass
        pg.on("response",lambda r: asyncio.ensure_future(on(r)))
        await pg.goto("http://127.0.0.1:4173/"); await pg.wait_for_function("!document.getElementById('preloader')",timeout=60000); await pg.wait_for_timeout(2500)
        print("bytes fetched before the user scrolls, by folder (KB, files):"); [print(f"  {k:28}{v/1024:7.0f}  {n[k]}") for k,v in sizes.most_common(12)]
        print("img loading attrs:",await pg.evaluate("(()=>{const c={};document.querySelectorAll('img').forEach(i=>{const k=(i.loading||'eager')+(i.getBoundingClientRect().top>innerHeight?' (below fold)':' (above)');c[k]=(c[k]||0)+1});return c})()"))
        await b.close()
asyncio.run(main())
