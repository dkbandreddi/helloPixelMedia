import asyncio, json
from playwright.async_api import async_playwright
U="http://127.0.0.1:4173/"
LINKS="Home About Services Process Clients Reviews Blogs Contact".split()
HL="""()=>[...document.querySelectorAll('#nav-links a')].map(a=>+(+getComputedStyle(a,'::before').opacity).toFixed(2))"""
ACT="document.querySelector('#nav-links [aria-current=true]')?.textContent"
def lit(v): return [LINKS[i] for i,x in enumerate(v) if x>0.05]
async def load(b,w=1440,h=900,touch=False,**kw):
    ctx=await b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,**kw); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e: errs.append(str(e)[:90])); pg.on("console",lambda m: errs.append(m.text[:90]) if m.type=="error" else None)
    await pg.goto(U); await pg.wait_for_function("!document.getElementById('preloader')",timeout=25000); await pg.wait_for_timeout(1500); return pg,errs
async def track(pg,ms=2600,step=35):
    seen=[];cur=[]; n=ms//step
    for _ in range(n):
        v=await pg.evaluate(HL); a=await pg.evaluate(ACT)
        for l in lit(v):
            if l not in seen: seen.append(l)
        cur.append(a); await pg.wait_for_timeout(step)
    return seen,sorted(set(cur),key=cur.index)
def link(n): return f'#nav-links a[href="#{n}"]'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=metal","--enable-unsafe-webgpu"])
        pg,errs=await load(b); R={}
        # 1-3 independent hover
        await pg.hover(link('process')); await pg.wait_for_timeout(450); v=await pg.evaluate(HL)
        R['1 Home active + hover Process']=dict(lit=lit(v),current=await pg.evaluate(ACT),process_has_pixels=await pg.evaluate("!!document.querySelector('#nav-links a[href=\"#process\"] canvas.px-cv')"))
        await pg.screenshot(path="n-hover-process.png",clip={"x":380,"y":14,"width":680,"height":70})
        await pg.hover(link('reviews')); await pg.wait_for_timeout(450); v=await pg.evaluate(HL); R['2 hover Reviews']=dict(lit=lit(v),current=await pg.evaluate(ACT))
        await pg.mouse.move(700,500); await pg.wait_for_timeout(450); v=await pg.evaluate(HL); R['5 leave -> only temporary hover gone']=lit(v)
        await pg.hover(link('hero')); await pg.wait_for_timeout(450); v=await pg.evaluate(HL)
        R['3 hover Home (active)']=dict(lit=lit(v),pixels=await pg.evaluate("!!document.querySelector('#nav-links a[href=\"#hero\"] canvas.px-cv')"),layers=await pg.evaluate("1"))
        # 4 rapid sweep: Home must stay lit the whole time
        mins=[]
        for rep in range(3):
            for n in ['hero','about','services','process','clients','reviews','blogs','contact']:
                bb=await (await pg.query_selector(link(n))).bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2,steps=1); await pg.wait_for_timeout(30)
                mins.append((await pg.evaluate(HL))[0])
        await pg.mouse.move(700,500); await pg.wait_for_timeout(500)
        R['4 rapid sweep: Home min opacity during sweep']=min(mins); R['4 after sweep lit']=lit(await pg.evaluate(HL))
        # click scenarios
        async def nav(frm,to):
            await pg.click(link(frm)); await pg.wait_for_timeout(2600); await pg.mouse.move(700,500)
            await pg.click(link(to)); seen,cur=await track(pg,2600); return dict(ever_lit=seen,active_seq=cur,final=await pg.evaluate(ACT))
        R['7 Home->Reviews']=await nav('hero','reviews')
        R['6 Reviews->Home']=await nav('reviews','hero')
        R['8 Blogs->About']=await nav('blogs','about')
        # 12 hover during auto scroll
        await pg.click(link('hero')); await pg.wait_for_timeout(2600); await pg.click(link('reviews')); await pg.wait_for_timeout(500)
        bb=await (await pg.query_selector(link('blogs'))).bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.wait_for_timeout(300)
        v=await pg.evaluate(HL); R['12 hover Blogs mid-scroll to Reviews']=dict(lit=lit(v),current=await pg.evaluate(ACT)); await pg.wait_for_timeout(2500); await pg.mouse.move(700,500)
        # 9 rapid clicks
        await pg.click(link('hero')); await pg.wait_for_timeout(2600)
        for n,w in (('about',150),('services',150),('process',150),('clients',0)):
            await pg.click(link(n)); await pg.wait_for_timeout(w)
        seen,cur=await track(pg,2800); R['9 rapid clicks About,Services,Process,Clients']=dict(ever_lit_after_last_click=seen,final=await pg.evaluate(ACT),scroll_settled_at_clients=await pg.evaluate("Math.abs(document.getElementById('clients').getBoundingClientRect().top-parseFloat(getComputedStyle(document.getElementById('clients')).scrollMarginTop))<4"))
        # 10 interrupt
        await pg.click(link('hero')); await pg.wait_for_timeout(2600); await pg.mouse.move(700,500)
        await pg.click(link('contact')); await pg.wait_for_timeout(350); await pg.mouse.wheel(0,-400); await pg.wait_for_timeout(1200)
        mid=await pg.evaluate("(()=>{const y=innerHeight*.45;return [...document.querySelectorAll('section[id]')].find(s=>{const r=s.getBoundingClientRect();return r.top<=y&&r.bottom>y})?.id})()")
        R['10 interrupted: active vs section under viewport']=dict(active=await pg.evaluate(ACT),section=mid)
        # 11 manual scroll
        await pg.click(link('hero')); await pg.wait_for_timeout(2600); seq=[]
        for i in range(30):
            await pg.mouse.wheel(0,500); await pg.wait_for_timeout(180); a=await pg.evaluate(ACT)
            if not seq or seq[-1]!=a: seq.append(a)
        await pg.wait_for_timeout(400); v=await pg.evaluate(HL)
        R['11 manual scroll active sequence']=seq; R['11 lit at end==active']=(lit(v),await pg.evaluate(ACT))
        # manual scroll + hover independent
        await pg.hover(link('services')); await pg.mouse.wheel(0,-700); await pg.wait_for_timeout(500); v=await pg.evaluate(HL); R['6b hovering Services while scrolling']=dict(lit=lit(v),current=await pg.evaluate(ACT))
        # 13 keyboard
        await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(800); await pg.mouse.move(5,500); await pg.focus(link('services')); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(500)
        R['13 keyboard: focus ring + pixels on']=dict(focus=await pg.evaluate("document.activeElement.textContent"),outline=await pg.evaluate("getComputedStyle(document.activeElement).outlineStyle"),pixels=await pg.evaluate("!!document.activeElement.querySelector('canvas.px-cv')"))
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2600); R['13 Enter activates']=dict(active=await pg.evaluate(ACT),lit=lit(await pg.evaluate(HL)))
        R['errors']=errs[:5]
        print(json.dumps(R,indent=1)); await b.close()
asyncio.run(main())
